// Smart maktabi — qabul arizasini Telegram botga yuboradigan server funksiyasi (Netlify Functions).
// Netlify'da shu ikki muhit o'zgaruvchisini qo'ying:
//   TELEGRAM_BOT_TOKEN  — @BotFather bergan token
//   TELEGRAM_CHAT_ID    — arizalar tushadigan guruh yoki kanal ID'si (masalan -1001234567890)
// Token hech qachon brauzerga chiqmaydi: u faqat shu funksiya ichida ishlatiladi.

const MAX_FILE = 10 * 1024 * 1024;      // bitta fayl: 10 MB
const MAX_TOTAL = 20 * 1024 * 1024;     // jami: 20 MB
const OK_TYPES = /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/;
const DOC_NAMES = { passport: 'Ota-ona pasporti', birth: "Tug'ilganlik guvohnomasi", tabel: 'Maktab tabeli', photo: '3×4 rasm' };

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const clip = (s, n = 300) => String(s ?? '').trim().slice(0, n);

export default async (req) => {
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method' });
  const TOKEN = process.env.TELEGRAM_BOT_TOKEN, CHAT = process.env.TELEGRAM_CHAT_ID;
  if (!TOKEN || !CHAT) return json(503, { ok: false, error: 'not_configured' });

  let form;
  try { form = await req.formData(); } catch { return json(400, { ok: false, error: 'bad_form' }); }

  // Bot-spamga qarshi: yashirin maydon to'ldirilgan bo'lsa, jim qabul qilamiz
  if (clip(form.get('website'))) return json(200, { ok: true, id: 'SM-0000' });

  let d;
  try { d = JSON.parse(form.get('data') || '{}'); } catch { return json(400, { ok: false, error: 'bad_json' }); }

  // Server tomonida ham asosiy tekshiruv
  const phone = String(d.phone || '').replace(/\D/g, '');
  const errs = [];
  if (clip(d.parent).split(/\s+/).length < 2) errs.push('parent');
  if (phone.length !== 12 || !phone.startsWith('998')) errs.push('phone');
  if (clip(d.student).length < 3) errs.push('student');
  if (!/^\d{1,2}-sinf$/.test(d.grade || '')) errs.push('grade');
  if (!d.agree) errs.push('agree');
  if (errs.length) return json(422, { ok: false, error: 'invalid', fields: errs });

  const files = [];
  let total = 0;
  for (const [k, v] of form.entries()) {
    if (!k.startsWith('doc_') || typeof v === 'string') continue;
    if (v.size > MAX_FILE || !OK_TYPES.test(v.type)) return json(413, { ok: false, error: 'file', field: k });
    total += v.size; files.push([k.slice(4), v]);
  }
  if (total > MAX_TOTAL) return json(413, { ok: false, error: 'too_big' });

  const id = 'SM-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
  const L = (a, b) => `<b>${esc(a)}:</b> ${esc(clip(b) || '—')}`;
  const text = [
    `🎓 <b>Yangi qabul arizasi</b> · <code>${id}</code>`, '',
    '👨‍👩‍👧 <b>Ota-ona</b>', L('F.I.Sh', d.parent), L('Kim', d.rel), L('Telefon', '+' + phone), L("Qo'shimcha tel.", d.phone2), L('Email', d.email), L('Telegram', d.tg), L('Manzil', d.addr), '',
    "🧒 <b>O'quvchi</b>", L('Ism', d.student), L("Tug'ilgan sana", d.dob), L('Jinsi', d.sex), L('Sinf', d.grade), L('Hozirgi maktab', d.school), L('Ingliz tili', d.eng), L('Qiziqishlar', d.ints), '',
    '📅 <b>Tashrif</b>', L('Kun', d.day), L('Vaqt', d.slot), L('Izoh', d.msg), '',
    `📎 Hujjatlar: ${files.length} ta${d.later ? ' (qolganini tashrif kuni olib keladi)' : ''}`,
    `🌐 Til: ${esc(d.lang || 'uz')}`,
  ].join('\n');

  const api = (m, body) => fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, { method: 'POST', body }).then(r => r.json());

  const fd = new FormData();
  fd.set('chat_id', CHAT); fd.set('text', text); fd.set('parse_mode', 'HTML'); fd.set('disable_web_page_preview', 'true');
  const sent = await api('sendMessage', fd).catch(() => null);
  if (!sent?.ok) return json(502, { ok: false, error: 'telegram' });

  for (const [k, f] of files) {
    const b = new FormData();
    b.set('chat_id', CHAT);
    b.set('reply_to_message_id', String(sent.result.message_id));
    b.set('caption', `${id} · ${DOC_NAMES[k] || k}`);
    b.set('document', f, f.name || k);
    await api('sendDocument', b).catch(() => null);
  }
  return json(200, { ok: true, id });
};

export const config = { path: '/api/register' };
