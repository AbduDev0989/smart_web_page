// Netlify build: faqat ommaviy fayllarni dist/ ga ko'chiradi va xavfsizlik sarlavhalarini (_headers) yozadi.
// Yangi sahifa yoki papka qo'shsangiz, PUBLIC ro'yxatiga kiriting, aks holda u saytga chiqmaydi.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'dist');
const PUBLIC = ['index.html', 'register.html', 'olimpiada.html', 'js/i18n.js', 'img', '3d'];

rmSync(OUT, { recursive: true, force: true });
for (const p of PUBLIC) {
  mkdirSync(dirname(join(OUT, p)), { recursive: true });
  cpSync(join(ROOT, p), join(OUT, p), { recursive: true });
}

// Har bir ichki <script> ning SHA-256 xeshi: begona (kiritilgan) skript brauzerda ishlamaydi.
const hashes = new Set();
for (const p of [...PUBLIC.filter(f => f.endsWith('.html')), '3d/index.html']) {
  const html = readFileSync(join(ROOT, p), 'utf8').replace(/\r\n?/g, '\n');
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\ssrc=/i.test(attrs)) hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  }
}

const csp = [
  "default-src 'none'",
  `script-src 'self' ${[...hashes].join(' ')}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self' data: blob:",
  "media-src 'self'",
  "manifest-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  // Bot formani Telegram ichida (web_app) ochadi; Telegram Web uni iframe'da ko'rsatadi.
  "frame-ancestors 'self' https://web.telegram.org",
].join('; ');

writeFileSync(join(OUT, '_headers'), `/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin-allow-popups
`);
console.log(`dist/ tayyor: ${PUBLIC.length} ta yo'l, ${hashes.size} ta skript xeshi`);
