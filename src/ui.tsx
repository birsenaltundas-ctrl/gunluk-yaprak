import * as Speech from 'expo-speech';
import { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextStyle, View } from 'react-native';
import { Level, LEVELS } from './words';
import { State } from './logic';

export const C = { red: '#c4162a', deep: '#8f0d1d', paper: '#ffffff', ink: '#1c1416', soft: '#6b5c5f', line: '#e6dcdd', tint: '#fbeaec', green: '#1b7a45', greenTint: '#e3f4ea' };
export const serif = Platform.select({ ios: 'Georgia', web: 'Georgia, "Times New Roman", serif', default: 'serif' });

export const speak = (text: string, language: State['accent'], rate = 0.9) => {
  Speech.stop();
  Speech.speak(text, { language, rate });
};

export function Btn({ label, onPress, kind = 'main', disabled }: { label: string; onPress: () => void; kind?: 'main' | 'line'; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [u.btn, kind === 'line' && u.btnLine, (pressed || disabled) && { opacity: 0.6 }]}>
      <Text style={[u.btnText, kind === 'line' && { color: C.red }]}>{label}</Text>
    </Pressable>
  );
}

/** {…} içindeki bölümü vurgular ya da testte boş bırakır. */
export function Sentence({ text, gap, style }: { text: string; gap?: boolean; style?: TextStyle }) {
  return (
    <Text style={[u.sentence, style]}>
      {text.split(/\{(.+?)\}/).map((p, i) =>
        i % 2 ? <Text key={i} style={{ color: C.red, fontWeight: '700' }}>{gap ? '______' : p}</Text> : p)}
    </Text>
  );
}

export function LevelPicker({ value, onChange }: { value: Level[]; onChange: (l: Level[]) => void }) {
  return (
    <View style={{ gap: 8 }}>
      {LEVELS.map((l) => {
        const on = value.includes(l.id);
        const toggle = () => {
          const next = on ? value.filter((x) => x !== l.id) : [...value, l.id];
          if (next.length) onChange(next); // en az bir seviye seçili kalır
        };
        return (
          <Pressable key={l.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} onPress={toggle} style={[u.row, on && u.rowOn]}>
            <View style={{ flex: 1 }}>
              <Text style={u.rowTitle}>{l.name}</Text>
              <Text style={u.rowSub}>{l.sub}</Text>
            </View>
            <View style={[u.check, on && { backgroundColor: C.red, borderColor: C.red }]}>
              {on && <Text style={{ color: '#fff', fontWeight: '700' }}>✓</Text>}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function TimePicker({ hour, minute, onChange }: { hour: number; minute: number; onChange: (h: number, m: number) => void }) {
  const part = (label: string, value: number, step: number, max: number, set: (n: number) => void): ReactNode => (
    <View style={u.time}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label} azalt`} style={u.step} onPress={() => set((value - step + max) % max)}><Text style={u.stepText}>−</Text></Pressable>
      <Text style={u.digits}>{String(value).padStart(2, '0')}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label} artır`} style={u.step} onPress={() => set((value + step) % max)}><Text style={u.stepText}>+</Text></Pressable>
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {part('Saati', hour, 1, 24, (h) => onChange(h, minute))}
      <Text style={u.digits}>:</Text>
      {part('Dakikayı', minute, 5, 60, (m) => onChange(hour, m))}
    </View>
  );
}

export const u = StyleSheet.create({
  btn: { backgroundColor: C.red, minHeight: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  btnLine: { backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.red },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  sentence: { fontSize: 18, lineHeight: 26, color: C.ink },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60, padding: 12, borderRadius: 10, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.paper },
  rowOn: { borderColor: C.red, backgroundColor: C.tint },
  rowTitle: { fontSize: 17, fontWeight: '700', color: C.ink },
  rowSub: { fontSize: 14, color: C.soft, marginTop: 2 },
  check: { width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  time: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderColor: C.line, borderRadius: 10, backgroundColor: C.paper },
  step: { width: 44, height: 52, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 24, color: C.red, fontWeight: '700' },
  digits: { fontSize: 24, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  h1: { fontFamily: serif, fontSize: 32, lineHeight: 38, fontWeight: '700', color: C.ink },
  h2: { fontSize: 18, fontWeight: '700', color: C.ink, marginBottom: 10 },
  p: { fontSize: 16, lineHeight: 23, color: C.soft },
});
