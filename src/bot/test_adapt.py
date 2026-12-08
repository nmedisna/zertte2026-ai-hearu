"""Автотесты проверок из adapt.py. Работают без сети и без ключей: python test_adapt.py

Проверяют на реальном примере (абзац про Кендебая и разбор, который выдал GPT):
- проверка ловит выдуманные слова и неверный порядок слов;
- нормальный разбор проходит без замечаний;
- конвейер (мета + части + ремонт) собирает все предложения, даже если модель сначала что-то пропустила.
"""
import asyncio
import json
import re
from pathlib import Path

import adapt
import card

SOURCE = (
    "Сонда аққулар ашуланып, Кендебайды қанаттарымен қағып, сабай бастайды. "
    "Кендебай біреуінің аяғынан шап беріп ұстай алады. Аққулар ұша жөнеледі. "
    "Кендебайдың қолында біреуінің алтын кебісі қалып қояды. "
    "Байқап қараса, кебістің бетінде жазу бар екен. "
    "Кендебай басқа аққуларды бірнеше күн күтеді. Бірақ олар келмейді."
)
SENTS = adapt.split_sentences(SOURCE)
SRC = adapt.Source(SOURCE)


def frags(*pairs):
    return [{"t": t, "r": r} for t, r in pairs]


S, P, C = "subject", "predicate", "condition"

# Фрагмент ответа GPT-4o-mini со скриншота (первые 7 фраз; номера src по порядку)
GPT_BAD = {
    "sentences": [
        frags(("Аққулар", S), ("апшылады", P), ("Кендебайдың қанаттарын-мен.", C)),
        frags(("Кендебай", S), ("ұстайды", P), ("біреудің аяғынан.", C)),
        frags(("Аққулар", S), ("ұшады.", P)),
        frags(("Кендебайдың қолында", C), ("қалып қойды", P), ("біреудің алтын кебісі.", S)),
        frags(("Кендебай", S), ("қараса", P), ("кебістің бетінде жазу бар.", C)),
        frags(("Кендебай", S), ("күштейді", P), ("басқа аққуларды.", C)),
        frags(("Олар", S), ("түсінбейді.", P)),
    ],
    "src": [1, 2, 3, 4, 5, 6, 7],
}

GOOD = {
    "sentences": [
        frags(("Сонда", "none"), ("аққулар", S), ("ашуланады.", P)),
        frags(("Аққулар", S), ("Кендебайды қанатымен", C), ("қағады.", P)),
        frags(("Олар", S), ("Кендебайды", C), ("сабай бастайды.", P)),
        frags(("Кендебай", S), ("біреуінің аяғынан", C), ("шап береді.", P)),
        frags(("Кендебай", S), ("аққуды", C), ("ұстай алады.", P)),
        frags(("Аққулар", S), ("ұша жөнеледі.", P)),
        frags(("Біреуінің алтын кебісі", S), ("Кендебайдың қолында", C), ("қалады.", P)),
        frags(("Кебістің бетінде", C), ("жазу", S), ("бар екен.", P)),
        frags(("Кендебай", S), ("байқайды.", P)),
        frags(("Кендебай", S), ("басқа аққуларды бірнеше күн", C), ("күтеді.", P)),
        frags(("Бірақ", "none"), ("олар", S), ("келмейді.", P)),
    ],
    "src": [1, 1, 1, 2, 2, 3, 4, 5, 5, 6, 7],
}


# Фразы из реальной карточки бота по тексту «Фотосинтез» (data/samples/photosynthesis_ru.txt)
PHOTO = adapt.clean_text((Path(__file__).resolve().parents[2] / "data/samples/photosynthesis_ru.txt").read_text(encoding="utf-8"))
PHOTO_BAD = {
    "sentences": [
        frags(("Процесс образования", "none"), ("органических веществ", "term"), ("из углекислого газа и воды", "none")),
        frags(("Процесс", "none"), ("выделяет", P), ("кислород.", "none")),
        frags(("Это сложное многоступенчатое", "none"), ("автотрофное питание,", "term"), ("обеспечивающее", P), ("биосферу", "term")),
        frags(("газового состава атмосферы.", "term")),
    ],
    "src": [1, 1, 1, 1],
}


def test_fragments_without_predicate_are_caught():
    _, soft = adapt.check_part(PHOTO_BAD, 1, adapt.Source(PHOTO), "ru")
    msg = next(s for s in soft if "сказуемое" in s)
    assert "1, 4" in msg, soft  # «Процесс образования…» и «газового состава атмосферы.»


def test_banned_words_ru():
    bad = {"sentences": [frags(("Фотосинтез", S), ("является", P), ("автотрофным питанием.", "term"))], "src": [1]}
    _, soft = adapt.check_part(bad, 1, adapt.Source(PHOTO), "ru")
    assert any("является" in s for s in soft), soft


def test_banned_words_in_glossary():
    meta = dict(META, glossary=[{"term": "кебіс", "explain": "Способ питания, при котором организмы сами создают пищу."},
                                {"term": "аққу", "explain": "Аққу — құс."}])
    assert any("котором" in p for p in adapt.check_meta(meta, SRC)), adapt.check_meta(meta, SRC)


def test_long_phrase_is_caught():
    long = {"sentences": [frags(("Фотосинтез", S), ("создаёт", P),
                                ("органические вещества из углекислого газа и воды в зелёных частях растений на свету.", "none"))],
            "src": [1]}
    _, soft = adapt.check_part(long, 1, adapt.Source(PHOTO), "ru")
    assert any("длиннее 10" in s for s in soft), soft


def test_split():
    assert len(SENTS) == 7, SENTS


def test_bad_is_caught():
    hard, soft = adapt.check_part(GPT_BAD, 7, SRC, "kk")
    text = " ".join(soft)
    for w in ("апшылады", "күштейді", "түсінбейді"):
        assert w in text, (w, soft)
    assert any("Глагол" in s for s in soft), soft  # глагол перед дополнением
    assert not hard  # покрытие по номерам у GPT формально было полным


def test_good_passes():
    hard, soft = adapt.check_part(GOOD, 7, SRC, "kk")
    assert hard == [] and soft == [], (hard, soft)


def test_missing_sentences_are_hard():
    bad = {"sentences": GOOD["sentences"][:3], "src": [1, 1, 1]}
    hard, _ = adapt.check_part(bad, 7, SRC, "kk")
    assert "2, 3, 4, 5, 6, 7" in hard[0], hard


def test_assemble_fills_gaps():
    bad = {"sentences": GOOD["sentences"][:3], "src": [1, 1, 1]}
    out = adapt._assemble(bad, SENTS)
    assert len(out) == 3 + 6  # 3 фразы + 6 неадаптированных предложений
    assert out[3][0]["t"] == SENTS[1]


# ---------- Конвейер с поддельной моделью ----------
META = {
    "error": None,
    "lang": "kk",
    "title": "Кендебай және аққулар",
    "chain": [
        {"t": "Аққулар ашуланады", "k": "action"},
        {"t": "Кендебай аққуды ұстайды", "k": "action"},
        {"t": "Кебіс қолында қалады", "k": "condition"},
        {"t": "Аққулар келмейді", "k": "action"},
    ],
    "glossary": [
        {"term": "кебіс", "explain": "Кебіс — аяқ киім, мысалы, шаруаның киімі."},
        {"term": "аққу", "explain": "Аққу — ақ түсті құс, мысалы, көлдегі құс."},
    ],
    "quiz": [
        {"q": "Кебіс кімнің қолында қалды?", "a": "Кендебайдың қолында"},
        {"q": "Кебістің бетінде не бар?", "a": "Жазу"},
        {"q": "Аққулар не істемейді?", "a": "Олар келмейді"},
    ],
}


def numbered(messages):
    body = messages[1]["content"].split("<text>")[1].split("</text>")[0]
    return [(int(m.group(1)), m.group(2)) for m in re.finditer(r"^(\d+)\. (.*)$", body, flags=re.M)]


def make_llm(drop_always=False):
    calls = {"meta": 0, "part": 0}

    async def llm(messages, *, schema, temperature, max_tokens):
        if schema["name"] == "hearu_meta":
            calls["meta"] += 1
            return json.dumps(META, ensure_ascii=False)
        calls["part"] += 1
        items = numbered(messages)
        repair = len(messages) > 2
        out_s, out_i = [], []
        for i, t in items:
            if i == 3 and (drop_always or not repair):
                continue  # модель «забыла» третье предложение
            out_s.append(frags((t, P)))
            out_i.append(i)
        return json.dumps({"sentences": out_s, "src": out_i}, ensure_ascii=False)

    return llm, calls


def test_pipeline_repairs():
    llm, calls = make_llm()
    data = asyncio.run(adapt.analyze_text(SOURCE, llm, "SYSTEM"))
    assert calls["part"] == 3  # часть 1: ответ + один ремонт (замечаний не осталось), часть 2: один ответ
    assert len(data["sentences"]) == 7
    assert data["chain"][0]["k"] == "start" and data["chain"][-1]["k"] == "result"
    marked = {f["t"] for s in data["sentences"] for f in s if f["r"] == "term"}
    assert marked, "термины словаря должны быть помечены"
    card.normalize(data)  # формат принимается карточкой


def test_pipeline_never_loses_text():
    llm, _ = make_llm(drop_always=True)
    data = asyncio.run(adapt.analyze_text(SOURCE, llm, "SYSTEM"))
    joined = " ".join(f["t"] for s in data["sentences"] for f in s)
    assert SENTS[2] in joined, "пропущенное предложение должно вернуться как есть"


def test_no_text():
    async def llm(messages, *, schema, temperature, max_tokens):
        return json.dumps({"error": "no_text", "lang": "ru", "title": "", "chain": [], "glossary": [], "quiz": []})

    try:
        asyncio.run(adapt.analyze_text(SOURCE, llm, "SYSTEM"))
    except card.NoTextError:
        return
    raise AssertionError("ожидали NoTextError")


if __name__ == "__main__":
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_") and callable(v)]
    for fn in tests:
        fn()
        print("OK ", fn.__name__)
    print(f"\nВсе проверки пройдены: {len(tests)}")
