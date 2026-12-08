"""Проверка разбора без Telegram: тот же конвейер, что в bot.py (OpenAI).

Использование:
    python test_prompt.py параграф.txt     -> печатает разбор, замечания проверок, токены и рисует PNG в out/
    python test_prompt.py                  (затем вставьте текст и нажмите Ctrl+D / Ctrl+Z+Enter)

Модель берётся из OPENAI_MODEL в .env. Чтобы сравнить модели, запустите скрипт несколько раз с разными значениями.
Замечания проверок (пропуски, слова не из текста, глагол не в конце) печатаются как WARNING.
"""
import asyncio
import logging
import os
import sys
import time
from pathlib import Path

from dotenv import load_dotenv
from openai import AsyncOpenAI

import adapt
import card

load_dotenv()
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")

MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
NO_TEMP_PREFIXES = ("o1", "o3", "o4", "gpt-5")
SYSTEM_PROMPT = (Path(__file__).parent / "system_prompt.txt").read_text(encoding="utf-8")
client = AsyncOpenAI(api_key=os.environ["OPENAI_API_KEY"], timeout=120, max_retries=2)
usage = {"calls": 0, "in": 0, "out": 0}


async def llm(messages, *, schema=None, temperature=0.1, max_tokens=4096, **_):
    kwargs = {"model": MODEL, "messages": messages, "max_completion_tokens": max_tokens}
    if not MODEL.startswith(NO_TEMP_PREFIXES):
        kwargs["temperature"] = temperature
    if schema:
        kwargs["response_format"] = {"type": "json_schema", "json_schema": schema}
    r = await client.chat.completions.create(**kwargs)
    usage["calls"] += 1
    usage["in"] += r.usage.prompt_tokens
    usage["out"] += r.usage.completion_tokens
    return r.choices[0].message.content or ""


async def main() -> None:
    if len(sys.argv) > 1:
        text = Path(sys.argv[1]).read_text(encoding="utf-8")
    else:
        print("Вставьте текст параграфа, затем Ctrl+D (Windows: Ctrl+Z и Enter):")
        text = sys.stdin.read()

    t0 = time.perf_counter()
    data = card.normalize(await adapt.analyze_text(text, llm, SYSTEM_PROMPT))
    dt = time.perf_counter() - t0

    print("\n" + card.fallback_text(data))
    print("\n" + (card.quiz_html(data) or "(теста нет)"))
    paths = card.render_cards(data, Path(__file__).parent / "out")
    print("\nКарточки:", *paths, sep="\n  ")
    print(
        f"\n[модель {MODEL}: {dt:.0f} с, вызовов {usage['calls']}, "
        f"токены: вход {usage['in']}, выход {usage['out']}, фраз {len(data['sentences'])}]"
    )


asyncio.run(main())
