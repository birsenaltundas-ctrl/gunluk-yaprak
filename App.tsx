import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { dayKey, State, wordForDay } from './src/logic';
import { askPermission, hosted, onTap, reschedule, sendTest } from './src/notifications';
import Quiz from './src/screens/Quiz';
import Settings from './src/screens/Settings';
import Today from './src/screens/Today';
import { load, save } from './src/store';
import { Connect, Install, needsInstall } from './src/WebPush';
import { Btn, C, LevelPicker, TimePicker, u } from './src/ui';
import { plain } from './src/words';

type Tab = 'today' | 'quiz' | 'settings';
const TABS: [Tab, string][] = [['today', 'Bugün'], ['quiz', 'Mini test'], ['settings', 'Ayarlar']];

export default function App() {
  return <SafeAreaProvider><Main /></SafeAreaProvider>;
}

function Main() {
  const inset = useSafeAreaInsets();
  const [s, setS] = useState<State | null>(null);
  const [tab, setTab] = useState<Tab>('today');
  const [today, setToday] = useState(() => new Date());
  const [denied, setDenied] = useState(false);
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);
  const [resumed, setResumed] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => { void load().then(setS); }, []);
  useEffect(() => { if (s) void save(s); }, [s]);

  // Bildirimleri etkileyen bir şey değişince ve uygulama her açıldığında yeniden planla.
  useEffect(() => { if (s) void reschedule(s); }, [s?.ready, s?.notify, s?.hour, s?.minute, s?.levels, resumed]);

  // Gece yarısı ya da uygulamaya dönüşte gün değişmişse yeni kelimeye geç.
  useEffect(() => {
    const check = () => setToday((t) => (dayKey(t) === dayKey(new Date()) ? t : new Date()));
    const id = setInterval(check, 30000);
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') { check(); setResumed((n) => n + 1); } });
    return () => { clearInterval(id); sub.remove(); };
  }, []);

  useEffect(() => onTap(() => setTab('today')), []);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab === 'today') return false;
      setTab('today');
      return true;
    });
    return () => sub.remove();
  }, [tab]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const set = useCallback((p: Partial<State>) => setS((old) => old && { ...old, ...p }), []);
  if (!s) return <View style={a.page} />;

  const word = wordForDay(s, today);
  const markDone = () => setS((old) => old && { ...old, days: { ...old.days, [dayKey(today)]: wordForDay(old, today).id } });
  const notify = async (on: boolean) => {
    const ok = !on || (await askPermission().catch(() => false));
    setDenied(!ok);
    set({ notify: on && ok });
    return ok;
  };
  const say = (title: string, body: string) => {
    clearTimeout(timer.current);
    setToast({ title, body });
    timer.current = setTimeout(() => setToast(null), 6000);
  };
  const test = async () => {
    if (Platform.OS === 'web' && !hosted) return say(`${word.word}: ${word.tr}`, `${plain(word.examples[0].en)}\n${word.examples[0].tr}`);
    if (!(await notify(true))) return;
    await sendTest(word);
    if (!hosted) say('Deneme bildirimi yolda', '5 saniye içinde gelecek. İstersen ekranı kilitleyip bekle.');
  };

  return (
    <View style={a.page}>
      <StatusBar style="dark" />
      <ScrollView key={s.ready ? tab : 'welcome'} contentContainerStyle={[a.content, { paddingTop: inset.top + 20 }]}>
        {needsInstall ? <Install /> : !s.ready ? (
          <View style={{ gap: 24 }}>
            <View style={{ gap: 8 }}>
              <Text style={u.h1}>Her gün bir yaprak, bir kelime</Text>
              <Text style={u.p}>{hosted ? 'Her gün 09.00’da' : 'Seçtiğin saatte'} yeni bir İngilizce kelime ve örnek cümlesi bildirim olarak gelir.</Text>
            </View>
            <View>
              <Text style={u.h2}>Hangi kelimeler gelsin?</Text>
              <LevelPicker value={s.levels} onChange={(levels) => set({ levels })} />
            </View>
            {!hosted && <View>
              <Text style={u.h2}>Saat kaçta gelsin?</Text>
              <TimePicker hour={s.hour} minute={s.minute} onChange={(hour, minute) => set({ hour, minute })} />
            </View>}
            <Btn label="Başla" onPress={async () => { await notify(true); set({ ready: true, start: dayKey(new Date()) }); }} />
          </View>
        ) : tab === 'today' ? <View style={{ gap: 20 }}><Connect s={s} /><Today s={s} today={today} onDone={markDone} onQuiz={() => setTab('quiz')} /></View>
          : tab === 'quiz' ? <Quiz key={dayKey(today)} s={s} today={today} onDone={markDone} onHome={() => setTab('today')} />
          : <Settings s={s} set={set} onNotify={(on) => void notify(on)} onTest={() => void test()} denied={denied} />}
      </ScrollView>

      {s.ready && !needsInstall && (
        <View style={[a.tabs, { paddingBottom: inset.bottom }]} accessibilityRole="tablist">
          {TABS.map(([id, name]) => (
            <Pressable key={id} accessibilityRole="tab" aria-selected={tab === id} accessibilityState={{ selected: tab === id }} onPress={() => setTab(id)} style={[a.tab, tab === id && { borderTopColor: C.red }]}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: tab === id ? C.red : C.soft }}>{name}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {toast && (
        <Pressable accessibilityRole="alert" onPress={() => { setToast(null); if (Platform.OS === 'web') setTab('today'); }} style={[a.toast, { top: inset.top + 10 }]}>
          {Platform.OS === 'web' && <Text style={{ color: '#e6d3d6', fontSize: 13 }}>Örnek görünüm · Günlük Yaprak</Text>}
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 17 }}>{toast.title}</Text>
          <Text style={{ color: '#fff', fontSize: 15, lineHeight: 21 }}>{toast.body}</Text>
        </Pressable>
      )}
    </View>
  );
}

const a = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff' },
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 18, paddingBottom: 32 },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.paper },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', borderTopWidth: 3, borderTopColor: 'transparent' },
  toast: { position: 'absolute', left: 12, right: 12, maxWidth: 496, marginHorizontal: 'auto', backgroundColor: C.ink, borderRadius: 14, padding: 14, gap: 3 },
});
