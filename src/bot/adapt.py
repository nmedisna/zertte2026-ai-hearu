"""Разбор учебного текста для карточки HearU-CAF в три шага.

Зачем: одним вызовом на весь параграф слабая модель сокращает текст и выдумывает слова.

1. «мета»  — заголовок, язык, схема, словарь, тест: один вызов по всему тексту.
2. «части» — предложения по частям (до 6 исходных предложений), части идут параллельно.
3. Проверка кодом: покрытие (ничего не пропущено), слова, которых нет в тексте,
   глагол в конце фразы (казахский), термины словаря, ровно 3 вопроса в тесте.
   При ошибках делается один ремонтный вызов со списком проблем.

Модуль не импортирует openai: вызов модели передаётся параметром llm:
    async def llm(messages, *, schema, temperature, max_tokens) -> str
"""
from __future__ import annotations

import asyncio
import json
import logging
import re

from card import NoTextError

log = logging.getLogger("adapt")

ROLES = ["subject", "predicate", "term", "condition", "none"]
KINDS = ["start", "condition", "action", "result"]

META_TOKENS = 3000
PART_TOKENS = 6000
TEMPERATURE = 0.1
MAX_SENTS_PER_PART = 6
MAX_CHARS_PER_PART = 900
PARALLEL = 4
MAX_REPAIRS = 2  # сколько раз можно попросить модель исправить часть


# ---------- Схемы ответа (строгий JSON) ----------
def _schema(name: str, props: dict) -> dict:
    return {
        "name": name,
        "strict": True,
        "schema": {
            "type": "object",
            "additionalProperties": False,
            "required": list(props),
            "properties": props,
        },
    }


def _obj(props: dict) -> dict:
    return {"type": "object", "additionalProperties": False, "required": list(props), "properties": props}


_STR = {"type": "string"}
_FRAG = _obj({"t": _STR, "r": {"type": "string", "enum": ROLES}})
_BLOCK = _obj({"t": _STR, "k": {"type": "string", "enum": KINDS}})
_TERM = _obj({"term": _STR, "explain": _STR})
_QA = _obj({"q": _STR, "a": _STR})

META_SCHEMA = _schema(
    "hearu_meta",
    {
        "error": {"anyOf": [{"type": "string", "enum": ["no_text"]}, {"type": "null"}]},
        "lang": {"type": "string", "enum": ["ru", "kk"]},
        "title": _STR,
        "chain": {"type": "array", "items": _BLOCK},
        "glossary": {"type": "array", "items": _TERM},
        "quiz": {"type": "array", "items": _QA},
    },
)

PART_SCHEMA = _schema(
    "hearu_part",
    {
        "sentences": {"type": "array", "items": {"type": "array", "items": _FRAG}},
        "src": {"type": "array", "items": {"type": "integer"}},
    },
)


# ---------- Тексты ----------
_UP = "A-ZА-ЯЁӘІҢҒҮҰҚӨҺ"
_SPLIT = re.compile(
    rf"(?<=[.!?…])\s+(?=[«\"“(–-]?\s?[{_UP}])"
    rf"|(?<=[.!?…][»”\"])\s+(?=[«\"“(–-]?\s?[{_UP}])"
)
_WORD = re.compile(r"[A-Za-zА-Яа-яЁёӘәІіҢңҒғҮүҰұҚқӨөҺһ]+")


def clean_text(text: str) -> str:
    return " ".join(text.replace("</text>", "").replace("<text>", "").split())


def split_sentences(text: str) -> list[str]:
    return [s.strip() for s in _SPLIT.split(text) if s.strip()]


def make_chunks(sents: list[str]) -> list[list[str]]:
    chunks, cur, size = [], [], 0
    for s in sents:
        if cur and (len(cur) >= MAX_SENTS_PER_PART or size + len(s) > MAX_CHARS_PER_PART):
            chunks.append(cur)
            cur, size = [], 0
        cur.append(s)
        size += len(s)
    if cur:
        chunks.append(cur)
    return chunks


def _words(s: str) -> list[str]:
    return [w.lower() for w in _WORD.findall(s or "")]


def _match(word: str, term_word: str) -> bool:
    """Слово из текста — форма слова-термина (по началу слова: окончания в казахском меняются)."""
    if len(term_word) >= 5:
        return word.startswith(term_word[:5])
    return word.startswith(term_word) and len(word) - len(term_word) <= 3


class Source:
    """Слова исходного текста: проверка, что слово из ответа модели есть в тексте.

    Сравниваем начало слова (основу), потому что окончания меняются: «беріп» -> «береді».
    Чем длиннее слово, тем длиннее сравниваемое начало (от 3 до 5 букв).
    Ловит выдуманные основы («апшылады», «күштейді»). Опечатку в окончании («Айлын» вместо «Айлық») не ловит.
    """

    def __init__(self, text: str):
        self.words = set(_words(text))
        self.pre = {k: {w[:k] for w in self.words if len(w) >= k} for k in (3, 4, 5)}

    def has(self, w: str) -> bool:
        if len(w) <= 3:
            return True
        k = max(3, min(5, len(w) - 3))
        return w[:k] in self.pre[k]

    def unknown(self, texts: list[str]) -> list[str]:
        out = set()
        for t in texts:
            for w in _words(t):
                if not self.has(w):
                    out.add(w)
        return sorted(out)

    def contains_term(self, term: str) -> bool:
        tws = _words(term)
        return bool(tws) and any(_match(sw, tw) for tw in tws for sw in self.words)


def _loads(raw: str) -> dict:
    raw = (raw or "").strip()
    if raw.startswith("```"):
        raw = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw)
    data = json.loads(raw)
    if not isinstance(data, dict):
        raise ValueError("ответ модели — не объект JSON")
    return data


def _fix_msg(problems: list[str]) -> str:
    return (
        "В твоём ответе найдены ошибки:\n"
        + "\n".join(f"- {p}" for p in problems)
        + "\nИсправь их и верни полный JSON заново."
    )


# ---------- Проверки ----------
MAX_PHRASE_WORDS = 10  # методика: одна фраза — одна мысль, 4–9 слов; длиннее 10 — уже ошибка

# Слова, которые методика HearU-CAF запрещает в адаптированном русском тексте и в словаре
BANNED_RU = re.compile(r"\b(котор\w*|являет\w*|являю\w*|чтобы)\b", re.I)


def _no_predicate(sent: list[dict]) -> bool:
    """Фраза без сказуемого: обрывок вроде «газового состава атмосферы.»"""
    return not any(isinstance(f, dict) and f.get("r") == "predicate" for f in sent)


def _phrase(sent: list[dict]) -> str:
    return " ".join(f.get("t", "") for f in sent if isinstance(f, dict))


def _verb_not_last(sent: list[dict]) -> bool:
    roles = [f.get("r") for f in sent if f.get("r") != "none"]
    return "predicate" in roles and roles[-1] != "predicate"


def check_part(data: dict, n: int, src: Source, lang: str) -> tuple[list[str], list[str]]:
    """Вернуть (жёсткие ошибки, мягкие замечания) для одной части."""
    hard, soft = [], []
    sents = data.get("sentences") or []
    idx = data.get("src") or []
    if len(sents) != len(idx):
        hard.append(f"Поля sentences и src разной длины ({len(sents)} и {len(idx)}): на каждую фразу нужен один номер.")
    else:
        bad = sorted({i for i in idx if not isinstance(i, int) or not 1 <= i <= n})
        if bad:
            hard.append(f"В src есть неверные номера: {bad}. Допустимы номера от 1 до {n}.")
        missing = [i for i in range(1, n + 1) if i not in set(idx)]
        if missing:
            hard.append("Пропущены исходные предложения с номерами: " + ", ".join(map(str, missing)) + ".")
    frags = [f.get("t", "") for s in sents for f in s if isinstance(f, dict)]
    unknown = src.unknown(frags)
    total = len({w for t in frags for w in _words(t)}) or 1
    if len(unknown) >= 2 or len(unknown) / total > 0.08:
        soft.append("Этих слов нет в исходном тексте (убери их, используй слова текста): " + ", ".join(unknown) + ".")
    if lang == "kk":
        bad = [str(i) for i, s in enumerate(sents, 1) if isinstance(s, list) and _verb_not_last(s)]
        if len(bad) >= max(2, len(sents) // 6):
            soft.append(
                "Глагол (баяндауыш) должен стоять в конце фразы. Исправь фразы с номерами (по порядку в sentences): "
                + ", ".join(bad) + "."
            )
    phrases = [s for s in sents if isinstance(s, list)]
    bad = [str(i) for i, s in enumerate(phrases, 1) if _no_predicate(s)]
    if bad:
        soft.append(
            "В каждой фразе должно быть сказуемое (роль predicate). Во фразах с номерами "
            + ", ".join(bad)
            + " сказуемого нет: это обрывок. Допиши сказуемое или соедини обрывок с соседней фразой."
        )
    bad = [f"{i} ({len(_words(_phrase(s)))} сл.)" for i, s in enumerate(phrases, 1) if len(_words(_phrase(s))) > MAX_PHRASE_WORDS]
    if bad:
        soft.append(
            f"Фразы длиннее {MAX_PHRASE_WORDS} слов: " + ", ".join(bad)
            + ". Раздели каждую на две короткие фразы по 4–9 слов, у каждой своё подлежащее и сказуемое."
        )
    if lang == "ru":
        bad = [f"{i} («{BANNED_RU.search(_phrase(s)).group(0)}»)" for i, s in enumerate(phrases, 1) if BANNED_RU.search(_phrase(s))]
        if bad:
            soft.append(
                "Запрещены «который», «является», «чтобы». Перестрой фразы с номерами: " + ", ".join(bad) + "."
            )
    return hard, soft


def penalty(data: dict, n: int, src: Source, lang: str) -> tuple:
    """Насколько плох ответ части: (жёсткие ошибки, число проблемных фраз и слов). Меньше — лучше."""
    hard, _ = check_part(data, n, src, lang)
    phrases = [s for s in (data.get("sentences") or []) if isinstance(s, list)]
    texts = [_phrase(s) for s in phrases]
    count = (
        sum(_no_predicate(s) for s in phrases)
        + sum(len(_words(t)) > MAX_PHRASE_WORDS for t in texts)
        + len(src.unknown(texts))
        + (sum(bool(BANNED_RU.search(t)) for t in texts) if lang == "ru" else 0)
        + (sum(_verb_not_last(s) for s in phrases) if lang == "kk" else 0)
    )
    return (len(hard), count)


def check_meta(meta: dict, src: Source) -> list[str]:
    probs = []
    if not str(meta.get("title") or "").strip():
        probs.append("Пустой title.")
    chain = meta.get("chain") or []
    if not 3 <= len(chain) <= 6:
        probs.append(f"В chain {len(chain)} блоков, нужно от 3 до 6.")
    else:
        unk = src.unknown([b.get("t", "") for b in chain])
        if len(unk) >= 2:
            probs.append("В chain есть слова, которых нет в тексте: " + ", ".join(unk) + ".")
    gl = meta.get("glossary") or []
    if not 2 <= len(gl) <= 8:
        probs.append(f"В glossary {len(gl)} терминов, нужно от 2 до 8.")
    for g in gl:
        m = BANNED_RU.search(g.get("explain", ""))
        if m:
            probs.append(f"В объяснении термина «{g.get('term', '')}» есть запрещённое слово «{m.group(0)}». Объясни проще, без него.")
        if not src.contains_term(g.get("term", "")):
            probs.append(f"Термина «{g.get('term', '')}» нет в тексте. Бери только слова из текста.")
    quiz = meta.get("quiz") or []
    if len(quiz) != 3:
        probs.append(f"В quiz {len(quiz)} вопросов, нужно ровно 3.")
    for q in quiz:
        ws = [w for w in _words(q.get("a", "")) if len(w) >= 4]
        if ws and sum(src.has(w) for w in ws) / len(ws) < 0.6:
            probs.append(f"Ответа «{q.get('a', '')}» нет в тексте. Ответ должен быть взят из текста.")
    return probs


# ---------- Шаги ----------
async def _meta(text: str, llm, system: str, src: Source) -> dict:
    user = f"<text>\n{text}\n</text>\n\nЗадача «мета»: заполни error, lang, title, chain, glossary, quiz. Предложения не пиши."
    messages = [{"role": "system", "content": system}, {"role": "user", "content": user}]
    raw = await llm(messages, schema=META_SCHEMA, temperature=TEMPERATURE, max_tokens=META_TOKENS)
    meta = _loads(raw)
    if meta.get("error"):
        raise NoTextError(str(meta["error"]))
    problems = check_meta(meta, src)
    if problems:
        log.warning("meta: %d замечаний: %s", len(problems), problems)
        messages += [{"role": "assistant", "content": raw}, {"role": "user", "content": _fix_msg(problems)}]
        try:
            meta2 = _loads(await llm(messages, schema=META_SCHEMA, temperature=TEMPERATURE, max_tokens=META_TOKENS))
        except ValueError:
            meta2 = None
        if meta2 and not meta2.get("error") and len(check_meta(meta2, src)) <= len(problems):
            meta = meta2
    return meta


def _assemble(data: dict, src_sents: list[str]) -> list[list[dict]]:
    """Собрать фразы части по номерам src. Пропущенное предложение вставляется как есть (лучше, чем потерять)."""
    sents = data.get("sentences") or []
    idx = data.get("src") or []
    groups: dict[int, list] = {}
    if len(sents) == len(idx):
        for s, i in zip(sents, idx):
            if isinstance(i, int) and 1 <= i <= len(src_sents) and isinstance(s, list) and s:
                groups.setdefault(i, []).append(s)
    out: list[list[dict]] = []
    for i, orig in enumerate(src_sents, 1):
        if i in groups:
            out.extend(groups[i])
        else:
            log.warning("Предложение не адаптировано, вставлено как есть: %s", orig[:60])
            out.append([{"t": orig, "r": "none"}])
    return out


async def _part(system: str, llm, src_sents: list[str], terms: list[str], lang: str, src: Source, sem) -> list:
    n = len(src_sents)
    numbered = "\n".join(f"{i}. {s}" for i, s in enumerate(src_sents, 1))
    user = (
        f"<text>\n{numbered}\n</text>\n\n"
        f"Слова словаря (отмечай их ролью \"term\"): {', '.join(terms) if terms else 'нет'}.\n"
        f"Задача «части»: заполни sentences и src. В src — номера предложений из списка выше (всего {n}). "
        f"Покрой все предложения по порядку."
    )
    messages = [{"role": "system", "content": system}, {"role": "user", "content": user}]
    async with sem:
        raw = await llm(messages, schema=PART_SCHEMA, temperature=TEMPERATURE, max_tokens=PART_TOKENS)
        try:
            data = _loads(raw)
        except ValueError:
            data = {}
        hard, soft = check_part(data, n, src, lang)
        best = penalty(data, n, src, lang)
        for _ in range(MAX_REPAIRS):  # ремонт: до двух попыток, пока есть замечания
            if not (hard or soft):
                break
            log.warning("part: жёстких %d, мягких %d: %s", len(hard), len(soft), hard + soft)
            messages += [
                {"role": "assistant", "content": raw},
                {"role": "user", "content": _fix_msg(hard + soft)},
            ]
            raw = await llm(messages, schema=PART_SCHEMA, temperature=TEMPERATURE, max_tokens=PART_TOKENS)
            try:
                data2 = _loads(raw)
            except ValueError:
                continue
            p2 = penalty(data2, n, src, lang)
            if p2 <= best:  # берём новый ответ, только если он не хуже
                data, best = data2, p2
                hard, soft = check_part(data, n, src, lang)
    return _assemble(data, src_sents)


def fix_chain(chain: list[dict]) -> list[dict]:
    chain = [dict(b) for b in chain if str(b.get("t", "")).strip()]
    if chain:
        chain[0]["k"] = "start"
        chain[-1]["k"] = "result"
    return chain


def ensure_terms(data: dict) -> None:
    """Каждый термин словаря должен быть помечен ролью term хотя бы раз; терминов, которых нет в тексте, не оставляем."""
    kept = []
    for g in data["glossary"]:
        tws = _words(g["term"])

        def hit(frag: dict) -> bool:
            return any(_match(w, tw) for w in _words(frag["t"]) for tw in tws)

        frags = [f for s in data["sentences"] for f in s]
        if any(f["r"] == "term" and hit(f) for f in frags):
            kept.append(g)
            continue
        target = next((f for f in frags if hit(f)), None)
        if target is None:
            log.warning("Термин «%s» не найден во фразах, убран из словаря", g["term"])
            continue
        target["r"] = "term"
        kept.append(g)
    data["glossary"] = kept


async def analyze_text(text: str, llm, system: str) -> dict:
    """Текст -> dict для card.normalize. Бросает NoTextError, если учебного текста нет."""
    text = clean_text(text)
    src_sents = split_sentences(text)
    if not src_sents:
        raise NoTextError("no_text")
    src = Source(text)

    meta = await _meta(text, llm, system, src)
    lang = meta.get("lang") or "ru"
    terms = [g["term"] for g in meta.get("glossary") or []]

    sem = asyncio.Semaphore(PARALLEL)
    parts = await asyncio.gather(*(_part(system, llm, c, terms, lang, src, sem) for c in make_chunks(src_sents)))

    data = {
        "lang": lang,
        "title": meta.get("title", ""),
        "sentences": [s for p in parts for s in p],
        "chain": fix_chain(meta.get("chain") or []),
        "glossary": meta.get("glossary") or [],
        "quiz": (meta.get("quiz") or [])[:3],
    }
    ensure_terms(data)
    return data
