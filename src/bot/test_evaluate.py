"""Тест метрик evaluate.py без сети: python test_evaluate.py"""
import adapt
import evaluate as E
import test_adapt as T

TEXT = adapt.clean_text(T.SOURCE)


def test_bad_answer_scores_low():
    m = E.score(adapt._assemble(T.GPT_BAD, T.SENTS), T.SENTS, TEXT, "kk")
    assert round(m["no_invented"], 2) == 0.43  # 4 из 7 фраз с выдуманными словами
    assert round(m["verb_last_kk"], 2) == 0.29  # сказуемое в конце только в 2 из 7


def test_good_answer_scores_high():
    m = E.score(adapt._assemble(T.GOOD, T.SENTS), T.SENTS, TEXT, "kk")
    assert m["coverage"] == 1 and m["no_invented"] == 1 and m["verb_last_kk"] == 1


def test_missing_sentence_lowers_coverage():
    part = {"sentences": T.GOOD["sentences"][:3], "src": [1, 1, 1]}
    m = E.score(adapt._assemble(part, T.SENTS), T.SENTS, TEXT, "kk")
    assert abs(m["coverage"] - 1 / 7) < 1e-9


def test_banned_ru():
    s = [[{"t": "Фотосинтез является процессом.", "r": "none"}], [{"t": "Растения выделяют кислород.", "r": "none"}]]
    assert E.score(s, ["А б в.", "Г д е."], "Фотосинтез процесс растения выделяют кислород", "ru")["no_banned_ru"] == 0.5


def test_plain_mode_and_lengths():
    s = [[{"t": "Растения выделяют кислород на свету.", "r": "none"}], [{"t": "Митоз делит клетки.", "r": "none"}]]
    m = E.score(s, ["А б в."], "Растения выделяют кислород на свету митоз делит клетки", "ru", plain=True)
    assert "coverage" not in m and "has_predicate" not in m
    assert m["len_ok"] == 0.5 and m["len_short"] == 0.5 and m["len_long"] == 0


def test_terms_kept():
    src = "Фотосинтез протекает в хлоропластах растительных клеток."
    assert E.terms_kept(src, ["Фотосинтез протекает в хлоропластах.", "Хлоропласты есть в растительных клетках."]) == 1.0
    assert E.terms_kept(src, ["Растения делают еду на свету."]) == 0.0  # «фотосинтез», «хлоропластах» потеряны


if __name__ == "__main__":
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for fn in tests:
        fn()
        print("OK ", fn.__name__)
    print(f"\nВсе проверки пройдены: {len(tests)}")
