import { State } from './logic';

// Telefon sürümünde gerekmez; web sürümü WebPush.web.tsx dosyasındadır.
export const needsInstall = false;
export function Install() { return null; }
export function Connect(_: { s: State; full?: boolean }) { return null; }
