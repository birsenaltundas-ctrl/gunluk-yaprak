import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { addDays, State, wordForDay } from './logic';
import { plain, Word } from './words';

// iOS bir uygulama için en fazla 64 bekleyen bildirim tutar. 30 gün planlanır,
// uygulama her açıldığında liste yenilenir.
export const hosted = false; // yalnızca web sürümünde kullanılır
const DAYS_AHEAD = 30;
const CHANNEL = 'gunun-kelimesi';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

const content = (w: Word) => ({
  title: `${w.word}: ${w.tr}`,
  body: `${plain(w.examples[0].en)}\n${w.examples[0].tr}`,
  sound: true,
});

async function channel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Günün kelimesi', importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

export async function askPermission(): Promise<boolean> {
  await channel(); // Android 13+ izin penceresi için kanal önce oluşturulmalı
  const now = await Notifications.getPermissionsAsync();
  return now.granted || (await Notifications.requestPermissionsAsync()).granted;
}

async function plan(s: State) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!s.ready || !s.notify || !(await Notifications.getPermissionsAsync()).granted) return;
  await channel();
  const now = new Date();
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const date = addDays(now, i);
    date.setHours(s.hour, s.minute, 0, 0);
    if (date <= now) continue;
    await Notifications.scheduleNotificationAsync({
      content: content(wordForDay(s, date)),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
    });
  }
}

// Ayar art arda değişirse planlamalar üst üste binmesin; yalnızca sonuncusu çalışır.
let queue: Promise<void> = Promise.resolve();
let latest = 0;
export function reschedule(s: State): Promise<void> {
  const id = ++latest;
  queue = queue.then(() => (id === latest ? plan(s) : undefined)).catch((e) => console.warn('Bildirim planlanamadı', e));
  return queue;
}

/** Ayarlar ekranındaki deneme düğmesi: 5 saniye sonra gerçek bir bildirim. */
export async function sendTest(w: Word) {
  await Notifications.scheduleNotificationAsync({
    content: content(w),
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL },
  });
}

export function onTap(open: () => void): () => void {
  const sub = Notifications.addNotificationResponseReceivedListener(open);
  return () => sub.remove();
}
