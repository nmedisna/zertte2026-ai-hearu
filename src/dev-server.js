// Локальный сервер HearU без внешних зависимостей (Node.js 18+).
// Отдаёт статику из src/web и проксирует POST /api/tutor в src/web/api/tutor.js —
// ту же функцию, что работает на Vercel.
//
// Запуск:  npm start   (или: node src/dev-server.js)
// Ключ OpenAI берётся из переменной окружения OPENAI_API_KEY или из файла .env в корне репозитория.

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const WEB_DIR = path.join(__dirname, "web");
const PORT = Number(process.env.PORT) || 3000;

// Минимальный загрузчик .env (KEY=VALUE, без перезаписи уже заданных переменных)
const envFile = path.join(ROOT, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const tutorHandler = require("./web/api/tutor");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

// Обёртка над ServerResponse в стиле Vercel/Express: res.status(code).json(obj)
function wrapResponse(res) {
  res.status = code => { res.statusCode = code; return res; };
  res.json = obj => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(obj));
    return res;
  };
  return res;
}

function readJson(req) {
  return new Promise(resolve => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 1e6) req.destroy(); // защита от слишком больших запросов
    });
    req.on("end", () => {
      try { resolve(JSON.parse(raw)); } catch (e) { resolve(null); }
    });
  });
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const file = path.resolve(WEB_DIR, rel);
  if (!file.startsWith(WEB_DIR + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.statusCode = 404;
    return res.end("Not found");
  }
  res.setHeader("Content-Type", MIME[path.extname(file).toLowerCase()] || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.url.startsWith("/api/tutor")) {
    req.body = req.method === "POST" ? await readJson(req) : null;
    return tutorHandler(req, wrapResponse(res));
  }
  return serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`HearU: http://localhost:${PORT}`);
  if (!process.env.OPENAI_API_KEY) {
    console.warn("Внимание: OPENAI_API_KEY не задан — ИИ-тьютор будет отвечать ошибкой. См. .env.example");
  }
});
