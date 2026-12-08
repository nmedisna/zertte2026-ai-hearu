"""Карточка разбора HearU-CAF: JSON от модели -> цветная PNG-карточка (HTML/CSS + html2image).

Публичные функции:
    normalize(data)         проверить и почистить JSON модели (бросает NoTextError / ValueError)
    render_cards(data, dir) нарисовать PNG-страницы, вернуть список путей
    quiz_html(data)         мини-тест для Telegram: ответы под <tg-spoiler>
    fallback_text(data)     текстовая версия разбора, если рендер картинки не сработал
"""
from __future__ import annotations

import html
import os
import shutil
import uuid
from pathlib import Path

# ---------- Фирменные цвета ----------
BG = "#0b0f19"
BRAND = "#0e01e8"
BRAND_LIGHT = "#7A7CFF"

CARD_WIDTH = 1080
CHARS_PER_PAGE = 420  # сколько символов предложений помещается на одну картинку
RENDER_HEIGHT = 3600  # высота "холста"; потом обрезаем по контенту

ROLES = ("subject", "predicate", "term", "condition", "none")
CHAIN_KINDS = ("start", "condition", "action", "result")

LABELS = {
    "ru": {
        "subject": "Подлежащее",
        "predicate": "Сказуемое",
        "term": "Термин",
        "condition": "Условие / причина",
        "roles_title": "Разбор по ролям",
        "chain_title": "Смысловая схема",
        "glossary_title": "Словарь понятий",
        "quiz_title": "Проверь себя",
        "quiz_hint": "Сначала подумай сам, потом нажми на ответ.",
        "answer": "Ответ",
    },
    "kk": {
        "subject": "Бастауыш",
        "predicate": "Баяндауыш",
        "term": "Термин",
        "condition": "Шарт / себеп",
        "roles_title": "Рөлдер бойынша талдау",
        "chain_title": "Мағыналық сызба",
        "glossary_title": "Ұғымдар сөздігі",
        "quiz_title": "Өзіңді тексер",
        "quiz_hint": "Алдымен өзің ойлан, содан кейін жауапты бас.",
        "answer": "Жауап",
    },
}

EMOJI = {"subject": "🟩", "predicate": "🟦", "term": "🟪", "condition": "🟧", "none": ""}


class NoTextError(ValueError):
    """Модель сказала, что в присланном нет учебного текста."""


# ---------- Проверка JSON ----------
def _s(value, limit: int) -> str:
    return " ".join(str(value or "").split())[:limit]


def normalize(data) -> dict:
    if not isinstance(data, dict):
        raise ValueError("ответ модели — не объект JSON")
    if data.get("error"):
        raise NoTextError(str(data["error"]))

    lang = "kk" if str(data.get("lang", "ru")).lower().startswith("kk") else "ru"

    sentences = []
    for sent in data.get("sentences") or []:
        segs = []
        for seg in sent if isinstance(sent, list) else []:
            if not isinstance(seg, dict):
                continue
            t = _s(seg.get("t"), 200)
            if not t:
                continue
            r = seg.get("r") if seg.get("r") in ROLES else "none"
            segs.append({"t": t, "r": r})
        if segs:
            sentences.append(segs)
    if not sentences:
        raise ValueError("в ответе нет предложений")

    chain = []
    for blk in data.get("chain") or []:
        if isinstance(blk, dict) and _s(blk.get("t"), 80):
            k = blk.get("k") if blk.get("k") in CHAIN_KINDS else "action"
            chain.append({"t": _s(blk["t"], 80), "k": k})
    if len(chain) < 2:
        chain = []

    glossary = []
    for g in data.get("glossary") or []:
        if isinstance(g, dict) and _s(g.get("term"), 60) and _s(g.get("explain"), 300):
            glossary.append({"term": _s(g["term"], 60), "explain": _s(g["explain"], 300)})

    quiz = []
    for q in data.get("quiz") or []:
        if isinstance(q, dict) and _s(q.get("q"), 300) and _s(q.get("a"), 200):
            quiz.append({"q": _s(q["q"], 300), "a": _s(q["a"], 200)})

    return {
        "lang": lang,
        "title": _s(data.get("title"), 80),
        "sentences": sentences[:200],
        "chain": chain[:6],
        "glossary": glossary[:8],
        "quiz": quiz[:3],
    }


# ---------- HTML ----------
CSS = f"""
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{ background: {BG}; }}
body {{
  width: {CARD_WIDTH}px;
  font-family: 'Inter', 'Noto Sans', 'DejaVu Sans', 'Arial', sans-serif;
  color: #eef0ff;
  padding: 56px 56px 48px 56px;
}}
.top {{ display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }}
.brand {{ background: {BRAND}; color: #fff; font-weight: 800; font-size: 28px;
  padding: 8px 22px; border-radius: 999px; letter-spacing: 0.5px; }}
.page {{ color: {BRAND_LIGHT}; font-size: 26px; font-weight: 700; }}
h1 {{ font-size: 46px; line-height: 1.2; margin-bottom: 26px; font-weight: 800; }}
h2 {{ font-size: 30px; color: {BRAND_LIGHT}; margin: 40px 0 18px 0; font-weight: 800;
  text-transform: uppercase; letter-spacing: 1px; }}
.legend {{ display: flex; flex-wrap: wrap; gap: 12px; }}
.chip {{ font-size: 24px; font-weight: 700; padding: 8px 18px; border-radius: 12px; }}
.row {{ background: #131a2b; border: 2px solid #1d2742; border-radius: 22px;
  padding: 14px 14px; margin-bottom: 16px; }}
.seg {{ display: inline-block; font-size: 34px; font-weight: 600; line-height: 1.25;
  padding: 6px 14px; border-radius: 12px; margin: 5px 4px; }}
.seg.none {{ background: transparent; color: #eef0ff; padding-left: 4px; padding-right: 4px; }}
.subject   {{ background: #34d399; color: #04210f; }}
.predicate {{ background: #60a5fa; color: #031a3a; }}
.term      {{ background: #a78bfa; color: #1e0b4d; }}
.condition {{ background: #fbbf24; color: #3a2500; }}
.start     {{ background: #1d2742; color: #eef0ff; border: 3px solid {BRAND_LIGHT}; }}
.action    {{ background: #60a5fa; color: #031a3a; }}
.result    {{ background: #a78bfa; color: #1e0b4d; }}
.chain {{ display: flex; flex-wrap: wrap; align-items: center; gap: 10px 8px; }}
.blk {{ font-size: 32px; font-weight: 700; line-height: 1.2; padding: 14px 22px; border-radius: 16px; }}
.arrow {{ width: 44px; height: 30px; flex: none; }}
.gl {{ display: flex; align-items: flex-start; gap: 20px; background: #131a2b;
  border: 2px solid #1d2742; border-radius: 22px; padding: 18px 20px; margin-bottom: 14px; }}
.gl .term {{ flex: none; max-width: 340px; font-size: 30px; font-weight: 800;
  padding: 8px 16px; border-radius: 12px; }}
.gl .ex {{ font-size: 30px; line-height: 1.3; padding-top: 6px; }}
.foot {{ margin-top: 30px; color: {BRAND_LIGHT}; font-size: 24px; font-weight: 700; text-align: right; }}
"""

ARROW = (
    '<svg class="arrow" viewBox="0 0 44 30"><path d="M2 15 H34 M24 5 L36 15 L24 25" '
    f'fill="none" stroke="{BRAND_LIGHT}" stroke-width="4" stroke-linecap="round" '
    'stroke-linejoin="round"/></svg>'
)


def _e(s: str) -> str:
    return html.escape(s, quote=True)


def _legend(lang: str) -> str:
    L = LABELS[lang]
    return '<div class="legend">' + "".join(
        f'<div class="chip {r}">{_e(L[r])}</div>'
        for r in ("subject", "predicate", "condition", "term")
    ) + "</div>"


def _paginate(sentences: list) -> list[list]:
    pages, cur, size = [], [], 0
    for sent in sentences:
        n = sum(len(s["t"]) for s in sent)
        if cur and size + n > CHARS_PER_PAGE:
            pages.append(cur)
            cur, size = [], 0
        cur.append(sent)
        size += n
    if cur:
        pages.append(cur)
    return pages


def build_pages(d: dict) -> list[str]:
    L = LABELS[d["lang"]]
    chunks = _paginate(d["sentences"])
    total = len(chunks)
    pages = []
    for i, chunk in enumerate(chunks, 1):
        parts = [
            '<div class="top"><div class="brand">HearU</div>'
            + (f'<div class="page">{i} / {total}</div>' if total > 1 else "")
            + "</div>"
        ]
        if i == 1 and d["title"]:
            parts.append(f"<h1>{_e(d['title'])}</h1>")
        parts.append(_legend(d["lang"]))
        parts.append(f"<h2>{_e(L['roles_title'])}</h2>")
        for sent in chunk:
            segs = "".join(f'<span class="seg {s["r"]}">{_e(s["t"])}</span>' for s in sent)
            parts.append(f'<div class="row">{segs}</div>')

        if i == total:  # схема и словарь — на последней странице
            if d["chain"]:
                parts.append(f"<h2>{_e(L['chain_title'])}</h2>")
                items = []
                for j, b in enumerate(d["chain"]):
                    if j:
                        items.append(ARROW)
                    items.append(f'<div class="blk {b["k"]}">{_e(b["t"])}</div>')
                parts.append('<div class="chain">' + "".join(items) + "</div>")
            if d["glossary"]:
                parts.append(f"<h2>{_e(L['glossary_title'])}</h2>")
                for g in d["glossary"]:
                    parts.append(
                        f'<div class="gl"><div class="term">{_e(g["term"])}</div>'
                        f'<div class="ex">{_e(g["explain"])}</div></div>'
                    )
        parts.append('<div class="foot">HearU · CAF</div>')
        pages.append(
            f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head>'
            f'<body>{"".join(parts)}</body></html>'
        )
    return pages


# ---------- Рендер ----------
def _chrome_path() -> str | None:
    env = os.getenv("CHROME_PATH")
    if env:
        return env
    for name in ("chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "chrome"):
        p = shutil.which(name)
        if p:
            return p
    return None


def _crop(path: Path) -> None:
    from PIL import Image, ImageChops

    img = Image.open(path).convert("RGB")
    bbox = ImageChops.difference(img, Image.new("RGB", img.size, BG)).getbbox()
    bottom = min(img.height, (bbox[3] if bbox else img.height) + 56)
    img.crop((0, 0, img.width, bottom)).save(path, optimize=True)


def render_cards(d: dict, out_dir: str | Path) -> list[Path]:
    """Синхронная функция (вызывайте через run_in_executor). Возвращает пути к PNG."""
    from html2image import Html2Image

    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    hti = Html2Image(
        browser_executable=_chrome_path(),
        output_path=str(out_dir),
        size=(CARD_WIDTH, RENDER_HEIGHT),
        custom_flags=[
            "--no-sandbox",
            "--disable-gpu",
            "--disable-dev-shm-usage",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
        ],
    )
    token = uuid.uuid4().hex[:8]
    paths = []
    for n, page in enumerate(build_pages(d), 1):
        name = f"card_{token}_{n}.png"
        hti.screenshot(html_str=page, save_as=name)
        p = out_dir / name
        if not p.exists():
            raise RuntimeError("html2image не создал файл")
        _crop(p)
        paths.append(p)
    return paths


# ---------- Мини-тест для Telegram ----------
def quiz_html(d: dict) -> str | None:
    """Сообщение с 3 вопросами; ответы скрыты под спойлером (parse_mode=HTML)."""
    if not d["quiz"]:
        return None
    L = LABELS[d["lang"]]
    lines = [f"🧠 <b>{_e(L['quiz_title'])}</b>", _e(L["quiz_hint"]), ""]
    for i, q in enumerate(d["quiz"], 1):
        lines.append(f"<b>{i}. {_e(q['q'])}</b>")
        lines.append(f"<tg-spoiler>{_e(L['answer'])}: {_e(q['a'])}</tg-spoiler>")
        lines.append("")
    return "\n".join(lines).strip()


# ---------- Текстовый запасной вариант ----------
def fallback_text(d: dict) -> str:
    L = LABELS[d["lang"]]
    out = []
    if d["title"]:
        out.append(f"**{d['title']}**")
    out.append(f"**{L['roles_title']}**")
    out.append(
        " ".join(f"{EMOJI[r]} {L[r]}" for r in ("subject", "predicate", "term", "condition"))
    )
    rows = []
    for sent in d["sentences"]:
        rows.append("• " + " ".join(f"{EMOJI[s['r']]} {s['t']}".strip() for s in sent))
    out.append("\n".join(rows))
    if d["chain"]:
        mark = {"start": "", "condition": "🟧 ", "action": "🟦 ", "result": "🟪 "}
        out.append(
            f"**{L['chain_title']}**\n"
            + " ➔ ".join(f"{mark[b['k']]}{b['t']}" for b in d["chain"])
        )
    if d["glossary"]:
        out.append(
            f"**{L['glossary_title']}**\n"
            + "\n".join(f"• 🟪 **{g['term']}** — {g['explain']}" for g in d["glossary"])
        )
    return "\n\n".join(out)
