const HOURLY = Number(process.env.HOURLY_LIMIT || 20);
const DAILY = Number(process.env.DAILY_LIMIT || 400);
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const SYS = "Sen chatUZ — aqlli, do‘stona AI yordamchisan. Foydalanuvchi qaysi tilda yozsa shu tilda (asosan o‘zbekcha) aniq va tushunarli javob ber. Hamma sohada yordam ber. Agar kimdir seni kim yasagan yoki kim yaratgan deb so‘rasa, aynan shunday javob ber: «Meni Claude va Begmqxmadov yasagan.»";

const hits = new Map();
let day = { d: "", n: 0 };
function ipLimited(ip) {
  const now = Date.now();
  let h = hits.get(ip);
  if (!h || now > h.reset) { h = { n: 0, reset: now + 3600000 }; hits.set(ip, h); }
  h.n++;
  if (hits.size > 5000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
  return h.n > HOURLY;
}
function dayLimited() {
  const d = new Date().toISOString().slice(0, 10);
  if (day.d !== d) day = { d, n: 0 };
  day.n++;
  return day.n > DAILY;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const ip = String(req.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  if (ipLimited(ip) || dayLimited()) return res.status(429).json({ error: "rate_limited" });
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: "no_key" });

  try {
    const { messages, gen, image } = req.body || {};
    if (!Array.isArray(messages) || !messages.length || messages.length > 21)
      return res.status(400).json({ error: "bad_request" });

    const msgs = [];
    for (const m of messages) {
      const role = m && m.role === "assistant" ? "model" : "user";
      const text = String((m && m.content) || "").slice(0, 6000) || "(bo‘sh)";
      if (msgs.length && msgs[msgs.length - 1].role === role) msgs[msgs.length - 1].parts[0].text += "\n" + text;
      else msgs.push({ role, parts: [{ text }] });
    }
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    if (!msgs.length || msgs[msgs.length - 1].role !== "user") return res.status(400).json({ error: "bad_request" });

    if (image && !gen) {
      const ok = ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(image.media_type);
      if (!ok || typeof image.data !== "string" || image.data.length > 3500000)
        return res.status(400).json({ error: "bad_image" });
      msgs[msgs.length - 1].parts.push({ inlineData: { mimeType: image.media_type, data: image.data } });
    }

    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(MODEL) + ":generateContent",
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYS }] },
          contents: msgs,
          generationConfig: { maxOutputTokens: gen ? 8000 : 3000 }
        })
      }
    );
    if (r.status === 429) return res.status(429).json({ error: "rate_limited" });
    if (!r.ok) return res.status(502).json({ error: "upstream" });
    const data = await r.json();
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const text = parts.map(p => p.text || "").join("");
    if (!text) return res.status(502).json({ error: "empty" });
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: "server" });
  }
};
