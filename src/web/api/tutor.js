// Vercel Serverless Function: POST /api/tutor
// Body:    { message, history, lessonTitle, lessonContext }
// Returns: { reply }
// The OpenAI key is read from the OPENAI_API_KEY environment variable (Vercel → Settings → Environment Variables).

const { SYSTEM_PROMPT } = require("./tutor-prompt");

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = "gpt-4o-mini";
const MAX_MESSAGE_CHARS = 2000;
const MAX_CONTEXT_CHARS = 8000;
const MAX_HISTORY = 6;
const TIMEOUT_MS = 25000;

const clip = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch (e) { return null; }
  }
  return null;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("[tutor] OPENAI_API_KEY is not set");
    return res.status(500).json({ error: "Tutor is not configured" });
  }

  const body = readBody(req);
  const message = clip(body && body.message, MAX_MESSAGE_CHARS).trim();
  if (!message) return res.status(400).json({ error: "Field 'message' is required" });

  const lessonTitle = clip(body.lessonTitle, 200).trim() || "—";
  const lessonContext = clip(body.lessonContext, MAX_CONTEXT_CHARS).trim() || "—";

  // split/join instead of replace() so "$" in lesson text is never treated as a pattern
  const systemPrompt = SYSTEM_PROMPT
    .split("{{LESSON_TITLE}}").join(lessonTitle)
    .split("{{LESSON_CONTEXT}}").join(lessonContext);

  const history = (Array.isArray(body.history) ? body.history : [])
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_HISTORY)
    .map(m => ({ role: m.role, content: clip(m.content, MAX_MESSAGE_CHARS) }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const r = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.4,
        max_tokens: 450,
        messages: [
          { role: "system", content: systemPrompt },
          ...history,
          { role: "user", content: message },
        ],
      }),
      signal: controller.signal,
    });

    if (!r.ok) {
      const details = await r.text().catch(() => "");
      console.error("[tutor] OpenAI error", r.status, details.slice(0, 500));
      return res.status(502).json({ error: "Upstream error" });
    }

    const data = await r.json();
    const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!reply || !reply.trim()) return res.status(502).json({ error: "Empty reply" });

    return res.status(200).json({ reply: reply.trim() });
  } catch (err) {
    console.error("[tutor] request failed:", err && err.message);
    return res.status(504).json({ error: "Tutor request failed" });
  } finally {
    clearTimeout(timer);
  }
};
