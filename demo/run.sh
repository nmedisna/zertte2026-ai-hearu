#!/usr/bin/env bash
# Запуск HearU локально: http://localhost:${PORT:-3000}
set -e
cd "$(dirname "$0")/.."
command -v node >/dev/null || { echo "Нужен Node.js 18+: https://nodejs.org"; exit 1; }
[ -f .env ] || { cp .env.example .env; echo "Создан .env — впишите OPENAI_API_KEY и перезапустите."; }
exec node src/dev-server.js
