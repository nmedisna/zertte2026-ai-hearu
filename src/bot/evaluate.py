"""Оценка качества адаптации: обычный ChatGPT, промпт HearU без проверок и полный конвейер HearU.

Что сравниваем на каждом тексте из папки (файлы *.txt):
  plain    — модель с обычной просьбой «упрости текст для глухого школьника», без методики HearU;
  baseline — один вызов модели на весь текст, та же JSON-схема и тот же промпт, без проверок и ремонта;
  pipeline — конвейер adapt.analyze_text: мета + части + проверка кодом + ремонтный запрос.

Все метрики считает код, без оценки «на глаз» и без второй модели:
  coverage      — доля исходных предложений, которые модель действительно адаптировала
                  (не пропустила и не вернула без изменений);
  len_ok        — доля фраз длиной 4–10 слов (правило методики);
  no_invented   — доля фраз без слов, которых нет в исходном тексте (проверка adapt.Source);
  terms_kept    — доля слов учебника от 7 букв (термины, ключевые слова), сохранённых в адаптации;
  has_predicate — доля фраз, где есть сказуемое (не обрывки вроде «газового состава атмосферы.»);
  no_banned_ru  — доля русских фраз без «который», «является», «чтобы»;
  verb_last_kk  — доля казахских фраз, где сказуемое стоит в конце;
  repairs       — сколько ремонтных запросов понадобилось (только pipeline);
  время, токены и вызовы модели.

Запуск (нужен OPENAI_API_KEY в .env):
    python evaluate.py ../../data/samples            -> таблица в консоли и файл docs/metrics.md
    python evaluate.py ../../data/samples --repeat 3 -> каждый текст 3 раза (модель недетерминирована)
"""
from __future__ import annotations

import argparse
import asyncio
import json
import os
import re
import sys
import time
from pathlib import Path

import adapt

ROOT = Path(__file__).resolve().parents[2]
SYSTEM_PROMPT = (Path(__file__).parent / "system_prompt.txt").read_text(encoding="utf-8")
BANNED_RU = adapt.BANNED_RU


# ---------- Метрики (чистые функции, проверяются в test_adapt.py без сети) ----------
def phrase_text(sent: list[dict]) -> str:
    return " ".join(f.get("t", "") for f in sent)


def terms_kept(text: str, out_texts: list[str]) -> float:
    """Доля слов учебника длиной от 7 букв (термины и ключевые слова), которые остались в адаптации.
    Слово считается сохранённым, если в ответе есть слово с той же основой (первые 5 букв):
    так учитываются падежные окончания («хлоропластах» → «хлоропласты»)."""
    long_src = {w for w in adapt._words(text) if len(w) >= 7}
    out = {w[:5] for t in out_texts for w in adapt._words(t) if len(w) >= 5}
    return sum(w[:5] in out for w in long_src) / len(long_src) if long_src else 1.0


def score(sentences: list[list[dict]], src_sents: list[str], text: str, lang: str, plain: bool = False) -> dict:
    """Метрики одного разбора. sentences — фразы после сборки (adapt._assemble)."""
    src = adapt.Source(text)
    originals = {s.strip() for s in src_sents}
    raw = [s for s in sentences if len(s) == 1 and s[0].get("r") == "none" and s[0].get("t", "").strip() in originals]
    adapted = [s for s in sentences if s not in raw]
    n = len(adapted) or 1
    texts = [phrase_text(s) for s in adapted]
    lens = [len(adapt._words(t)) for t in texts]
    m = {
        "sentences_in": len(src_sents),
        "phrases_out": len(adapted),
        "coverage": 1 - len(raw) / max(len(src_sents), 1),
        "words_src": sum(len(adapt._words(x)) for x in src_sents) / max(len(src_sents), 1),
        "words_out": sum(lens) / n,
        "len_ok": sum(4 <= k <= 10 for k in lens) / n,
        "len_short": sum(k < 4 for k in lens) / n,
        "len_long": sum(k > 10 for k in lens) / n,
        "no_invented": sum(not src.unknown([t]) for t in texts) / n,
        "has_predicate": sum(not adapt._no_predicate(s) for s in adapted) / n,
        "terms_kept": terms_kept(text, texts),
    }
    if plain:  # у обычного ответа нет ролей и номеров: эти метрики не измеряются
        for k in ("coverage", "has_predicate"):
            m.pop(k)
    if lang == "ru":
        m["no_banned_ru"] = sum(not BANNED_RU.search(t) for t in texts) / n
    elif not plain:
        m["verb_last_kk"] = sum(not adapt._verb_not_last(s) for s in adapted) / n
    return m


def detect_lang(text: str) -> str:
    """Казахский, если казахских букв больше 2% (одна казахская цитата в русском тексте не в счёт)."""
    letters = re.findall(r"[^\W\d_]", text.lower())
    kk = sum(ch in "әғқңөұүһі" for ch in letters)
    return "kk" if letters and kk / len(letters) > 0.02 else "ru"


# ---------- Вызов модели со счётчиками ----------
class Counter:
    def __init__(self):
        self.calls = self.repairs = self.tok_in = self.tok_out = 0


def make_llm(client, model: str, counter: Counter):
    no_temp = ("o1", "o3", "o4", "gpt-5")

    async def llm(messages, *, schema=None, temperature=0.1, max_tokens=4096, **_):
        kwargs = {"model": model, "messages": messages, "max_completion_tokens": max_tokens}
        if not model.startswith(no_temp):
            kwargs["temperature"] = temperature
        if schema:
            kwargs["response_format"] = {"type": "json_schema", "json_schema": schema}
        r = await client.chat.completions.create(**kwargs)
        counter.calls += 1
        counter.repairs += len(messages) > 2  # ремонтный запрос: в истории уже есть ответ модели
        if r.usage:
            counter.tok_in += r.usage.prompt_tokens
            counter.tok_out += r.usage.completion_tokens
        return r.choices[0].message.content or ""

    return llm


# ---------- Три режима ----------
PLAIN_PROMPT = (
    "Ты помощник учителя. Адаптируй учебный текст для глухого или слабослышащего школьника: "
    "перепиши его простыми короткими предложениями и сохрани все факты. "
    "Пиши на языке исходного текста. Выведи только адаптированный текст."
)


async def run_plain(text: str, llm) -> tuple[list, str]:
    """«Просто ChatGPT»: обычная просьба упростить текст, без методики, схемы и проверок."""
    text = adapt.clean_text(text)
    out = await llm(
        [{"role": "system", "content": PLAIN_PROMPT}, {"role": "user", "content": text}],
        schema=None, temperature=adapt.TEMPERATURE, max_tokens=4000,
    )
    phrases = [p for p in adapt.split_sentences(adapt.clean_text(out.replace("\n", " "))) if p.strip()]
    return [[{"t": p, "r": "none"}] for p in phrases], detect_lang(text)


async def run_baseline(text: str, llm) -> tuple[list, str]:
    """Один вызов на весь текст, без проверок и ремонта."""
    text = adapt.clean_text(text)
    src_sents = adapt.split_sentences(text)
    numbered = "\n".join(f"{i}. {s}" for i, s in enumerate(src_sents, 1))
    user = (
        f"<text>\n{numbered}\n</text>\n\nСлова словаря: нет.\n"
        f"Задача «части»: заполни sentences и src. В src — номера предложений (всего {len(src_sents)}). "
        f"Покрой все предложения по порядку."
    )
    raw = await llm(
        [{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": user}],
        schema=adapt.PART_SCHEMA, temperature=adapt.TEMPERATURE, max_tokens=16000,
    )
    try:
        data = adapt._loads(raw)
    except ValueError:
        data = {}
    return adapt._assemble(data, src_sents), detect_lang(text)


async def run_pipeline(text: str, llm) -> tuple[list, str]:
    data = await adapt.analyze_text(text, llm, SYSTEM_PROMPT)
    return data["sentences"], detect_lang(text)  # язык определяем одинаково для обоих режимов


async def evaluate_text(text: str, mode: str, llm, counter: Counter) -> dict:
    c0 = (counter.calls, counter.repairs, counter.tok_in, counter.tok_out)
    t0 = time.perf_counter()
    runner = {"plain": run_plain, "baseline": run_baseline, "pipeline": run_pipeline}[mode]
    sentences, lang = await runner(text, llm)
    clean = adapt.clean_text(text)
    m = score(sentences, adapt.split_sentences(clean), clean, lang, plain=(mode == "plain"))
    m.update(
        lang=lang,
        seconds=time.perf_counter() - t0,
        calls=counter.calls - c0[0],
        repairs=counter.repairs - c0[1],
        tok_in=counter.tok_in - c0[2],
        tok_out=counter.tok_out - c0[3],
    )
    return m


# ---------- Отчёт ----------
METRICS = [
    ("coverage", "Покрытие исходных предложений", True),
    ("words_src", "Средняя длина исходного предложения, слов", False),
    ("words_out", "Средняя длина фразы после адаптации, слов", False),
    ("len_ok", "Фразы длиной 4–10 слов", True),
    ("len_short", "Фразы короче 4 слов", True),
    ("len_long", "Фразы длиннее 10 слов", True),
    ("terms_kept", "Сохранено терминов и ключевых слов учебника (от 7 букв)", True),
    ("no_invented", "Фразы только из слов учебника (без выдуманных)", True),
    ("has_predicate", "Фразы со сказуемым (не обрывки)", True),
    ("no_banned_ru", "RU: фразы без «который / является / чтобы»", True),
    ("verb_last_kk", "KZ: сказуемое в конце фразы", True),
    ("repairs", "Ремонтных запросов на текст", False),
    ("calls", "Вызовов модели на текст", False),
    ("seconds", "Время на текст, с", False),
    ("tok_total", "Токенов на текст", False),
]


MODES = ("plain", "baseline", "pipeline")


def avg(rows: list[dict], key: str):
    vals = [r[key] for r in rows if key in r]
    return sum(vals) / len(vals) if vals else None


def report(results: dict, n_texts: int, model: str, repeat: int) -> str:
    for rows in results.values():  # noqa
        for r in rows:
            r["tok_total"] = r["tok_in"] + r["tok_out"]
    lines = [
        f"Модель: `{model}` · текстов: {n_texts} · повторов: {repeat} · "
        f"исходных предложений: {sum(r['sentences_in'] for r in results['pipeline']) // max(repeat, 1)}",
        "",
        "Колонки: (1) ChatGPT с обычной просьбой «упрости текст для глухого школьника», без методики; "
        "(2) тот же вызов модели, но с промптом и JSON-схемой HearU, без проверок; (3) полный конвейер HearU с проверками и ремонтом. "
        "Прочерк — метрика для этого режима не измеряется (у обычного ответа нет ролей слов и номеров предложений).",
        "",
        "| Метрика | ChatGPT, обычная просьба | Промпт HearU без проверок | Конвейер HearU |",
        "|---|---|---|---|",
    ]
    for key, label, pct in METRICS:
        vals = [avg(results.get(m, []), key) for m in MODES]
        if all(v is None for v in vals):
            continue
        f = (lambda v: "—" if v is None else f"{v * 100:.1f}%") if pct else (lambda v: "—" if v is None else f"{v:.1f}")
        lines.append(f"| {label} | " + " | ".join(f(v) for v in vals) + " |")
    return "\n".join(lines)


async def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder", type=Path, help="папка с текстами *.txt")
    ap.add_argument("--repeat", type=int, default=1)
    ap.add_argument("--out", type=Path, default=ROOT / "docs" / "metrics.md")
    args = ap.parse_args()

    from dotenv import load_dotenv
    from openai import AsyncOpenAI

    load_dotenv(ROOT / ".env")
    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    client = AsyncOpenAI(api_key=os.environ["OPENAI_API_KEY"], timeout=180, max_retries=2)
    counter = Counter()
    llm = make_llm(client, model, counter)

    files = sorted(args.folder.glob("*.txt"))
    if not files:
        sys.exit(f"В папке {args.folder} нет файлов *.txt")
    results = {m: [] for m in MODES}
    per_file = []
    for f in files:
        text = f.read_text(encoding="utf-8")
        for k in range(args.repeat):
            for mode in MODES:
                try:
                    m = await evaluate_text(text, mode, llm, counter)
                except Exception as e:  # ошибка тоже результат: не прячем её
                    print(f"[{mode}] {f.name}: ошибка {e}", file=sys.stderr)
                    continue
                results[mode].append(m)
                per_file.append({"file": f.name, "run": k + 1, "mode": mode, **m})
                print(f"[{mode}] {f.name} #{k + 1}: " + json.dumps(
                    {a: round(b, 3) if isinstance(b, float) else b for a, b in m.items()}, ensure_ascii=False))

    table = report(results, len(files), model, args.repeat)
    print("\n" + table)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(
        "# Метрики качества адаптации\n\n"
        f"Получено скриптом `src/bot/evaluate.py` {time.strftime('%Y-%m-%d %H:%M')}. "
        f"Тексты: `{args.folder.name}/` ({', '.join(f.name for f in files)}).\n\n"
        + table
        + "\n\n## По каждому тексту\n\n```json\n"
        + json.dumps(per_file, ensure_ascii=False, indent=1)
        + "\n```\n",
        encoding="utf-8",
    )
    print(f"\nСохранено: {args.out}")


if __name__ == "__main__":
    asyncio.run(main())
