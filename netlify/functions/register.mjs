// Smart maktabi — qabul arizasini Telegram botga yuboradigan server funksiyasi (Netlify Functions).
// Netlify'da shu ikki muhit o'zgaruvchisini qo'ying:
//   TELEGRAM_BOT_TOKEN  — @BotFather bergan token
//   TELEGRAM_CHAT_ID    — arizalar tushadigan guruh yoki kanal ID'si (masalan -1001234567890)
// Token hech qachon brauzerga chiqmaydi: u faqat shu funksiya ichida ishlatiladi.

import { randomInt } from 'node:crypto';

const MAX_FILE = 10 * 1024 * 1024;      // bitta fayl: 10 MB
const MAX_TOTAL = 20 * 1024 * 1024;     // jami: 20 MB
const MAX_BODY = MAX_TOTAL + 1024 * 1024;
const DOC_NAMES = { passport: 'Ota-ona pasporti', birth: "Tug'ilganlik guvohnomasi", tabel: 'Maktab tabeli', photo: '3×4 rasm' };

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const clip = (s, n = 300) => String(s ?? '').trim().slice(0, n);

// Fayl turini brauzer aytganiga emas, ichidagi baytlarga qarab aniqlaymiz
const sniff = async f => {
  const b = Buffer.from(await f.slice(0, 16).arrayBuffer()), at = (i, n) => b.toString('latin1', i, i + n);
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ['jpg', 'image/jpeg'];
  if (at(0, 8) === '\x89PNG\r\n\x1a\n') return ['png', 'image/png'];
  if (at(0, 4) === 'RIFF' && at(8, 4) === 'WEBP') return ['webp', 'image/webp'];
  if (at(0, 5) === '%PDF-') return ['pdf', 'application/pdf'];
  if (at(4, 4) === 'ftyp' && /^(hei[cxms]|hev[cxms]|mif1|msf1)$/.test(at(8, 4))) return ['heic', 'image/heic'];
  return null;
};
const sameOrigin = req => { try { return new URL(req.headers.get('origin')).host === new URL(req.url).host; } catch { return false; } };

export default async (req) => {
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method' });
  if (!sameOrigin(req)) return json(403, { ok: false, error: 'origin' });
  if (Number(req.headers.get('content-length')) > MAX_BODY) return json(413, { ok: false, error: 'too_big' });
  const TOKEN = process.env.TELEGRAM_BOT_TOKEN, CHAT = process.env.TELEGRAM_CHAT_ID;
  if (!TOKEN || !CHAT) return json(503, { ok: false, error: 'not_configured' });

  let form;
  try { form = await req.formData(); } catch { return json(400, { ok: false, error: 'bad_form' }); }

  // Bot-spamga qarshi: yashirin maydon to'ldirilgan bo'lsa, jim qabul qilamiz
  if (clip(form.get('website'))) return json(200, { ok: true, id: 'SM-0000' });

  let d;
  try { d = JSON.parse(form.get('data') || '{}'); } catch { return json(400, { ok: false, error: 'bad_json' }); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return json(400, { ok: false, error: 'bad_json' });

  // Server tomonida ham asosiy tekshiruv
  const phone = String(d.phone || '').replace(/\D/g, '');
  const errs = [];
  if (clip(d.parent).split(/\s+/).length < 2) errs.push('parent');
  if (phone.length !== 12 || !phone.startsWith('998')) errs.push('phone');
  if (clip(d.student).length < 3) errs.push('student');
  if (!/^([1-9]|1[01])-sinf$/.test(d.grade || '')) errs.push('grade');
  if (d.agree !== true) errs.push('agree');
  if (errs.length) return json(422, { ok: false, error: 'invalid', fields: errs });

  const files = [];
  let total = 0;
  for (const [k, v] of form.entries()) {
    if (!k.startsWith('doc_') || typeof v === 'string') continue;
    const key = k.slice(4);
    if (!Object.hasOwn(DOC_NAMES, key) || files.some(f => f[0] === key)) return json(400, { ok: false, error: 'file' });
    const kind = v.size <= MAX_FILE && await sniff(v);
    if (!kind) return json(413, { ok: false, error: 'file', field: k });
    total += v.size; files.push([key, v, kind]);
  }
  if (total > MAX_TOTAL) return json(413, { ok: false, error: 'too_big' });

  const id = 'SM-' + new Date().getFullYear() + '-' + randomInt(100000, 1000000);
  const L = (a, b, n = 150) => `<b>${esc(a)}:</b> ${esc(clip(b, n) || '—')}`;
  const text = [
    `🎓 <b>Yangi qabul arizasi</b> · <code>${id}</code>`, '',
    '👨‍👩‍👧 <b>Ota-ona</b>', L('F.I.Sh', d.parent), L('Kim', d.rel), L('Telefon', '+' + phone), L("Qo'shimcha tel.", d.phone2), L('Email', d.email), L('Telegram', d.tg), L('Manzil', d.addr), '',
    "🧒 <b>O'quvchi</b>", L('Ism', d.student), L("Tug'ilgan sana", d.dob), L('Jinsi', d.sex), L('Sinf', d.grade), L('Hozirgi maktab', d.school), L('Ingliz tili', d.eng), L('Qiziqishlar', d.ints), '',
    '📅 <b>Tashrif</b>', L('Kun', d.day), L('Vaqt', d.slot), L('Izoh', d.msg, 1000), '',
    `📎 Hujjatlar: ${files.length} ta${d.later ? ' (qolganini tashrif kuni olib keladi)' : ''}`,
    `🌐 Til: ${['uz', 'ru', 'en'].includes(d.lang) ? d.lang : 'uz'}`,
  ].join('\n');

  const api = (m, body) => fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, { method: 'POST', body, signal: AbortSignal.timeout(20000) }).then(r => r.json());

  const fd = new FormData();
  fd.set('chat_id', CHAT); fd.set('text', text); fd.set('parse_mode', 'HTML'); fd.set('disable_web_page_preview', 'true');
  const sent = await api('sendMessage', fd).catch(() => null);
  if (!sent?.ok) return json(502, { ok: false, error: 'telegram' });

  const results = await Promise.all(files.map(([k, f, [ext, type]]) => {
    const b = new FormData();
    b.set('chat_id', CHAT);
    b.set('reply_to_message_id', String(sent.result.message_id));
    b.set('caption', `${id} · ${DOC_NAMES[k]}`);
    b.set('document', new Blob([f], { type }), `${id}-${k}.${ext}`);   // foydalanuvchi bergan fayl nomi ishlatilmaydi
    return api('sendDocument', b).catch(() => null);
  }));
  const lost = files.filter((_, i) => !results[i]?.ok).map(([k]) => DOC_NAMES[k]);
  if (lost.length) {
    const w = new FormData();
    w.set('chat_id', CHAT); w.set('text', `⚠️ ${id}: hujjat yetib kelmadi — ${lost.join(', ')}. Ota-onadan qayta so'rang.`);
    await api('sendMessage', w).catch(() => null);
  }
  return json(200, { ok: true, id });
};

// Bitta IP'dan 3 daqiqada 10 tagacha so'rov (ortig'iga Netlify 429 qaytaradi)
export const config = { path: '/api/register', rateLimit: { windowLimit: 10, windowSize: 180, aggregateBy: ['ip', 'domain'] } };
