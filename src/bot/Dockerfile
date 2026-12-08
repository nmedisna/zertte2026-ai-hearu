# Для хостинга (Railway/Render): нужен Chromium и шрифты с кириллицей и казахскими буквами
FROM python:3.12-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
        chromium fonts-noto-core fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

ENV CHROME_PATH=/usr/bin/chromium
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "bot.py"]
