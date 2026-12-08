# Модели

HearU не хранит собственных весов: используются модели OpenAI через API. Скачивать ничего не нужно,
достаточно ключа `OPENAI_API_KEY` в `.env`.

| Где | Модель | Параметры | Настройка поведения |
|---|---|---|---|
| Бот: OCR фото | `OPENAI_OCR_MODEL` (по умолчанию `gpt-4o-mini`) | temperature 0, до 6000 токенов | промпт `OCR_PROMPT` в `src/bot/bot.py` |
| Бот: адаптация | `gpt-4o-mini`, при ошибке `gpt-4.1-mini` | temperature 0.1, строгая JSON Schema | `src/bot/system_prompt.txt`, конвейер `src/bot/adapt.py` |
| Сайт: ИИ-тьютор | `gpt-4o-mini` | temperature 0.4, до 450 токенов | `src/web/api/tutor-prompt.js` |

Модель меняется переменными `OPENAI_MODEL`, `OPENAI_FALLBACK_MODEL`, `OPENAI_OCR_MODEL`.
Сравнить качество моделей можно скриптом `src/bot/test_prompt.py`: он печатает разбор, замечания проверок и расход токенов.
