// Ana ekrana eklenen web uygulamasının bildirimleri. Günlük bildirimi GitHub Actions gönderir (send/send.mjs).
import type { State } from './logic';
import { plain, Word } from './words';

/** GitHub Pages'te mi çalışıyor? Claude önizlemesinde bildirim yoktur, ekranda örnek gösterilir. */
export const hosted = /\.github\.io$|^localhost$/.test(location.hostname);
export const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const ready = () => navigator.serviceWorker.ready;
if (hosted && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

export async function askPermission(): Promise<boolean> {
  if (!hosted) return true;
  return canPush && (await Notification.requestPermission()) === 'granted';
}

export async function sendTest(w: Word) {
  if (!hosted) return;
  await (await ready()).showNotification(`${w.word}: ${w.tr}`, {
    body: `${plain(w.examples[0].en)}\n${w.examples[0].tr}`, icon: 'icon-192.png', tag: 'deneme',
  });
}

const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** Bu telefona bildirim göndermeye yarayan gizli kod. Anahtar telefonda üretilir, başka yere gönderilmez. */
export async function makeCode(s: State): Promise<string> {
  const reg = await ready();
  await (await reg.pushManager.getSubscription())?.unsubscribe();
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const pub = await crypto.subtle.exportKey('raw', pair.publicKey);
  const { d } = await crypto.subtle.exportKey('jwk', pair.privateKey);
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pub });
  const site = location.origin + location.pathname;
  return btoa(JSON.stringify({ sub: sub.toJSON(), pub: b64(pub), key: d, site, levels: s.levels, start: s.start }));
}

export const reschedule = async (_: State) => {};
export const onTap = (_: () => void) => () => {};
