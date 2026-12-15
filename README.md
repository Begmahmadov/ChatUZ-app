# chatUZ — joylash yo‘riqnomasi (tekis variant, papkasiz)

Fayllar: index.html, manifest.json, sw.js, icon.svg (sayt) · server.js, chat.js, package.json (server)

## 1. Bepul kalit (Google Gemini)
aistudio.google.com/apikey → Create API key → nusxalab oling.

## 2. GitHub'ga yuklash
1. github.com → **+ → New repository** → nom bering (masalan chatuz) → **Public** → Create.
2. **uploading an existing file** havolasini bosing.
3. Hamma 8 faylni BIR VAQTDA tanlang (papka yo‘q, hammasi bitta joyda) → **Commit changes**.

## 3. Render'da joylash
1. render.com → GitHub bilan kiring → **New + → Web Service** → repository'ni tanlang.
2. Build Command: `npm install` · Start Command: `node server.js` · Tarif: **Free**.
3. Environment Variables: `GEMINI_API_KEY` = kalitingiz (ixtiyoriy: `HOURLY_LIMIT`, `DAILY_LIMIT`, `GEMINI_MODEL`).
4. **Create Web Service** → tayyor bo‘lgach `nomi.onrender.com` ochiladi.
Bepul tarifda sayt 15 daqiqa ishlatilmasa uxlaydi, keyingi kirishda ~1 daqiqada uyg‘onadi.

## Xavfsizlik
API kalitni hech qachon fayllarga yozmang, faqat Render'ning Environment Variables bo‘limiga.
