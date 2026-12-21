import { Level, LEVELS, Word, WORDS, wordById } from './words';

export type State = {
  ready: boolean; // karşılama ekranı tamamlandı mı
  levels: Level[];
  notify: boolean;
  hour: number;
  minute: number;
  accent: 'en-GB' | 'en-US';
  start: string; // ilk gün, YYYY-MM-DD
  days: Record<string, string>; // tamamlanan gün -> o günün kelimesi
};

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayNumber = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
};

export const initialState = (): State => ({
  ready: false, levels: LEVELS.map((l) => l.id), notify: true, hour: 9, minute: 0,
  accent: 'en-GB', start: dayKey(new Date()), days: {},
});

/** Seçili seviyeleri sırayla karıştırır: her gün başka bir seviyeden kelime gelir. */
export function pool(levels: Level[]): Word[] {
  const lists = LEVELS.filter((l) => levels.includes(l.id)).map((l) => WORDS.filter((w) => w.level === l.id));
  const longest = Math.max(0, ...lists.map((l) => l.length));
  return Array.from({ length: longest }, (_, i) => lists.flatMap((l) => (l[i] ? [l[i]] : []))).flat();
}

export function wordForDay(s: State, date: Date): Word {
  const key = dayKey(date);
  const done = wordById(s.days[key]);
  if (done) return done;
  const p = pool(s.levels.length ? s.levels : LEVELS.map((l) => l.id));
  const n = dayNumber(key) - dayNumber(s.start);
  return p[((n % p.length) + p.length) % p.length];
}

/** Bugün henüz yapılmadıysa seri bozulmuş sayılmaz, dünden geriye sayılır. */
export function streak(days: State['days'], today: Date): number {
  let n = 0;
  for (let i = days[dayKey(today)] ? 0 : 1; days[dayKey(addDays(today, -i))]; i++) n++;
  return n;
}

export type Question = { word: Word; kind: 'meaning' | 'word' | 'gap'; options: string[]; answer: string };

export function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Anlamı örtüşen kelimeler aynı soruda şık olmasın, yoksa iki doğru cevap çıkar.
const sameMeaning = (a: Word, b: Word) => a.tr.split(', ').some((m) => b.tr.split(', ').includes(m));

/** 5 soru: önce bugünün kelimesi, sonra öğrenilenler, eksik kalırsa seçili seviyelerden yeni kelimeler. */
export function makeQuiz(s: State, today: Date): Question[] {
  const first = wordForDay(s, today);
  const learned = shuffle(Object.values(s.days)).map(wordById).filter((w): w is Word => !!w);
  const words = [...new Set([first, ...learned, ...shuffle(pool(s.levels))])].slice(0, 5);
  const kinds: Question['kind'][] = ['meaning', 'gap', 'word', 'gap', 'meaning'];
  return words.map((word, i) => {
    const kind = kinds[i];
    const show = (w: Word) => (kind === 'meaning' ? w.tr : w.word);
    const others = shuffle(WORDS.filter((w) => w.pos === word.pos && !sameMeaning(w, word))).slice(0, 3);
    return { word, kind, answer: show(word), options: shuffle([word, ...others].map(show)) };
  });
}
