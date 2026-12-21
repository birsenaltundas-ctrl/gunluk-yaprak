// Günün kelimesini telefona gönderir. TZ=Europe/Istanbul ile çalışır.
import * as webpush from 'web-push';
import { initialState, plain, wordForDay } from './words.mjs';

const raw = process.env.BILDIRIM_KODU?.trim();
if (!raw) {
  console.log('BILDIRIM_KODU henüz eklenmemiş, bildirim gönderilmedi.');
  process.exit(0);
}
let c;
try { c = JSON.parse(Buffer.from(raw, 'base64').toString()); } catch { /* aşağıda */ }
if (!c?.sub?.endpoint) {
  console.error('BILDIRIM_KODU okunamadı. Uygulamadan yeni kod oluşturup yeniden yapıştır.');
  process.exit(1);
}
// GitHub planlı işleri geç başlatabildiği için erken başlar ve 09.00'u bekler.
if (process.env.BEKLE === '1') {
  const at = new Date();
  at.setHours(9, 0, 0, 0);
  const ms = at - Date.now();
  if (ms > 0 && ms < 3600000) await new Promise((r) => setTimeout(r, ms));
}
const w = wordForDay({ ...initialState(), levels: c.levels, start: c.start }, new Date());
const payload = JSON.stringify({ title: `${w.word}: ${w.tr}`, body: `${plain(w.examples[0].en)}\n${w.examples[0].tr}` });
const options = { TTL: 43200, urgency: 'high', vapidDetails: { subject: c.site, publicKey: c.pub, privateKey: c.key } };
if (process.env.PROVA) {
  const d = webpush.generateRequestDetails(c.sub, payload, options);
  console.log('PROVA', payload, d.headers.Authorization.slice(0, 12), d.body.length);
} else {
  try {
    await webpush.sendNotification(c.sub, payload, options);
    console.log('Bildirim gönderildi.');
  } catch (e) {
    console.error(`Bildirim gönderilemedi (${e.statusCode ?? e.message}).`, e.statusCode === 410 || e.statusCode === 404 ? 'Kod geçersiz: uygulamada yeni kod oluştur.' : '');
    process.exit(1);
  }
}
