# Smart maktabi — veb-sayt

Statik sayt: HTML + CSS + JavaScript (build shart emas, faqat 3D kampus o'zgarsa: `cd campus3d && npm install && npm run build`).

## Tuzilishi
- `index.html` — bosh sahifa (hero, biz haqimizda, 3D kampus, dasturlar, maktab hayoti, qabul, FAQ, fikrlar, yangiliklar, footer)
- `register.html` — 5 bosqichli ro'yxatdan o'tish sahifasi (arizani Telegram'ga yuboradi)
- `campus3d/` — 3D kampus manbasi (Vite + React + TypeScript + Three.js). O'lcham, rang va qavat rejalari: `campus3d/src/config.ts`. Atrofdagi yo'l va binolar: `campus3d/src/world/geo.ts` (© OpenStreetMap mualliflari, ODbL)
- `3d/` — 3D kampusning yig'ilgan nusxasi (saytga shu ulanadi; `3d/index.html` — to'liq ekranli alohida sahifa). Qo'lda tahrirlanmaydi
- `js/campus.js` — eski 3D kampus (endi ulanmagan, zaxira sifatida turibdi)
- `js/i18n.js` — UZ / RU / EN tarjima lug'ati
- `img/` — suratlar va `logo.svg`

## Xavfsizlik
- Netlify `scripts/build.mjs` ni ishga tushirib, faqat undagi `PUBLIC` ro'yxatini `dist/` ga chiqaradi. Yangi sahifa qo'shilsa, ro'yxatga kiriting.
- CSP va boshqa sarlavhalar ham shu yerda yoziladi. Yangi tashqi manba (shrift, video, skript) qo'shilsa, CSP'ga ruxsat qo'shing.
- `/api/register`: faqat o'z saytimizdan, bitta IP'dan 3 daqiqada 10 ta so'rov; fayl turi ichidagi baytlar bo'yicha tekshiriladi.

## VS Code'da ishga tushirish
1. Papkani VS Code'da oching (File → Open Folder).
2. "Live Server" kengaytmasini o'rnating (Ritwick Dey).
3. `index.html` ustida o'ng tugma → **Open with Live Server**.

Eslatma: faylni to'g'ridan-to'g'ri ikki marta bosib ochmang — rasmlar va 3D server orqali yaxshiroq ishlaydi.
Internet kerak: Google Fonts CDN'dan yuklanadi.

- Suratlarda o'quvchilar bor — saytni ishga tushirishdan oldin maktab va ota-onalar roziligini oling.

## Ro'yxatdan o'tish → Telegram bot (Netlify)
Ariza `netlify/functions/register.mjs` orqali maktabning Telegram guruhiga yuboriladi (matn + hujjatlar).
Server topilmasa (masalan, Live Server'da), sahifa "matnni nusxalash" rejimiga o'tadi — hech narsa buzilmaydi.

1. **Bot yarating:** Telegram'da @BotFather → `/newbot` → tokenni saqlang.
2. **Guruh oching** (masalan, "Smart — Qabul arizalari"), botni guruhga qo'shing va admin qiling.
3. **Chat ID oling:** guruhga biror xabar yozing, so'ng brauzerda oching:
   `https://api.telegram.org/bot<TOKEN>/getUpdates` → `"chat":{"id":-100...}` raqami — shu Chat ID.
4. **Netlify:** loyihani GitHub orqali ulang (yoki `netlify deploy`), keyin
   *Site configuration → Environment variables* ga qo'shing:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
5. Qayta deploy qiling va `register.html` da sinov ariza yuboring.

Eslatmalar:
- Tokenni hech qachon HTML/JS fayllarga yozmang — u faqat Netlify sozlamalarida turadi.
- Rasmlar yuborishdan oldin brauzerda kichraytiriladi; jami 5,5 MB gacha (Netlify cheklovi).
- Netlify'ning sudrab-tashlash (Deploy manually) usuli funksiyalarni ishga tushirmaydi — GitHub yoki Netlify CLI kerak.
- Hujjatlar (pasport, guvohnoma) shaxsga doir ma'lumot. Telegram'ga yuborishdan oldin maktab rahbariyati bilan kelishing va O'zbekistonning "Shaxsga doir ma'lumotlar to'g'risida"gi qonuni talablarini tekshiring.
- Saytni ishga tushirishdan oldin o'quvchilar suratlari uchun maktab va ota-onalar roziligini oling.
