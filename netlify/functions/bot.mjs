// Smart maktabi — Telegram bot (webhook, Netlify Functions).
// Muhit o'zgaruvchilari (Netlify → Environment variables):
//   TELEGRAM_BOT_TOKEN       — @BotFather bergan token (forma bilan bir xil bot)
//   TELEGRAM_CHAT_ID         — admin chat ID'si: arizalar, raqamlar va savollar shu yerga boradi
//   TELEGRAM_WEBHOOK_SECRET  — setWebhook'dagi secret_token (begona so'rovlarni rad etish uchun)
// Bot holat saqlamaydi: til va ekran tugma ma'lumotida (callback_data) yuradi.

import { createHash, timingSafeEqual } from 'node:crypto';

const SITE = 'https://smart-web-page-625.netlify.app';
const IMG = f => `${SITE}/img/${f}`;
const PHONE1 = '+998 95 049 00 32', PHONE2 = '+998 88 381 94 54';
const MAP = 'https://www.google.com/maps/search/?api=1&query=Xotira+maydoni+Shahrisabz';
const CHANNEL = 'https://t.me/smart_Bobur', INSTA = 'https://www.instagram.com/smartmaktab__official/';

/* ---------- matnlar: uz / ru ---------- */
const T = {
  uz: {
    home: `<b>🎓 Smart xususiy maktabi</b>\n<i>Shahrisabz · 1–11 sinflar</i>\n\nAssalomu alaykum, <b>{name}</b>! 👋\nAsosiy fanlar <b>AQSh ta'lim tizimi</b> asosida ingliz tilida o'qitiladi. IELTS, SAT, robototexnika, IT va boshqa yo'nalishlar ham bor.\n\n📌 <b>2026–2027 o'quv yiliga qabul davom etmoqda.</b>\n\nQuyidagi bo'limlardan birini tanlang 👇`,
    b: { about: '🏫 Maktab haqida', prog: '📚 Dasturlar', adm: '📝 Qabul', olym: '🏆 Olimpiadalar', faq: '❓ Savollar', contact: '📍 Aloqa', apply: '✍️ Onlayn ariza topshirish', lang: '🇷🇺 Русский', back: '← Orqaga', home: '🏠 Bosh menyu', call: '📞 Raqam qoldirish', site: '🌐 Saytda ochish', map: '🗺 Xaritada ochish', channel: '📣 Telegram kanal', insta: '📸 Instagram', stages: '🎒 Sinf bosqichlari', share: '📱 Raqamni yuborish', cancel: '✖️ Bekor qilish', ask: '💬 Savol yozish' },
    about: `<b>🏫 Biz haqimizda</b>\n\nSmart — Shahrisabzdagi <b>1-sinfdan 11-sinfgacha</b> o'quvchilarni qabul qiladigan xususiy maktab.\n\n🇺🇸 Asosiy fanlar AQSh tizimi asosida <b>ingliz tilida</b>\n🧠 Tanqidiy fikrlash, texnologiya va til ko'nikmalari bir tizimda\n⚽️ Akademik bilim bilan birga sport, ijod va shaxsiy o'sish\n\n👨‍🏫 Direktor — <b>Boburbek Tukhtaev</b>, Qashqadaryodagi taniqli IELTS instruktori.\n\n<b>Nega aynan Smart?</b>\n• 7-sinf o'quvchisi IELTS'dan <b>8.0</b> oldi — Dubay sayohati va almashinuv dasturi yutildi\n• Maktab ma'lumotiga ko'ra, Qashqadaryoda <b>IDP va British Council</b> IELTS imtihonlari faqat Smart'da o'tkaziladi\n• TIMO olimpiadasida <b>1 oltin, 4 kumush, 2 bronza</b>`,
    prog: `<b>📚 Ta'lim dasturlari</b>\n\nAsosiy maktab dasturi va qo'shimcha yo'nalishlar. Batafsil ma'lumot uchun yo'nalishni tanlang 👇`,
    stages: `<b>🎒 Sinf bosqichlari</b>\n\n<b>1–4 sinf · Boshlang'ich ta'lim</b>\nIngliz tilida mustahkam poydevor, mental arifmetika, Kids English, shaxmat.\n\n<b>5–9 sinf · O'rta ta'lim</b>\nAQSh tizimi asosida asosiy fanlar, tanqidiy fikrlash, robototexnika va IT.\n\n<b>10–11 sinf · Yuqori sinflar</b>\nXorijiy universitetlarga tayyorgarlik: IELTS va SAT chuqurlashtirilgan dasturi.`,
    x: { ielts: ['IELTS', "Xalqaro ingliz tili imtihoniga tizimli tayyorgarlik. Maktabda IDP va British Council imtihonlari ham o'tkaziladi."], sat: ['SAT', "AQSh universitetlariga kirish uchun tayyorgarlik: matematika va ingliz tili bo'limlari."], fikr: ['Tanqidiy fikrlash', "Muammoni tahlil qilish, savol berish va asoslangan xulosa chiqarishni o'rganish."], robot: ['Robototexnika', "Robot yig'ish va dasturlash orqali muhandislik asoslari."], it: ['IT', 'Kompyuter savodxonligi va dasturlash asoslari.'], mental: ['Mental arifmetika', 'Tez hisoblash, diqqat va xotirani rivojlantirish.'], kids: ['Kids English', "Kichik yoshdagilar uchun o'yin orqali ingliz tili."] },
    adm: `<b>📝 Qabul 2026–2027</b>\n\n✅ Barcha sinflarga (<b>1–11</b>) qabul davom etmoqda.\n\n<b>Kerakli hujjatlar:</b>\n1️⃣ Ota yoki onaning pasport nusxasi\n2️⃣ Bolaning tug'ilganlik guvohnomasi nusxasi\n3️⃣ Ariza\n4️⃣ Oldingi maktabdan tabel nusxasi\n5️⃣ 3×4 rasm\n\n⚡️ <b>Onlayn ariza</b> — 5 qadam, taxminan 5 daqiqa. Hujjatlarni rasmga olib yuklash mumkin.\n\nYoki raqamingizni qoldiring — qabul bo'limi o'zi qo'ng'iroq qiladi.`,
    olym: `<b>🏆 Olimpiadalar</b>\n\nSmart o'quvchilari xalqaro va respublika olimpiadalarida qatnashadi:\n\n🥇 <b>TIMO</b> — 1 oltin, 4 kumush, 2 bronza va 5 ta faxriy yorliq\n🌏 <b>Markaziy Osiyo olimpiadasi</b> — boshlang'ich sinflar oliy va 1-o'rinlar bilan qaytdi\n\n<b>Biz tayyorlaydigan olimpiadalar:</b>\nIMO, IPhO, IChO, IBO, IOI, Kenguru, TIMO, AMC, Bebras hamda respublika fan olimpiadalari (maktab → tuman → viloyat → respublika).`,
    faqH: `<b>❓ Ko'p beriladigan savollar</b>\n\nSavolni tanlang 👇`,
    faq: [["Qaysi sinflarga qabul bor?", "1-sinfdan 11-sinfgacha barcha sinflarga qabul davom etmoqda."], ["Darslar qaysi tilda?", "Asosiy fanlar AQSh ta'lim tizimi asosida ingliz tilida o'qitiladi."], ["Qanday hujjatlar kerak?", "Ota-onaning pasport nusxasi, bolaning tug'ilganlik guvohnomasi nusxasi, ariza, tabel nusxasi va 3×4 rasm."], ["Ariza qanday topshiriladi?", "Shu botdagi «✍️ Onlayn ariza» tugmasi orqali yoki maktab saytida. Ariza darhol qabul bo'limiga yetib boradi."], ["Maktab formasi qanday?", "O'g'il bolalar: qora shim va oq ko'ylak. Qizlar: oq ustki kiyim va tizzadan pastgacha qora yubka. Umumiy jilet-kostyum o'quv yili boshlangach tikiladi."], ["O'qish narxi qancha?", `Narxlar haqida qabul bo'limidan aniqlang: ${PHONE1}. Yoki «📞 Raqam qoldirish» tugmasini bosing — o'zimiz qo'ng'iroq qilamiz.`]],
    contact: `<b>📍 Aloqa</b>\n\n🏫 <b>Asosiy bino:</b> Shahrisabz shahri, Xotira maydoni ro'parasida\n🏢 <b>Filial:</b> Chorshanba chorrahasi, 1-bino (bozor tomonda)\n\n📞 ${PHONE1}\n📞 ${PHONE2}\n\nSavolingiz bo'lsa, shu yerga yozib yuboring — adminga yetkazamiz ✉️`,
    askCall: `📞 Telefon raqamingizni yuborish uchun pastdagi <b>«📱 Raqamni yuborish»</b> tugmasini bosing.`,
    gotCall: `✅ Rahmat! Raqamingiz qabul bo'limiga yuborildi. Tez orada siz bilan bog'lanamiz.`,
    gotMsg: `✉️ Xabaringiz adminga yuborildi. Javob shu chatga keladi.`,
    slow: `⏳ Juda ko'p xabar yuborildi. Bir daqiqadan keyin qayta yozing.`,
    cancelled: `Bekor qilindi.`,
    ask: `💬 Savolingizni shu chatga oddiy xabar qilib yozing — adminga yetkazamiz, javob shu yerga keladi.`,
    reply: `💬 <b>Smart maktabi javobi:</b>`,
  },
  ru: {
    home: `<b>🎓 Частная школа Smart</b>\n<i>Шахрисабз · 1–11 классы</i>\n\nЗдравствуйте, <b>{name}</b>! 👋\nОсновные предметы ведутся на английском по <b>американской системе образования</b>. Есть IELTS, SAT, робототехника, IT и другие направления.\n\n📌 <b>Идёт приём на 2026–2027 учебный год.</b>\n\nВыберите раздел 👇`,
    b: { about: '🏫 О школе', prog: '📚 Программы', adm: '📝 Приём', olym: '🏆 Олимпиады', faq: '❓ Вопросы', contact: '📍 Контакты', apply: '✍️ Подать заявку онлайн', lang: "🇺🇿 O'zbekcha", back: '← Назад', home: '🏠 Главное меню', call: '📞 Оставить номер', site: '🌐 Открыть на сайте', map: '🗺 Открыть на карте', channel: '📣 Telegram-канал', insta: '📸 Instagram', stages: '🎒 Ступени обучения', share: '📱 Отправить номер', cancel: '✖️ Отмена', ask: '💬 Задать вопрос' },
    about: `<b>🏫 О нас</b>\n\nSmart — частная школа в Шахрисабзе, принимающая учеников <b>с 1 по 11 класс</b>.\n\n🇺🇸 Основные предметы по системе США <b>на английском</b>\n🧠 Критическое мышление, технологии и языки — в одной системе\n⚽️ Помимо учёбы — спорт, творчество и личностный рост\n\n👨‍🏫 Директор — <b>Бобурбек Тухтаев</b>, известный инструктор IELTS в Кашкадарье.\n\n<b>Почему Smart?</b>\n• Ученик 7 класса получил <b>8.0</b> по IELTS — выиграл поездку в Дубай и программу обмена\n• По данным школы, экзамены IELTS <b>IDP и British Council</b> в Кашкадарье проводятся только в Smart\n• На олимпиаде TIMO — <b>1 золото, 4 серебра, 2 бронзы</b>`,
    prog: `<b>📚 Образовательные программы</b>\n\nОсновная школьная программа и дополнительные направления. Выберите направление 👇`,
    stages: `<b>🎒 Ступени обучения</b>\n\n<b>1–4 класс · Начальная школа</b>\nПрочная база английского, ментальная арифметика, Kids English, шахматы.\n\n<b>5–9 класс · Средняя школа</b>\nОсновные предметы по системе США, критическое мышление, робототехника и IT.\n\n<b>10–11 класс · Старшие классы</b>\nПодготовка к зарубежным вузам: углублённые IELTS и SAT.`,
    x: { ielts: ['IELTS', 'Системная подготовка к международному экзамену по английскому. В школе также проводятся экзамены IDP и British Council.'], sat: ['SAT', 'Подготовка к поступлению в университеты США: математика и английский.'], fikr: ['Критическое мышление', 'Учимся анализировать проблемы, задавать вопросы и делать обоснованные выводы.'], robot: ['Робототехника', 'Основы инженерии через сборку и программирование роботов.'], it: ['IT', 'Компьютерная грамотность и основы программирования.'], mental: ['Ментальная арифметика', 'Быстрый счёт, развитие внимания и памяти.'], kids: ['Kids English', 'Английский в игровой форме для малышей.'] },
    adm: `<b>📝 Приём 2026–2027</b>\n\n✅ Идёт приём во все классы (<b>1–11</b>).\n\n<b>Необходимые документы:</b>\n1️⃣ Копия паспорта отца или матери\n2️⃣ Копия свидетельства о рождении ребёнка\n3️⃣ Заявление\n4️⃣ Копия табеля из прежней школы\n5️⃣ Фото 3×4\n\n⚡️ <b>Онлайн-заявка</b> — 5 шагов, около 5 минут. Документы можно сфотографировать и загрузить.\n\nИли оставьте номер — приёмная комиссия сама вам позвонит.`,
    olym: `<b>🏆 Олимпиады</b>\n\nУченики Smart участвуют в международных и республиканских олимпиадах:\n\n🥇 <b>TIMO</b> — 1 золото, 4 серебра, 2 бронзы и 5 почётных грамот\n🌏 <b>Олимпиада Центральной Азии</b> — начальные классы вернулись с высшими и первыми местами\n\n<b>Готовим к олимпиадам:</b>\nIMO, IPhO, IChO, IBO, IOI, Кенгуру, TIMO, AMC, Bebras и республиканские предметные олимпиады (школа → район → область → республика).`,
    faqH: `<b>❓ Частые вопросы</b>\n\nВыберите вопрос 👇`,
    faq: [['В какие классы идёт приём?', 'Приём идёт во все классы — с 1 по 11.'], ['На каком языке уроки?', 'Основные предметы ведутся на английском по американской системе образования.'], ['Какие нужны документы?', 'Копия паспорта родителя, копия свидетельства о рождении, заявление, копия табеля и фото 3×4.'], ['Как подать заявку?', 'Кнопкой «✍️ Подать заявку онлайн» в этом боте или на сайте школы. Заявка сразу попадает в приёмную комиссию.'], ['Какая школьная форма?', 'Мальчики: чёрные брюки и белая рубашка. Девочки: белый верх и чёрная юбка ниже колена. Общий жилет-костюм шьётся с началом учебного года.'], ['Сколько стоит обучение?', `Стоимость уточняйте в приёмной комиссии: ${PHONE1}. Или нажмите «📞 Оставить номер» — мы перезвоним.`]],
    contact: `<b>📍 Контакты</b>\n\n🏫 <b>Главное здание:</b> г. Шахрисабз, напротив площади Хотира\n🏢 <b>Филиал:</b> перекрёсток Чоршанба, здание 1 (со стороны базара)\n\n📞 ${PHONE1}\n📞 ${PHONE2}\n\nЕсть вопрос? Просто напишите сюда — мы передадим администратору ✉️`,
    askCall: `📞 Чтобы отправить номер, нажмите кнопку <b>«📱 Отправить номер»</b> внизу.`,
    gotCall: `✅ Спасибо! Ваш номер передан в приёмную комиссию. Скоро мы с вами свяжемся.`,
    gotMsg: `✉️ Сообщение передано администратору. Ответ придёт в этот чат.`,
    slow: `⏳ Слишком много сообщений. Напишите снова через минуту.`,
    cancelled: `Отменено.`,
    ask: `💬 Напишите вопрос обычным сообщением в этот чат — мы передадим его администратору, ответ придёт сюда.`,
    reply: `💬 <b>Ответ школы Smart:</b>`,
  },
};
const XIMG = { ielts: 'dastur-ielts.jpg', sat: 'dastur-sat.jpg', fikr: 'dastur-fikr.jpg', robot: 'dastur-robot.jpg', it: 'dastur-it.jpg', mental: 'dastur-mental.jpg', kids: 'dastur-kids.jpg' };
const PIC = { home: 'hero.jpg', about: 'sinfxona.jpg', prog: 'oquvchilar.jpg', stages: 'bosqich-2.jpg', adm: 'bosqich-1.jpg', olym: 'yangilik-timo.jpg', faq: 'hayot-1.jpg', contact: 'hero.jpg' };

/* ---------- yordamchilar ---------- */
const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const langOf = u => (/^(ru|be|uk|kk)/.test(u?.language_code || '') ? 'ru' : 'uz');
const btn = (text, data) => ({ text, callback_data: data });
const url = (text, u) => ({ text, url: u });
const app = (text, path) => ({ text, web_app: { url: SITE + path } });

function screen(l, id, user) {
  const t = T[l], b = t.b, cb = s => `${l}|${s}`;
  const back = [btn(b.back, cb('home'))];
  switch (true) {
    case id === 'home': return {
      pic: PIC.home, text: t.home.replace('{name}', esc(user?.first_name || '')),
      kb: [[btn(b.about, cb('about')), btn(b.prog, cb('prog'))], [btn(b.adm, cb('adm')), btn(b.olym, cb('olym'))], [btn(b.faq, cb('faq')), btn(b.contact, cb('contact'))], [app(b.apply, '/register.html')], [btn(b.lang, `${l === 'uz' ? 'ru' : 'uz'}|home`)]] };
    case id === 'about': return { pic: PIC.about, text: t.about, kb: [[app(b.apply, '/register.html')], [url(b.channel, CHANNEL), url(b.insta, INSTA)], back] };
    case id === 'prog': {
      const k = Object.keys(t.x), rows = [[btn(b.stages, cb('stages'))]];
      for (let i = 0; i < k.length; i += 2) rows.push(k.slice(i, i + 2).map(x => btn(t.x[x][0], cb('x:' + x))));
      return { pic: PIC.prog, text: t.prog, kb: [...rows, back] };
    }
    case id === 'stages': return { pic: PIC.stages, text: t.stages, kb: [[app(b.apply, '/register.html')], [btn(b.back, cb('prog'))]] };
    case id.startsWith('x:'): {
      const x = t.x[id.slice(2)]; if (!x) return screen(l, 'prog', user);
      return { pic: XIMG[id.slice(2)], text: `<b>${esc(x[0])}</b>\n\n${esc(x[1])}`, kb: [[app(b.apply, '/register.html')], [btn(b.back, cb('prog')), btn(b.home, cb('home'))]] };
    }
    case id === 'adm': return { pic: PIC.adm, text: t.adm, kb: [[app(b.apply, '/register.html')], [btn(b.call, cb('call'))], back] };
    case id === 'olym': return { pic: PIC.olym, text: t.olym, kb: [[url(b.site, SITE + '/olimpiada.html')], back] };
    case id === 'faq': return { pic: PIC.faq, text: t.faqH, kb: [...t.faq.map((q, i) => [btn(q[0], cb('q:' + i))]), back] };
    case id.startsWith('q:'): {
      const q = t.faq[+id.slice(2)]; if (!q) return screen(l, 'faq', user);
      return { pic: PIC.faq, text: `<b>❓ ${esc(q[0])}</b>\n\n${esc(q[1])}`, kb: [[btn(b.back, cb('faq')), btn(b.home, cb('home'))]] };
    }
    case id === 'contact': return { pic: PIC.contact, text: t.contact, kb: [[url(b.map, MAP)], [url(b.channel, CHANNEL), url(b.insta, INSTA)], [btn(b.call, cb('call')), btn(b.ask, cb('ask'))], [url(b.site, SITE)], back] };
    default: return screen(l, 'home', user);
  }
}

const sha = s => createHash('sha256').update(String(s ?? '')).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));

// Adminni xabarga ko'mib tashlashga qarshi: bir foydalanuvchidan daqiqada 20 tagacha.
// Xotira funksiya nusxasi bilan yashaydi, ya'ni bu taxminiy cheklov.
const hits = new Map();
const flooding = id => {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(id);
  if (!h || now - h.t > 60000) { hits.set(id, { t: now, n: 1 }); return 0; }
  return Math.max(0, ++h.n - 20);
};

export default async (req) => {
  const TOKEN = process.env.TELEGRAM_BOT_TOKEN, ADMIN = process.env.TELEGRAM_CHAT_ID, SECRET = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (req.method !== 'POST') return new Response('ok');
  if (!TOKEN || !SECRET || !same(req.headers.get('x-telegram-bot-api-secret-token'), SECRET)) return new Response('forbidden', { status: 403 });

  const api = (m, body) => fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()).catch(() => null);
  const show = (chat, s) => api('sendPhoto', { chat_id: chat, photo: IMG(s.pic), caption: s.text, parse_mode: 'HTML', reply_markup: { inline_keyboard: s.kb } });
  const who = u => `${esc([u.first_name, u.last_name].filter(Boolean).join(' ').slice(0, 130))}${u.username ? ' (@' + esc(u.username) + ')' : ''}`;

  let up; try { up = await req.json(); } catch { return new Response('ok'); }

  try {
    /* tugmalar */
    if (up.callback_query) {
      const q = up.callback_query, [l0, id] = String(q.data || '').split('|'), l = Object.hasOwn(T, l0) ? l0 : 'uz', t = T[l];
      api('answerCallbackQuery', { callback_query_id: q.id });
      if (id === 'call') {
        await api('sendMessage', { chat_id: q.message.chat.id, text: t.askCall, parse_mode: 'HTML', reply_markup: { keyboard: [[{ text: t.b.share, request_contact: true }], [{ text: t.b.cancel }]], resize_keyboard: true, one_time_keyboard: true } });
      } else if (id === 'ask') {
        await api('sendMessage', { chat_id: q.message.chat.id, text: t.ask });
      } else {
        const s = screen(l, id, q.from);
        const r = await api('editMessageMedia', { chat_id: q.message.chat.id, message_id: q.message.message_id, media: { type: 'photo', media: IMG(s.pic), caption: s.text, parse_mode: 'HTML' }, reply_markup: { inline_keyboard: s.kb } });
        if (!r?.ok && !/not modified/.test(r?.description || '')) await show(q.message.chat.id, s);
      }
      return new Response('ok');
    }

    const m = up.message; if (!m || m.chat.type !== 'private') return new Response('ok');
    const l = langOf(m.from), t = T[l], text = m.text || '';

    /* admin javobi: bot yuborgan xabarga reply qilsa — foydalanuvchiga yetkaziladi */
    if (String(m.chat.id) === String(ADMIN) && m.reply_to_message) {
      // Faqat bot o'zi yozgan xabar oxiridagi belgi olinadi: foydalanuvchi matniga "#u123" yozib
      // yoki shunday izohli rasm yuborib, admin javobini boshqa odamga burib yubora olmaydi.
      const src = m.reply_to_message, own = src.from?.is_bot && !src.forward_origin && !src.forward_date;
      const id = own ? (src.text || '').match(/#u(\d+)$/)?.[1] : null;
      if (id) {
        await api('sendMessage', { chat_id: id, text: T.uz.reply, parse_mode: 'HTML' });
        const r = await api('copyMessage', { chat_id: id, from_chat_id: m.chat.id, message_id: m.message_id });
        await api('sendMessage', { chat_id: m.chat.id, reply_to_message_id: m.message_id, text: r?.ok ? '✅ Yuborildi' : '⚠️ Yuborilmadi (foydalanuvchi botni bloklagan bo\'lishi mumkin)' });
        return new Response('ok');
      }
    }

    if (/^\/(start|menu)\b/.test(text)) { await show(m.chat.id, screen(l, 'home', m.from)); return new Response('ok'); }
    const cmd = { '/ariza': 'adm', '/qabul': 'adm', '/aloqa': 'contact', '/dasturlar': 'prog', '/savollar': 'faq', '/olimpiada': 'olym' }[text.split(/[\s@]/)[0]];
    if (cmd) { await show(m.chat.id, screen(l, cmd, m.from)); return new Response('ok'); }

    const over = String(m.chat.id) === String(ADMIN) ? 0 : flooding(m.from.id);
    if (over) { if (over === 1) await api('sendMessage', { chat_id: m.chat.id, text: t.slow }); return new Response('ok'); }

    if (m.contact) {
      const c = m.contact;
      await api('sendMessage', { chat_id: ADMIN, parse_mode: 'HTML', text: `📞 <b>Qo'ng'iroq so'rovi</b>\n\n👤 ${who(m.from)}\n📱 <code>+${esc(String(c.phone_number).replace(/^\+/, ''))}</code>${c.user_id && c.user_id !== m.from.id ? '\n⚠️ Boshqa odamning kontakti' : ''}\n🌐 Til: ${l}\n\n#u${m.from.id}` });
      await api('sendMessage', { chat_id: m.chat.id, text: t.gotCall, reply_markup: { remove_keyboard: true } });
      await show(m.chat.id, screen(l, 'home', m.from));
      return new Response('ok');
    }
    if (text === T.uz.b.cancel || text === T.ru.b.cancel) {
      await api('sendMessage', { chat_id: m.chat.id, text: t.cancelled, reply_markup: { remove_keyboard: true } });
      return new Response('ok');
    }
    if (text.startsWith('/')) { await show(m.chat.id, screen(l, 'home', m.from)); return new Response('ok'); }

    if (String(m.chat.id) === String(ADMIN)) { await api('sendMessage', { chat_id: m.chat.id, text: "ℹ️ Foydalanuvchiga javob berish uchun uning xabariga (#u… yozilgan) reply qiling." }); return new Response('ok'); }

    /* boshqa har qanday xabar — adminga savol sifatida */
    await api('sendMessage', { chat_id: ADMIN, parse_mode: 'HTML', text: `💬 <b>Botdan savol</b>\n👤 ${who(m.from)}\n\n${esc((text || m.caption || '[media]').slice(0, 3500))}\n\n<i>Javob berish uchun shu xabarga reply qiling.</i> #u${m.from.id}` });
    if (!text) await api('forwardMessage', { chat_id: ADMIN, from_chat_id: m.chat.id, message_id: m.message_id });
    await api('sendMessage', { chat_id: m.chat.id, text: t.gotMsg });
  } catch (e) { console.error(e); }
  return new Response('ok');
};

export const config = { path: '/api/bot' };
