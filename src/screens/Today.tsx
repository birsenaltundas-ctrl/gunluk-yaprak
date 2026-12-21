import { Pressable, StyleSheet, Text, View } from 'react-native';
import { addDays, dayKey, State, streak, wordForDay } from '../logic';
import { Btn, C, Sentence, serif, speak, u } from '../ui';
import { LEVELS, plain } from '../words';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const SHORT = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];

export default function Today({ s, today, onDone, onQuiz }: { s: State; today: Date; onDone: () => void; onQuiz: () => void }) {
  const w = wordForDay(s, today);
  const n = streak(s.days, today);
  const done = !!s.days[dayKey(today)];
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  return (
    <View style={{ gap: 20 }}>
      <View style={t.leaf}>
        <View style={t.band}>
          <Text style={t.day}>{today.getDate()}</Text>
          <View style={{ flex: 1 }}>
            <Text style={t.month}>{MONTHS[today.getMonth()]} {today.getFullYear()}</Text>
            <Text style={t.weekday}>{DAYS[today.getDay()]}</Text>
          </View>
          <Text style={t.level}>{LEVELS.find((l) => l.id === w.level)!.name}</Text>
        </View>
        <View style={t.holes}>{Array.from({ length: 14 }, (_, i) => <View key={i} style={t.hole} />)}</View>
        <View style={{ padding: 20, paddingTop: 12, gap: 16 }}>
          <View>
            <Text style={[t.word, w.word.length > 11 && { fontSize: 36 }]} adjustsFontSizeToFit numberOfLines={1}>{w.word}</Text>
            <Text style={t.ipa}>/{w.ipa}/ · {w.pos}</Text>
            <Text style={t.tr}>{w.tr}</Text>
          </View>
          <Btn kind="line" label="Telaffuzu dinle" onPress={() => speak(w.word, s.accent, 0.8)} />
          {w.examples.map((e) => (
            <Pressable key={e.en} accessibilityRole="button" accessibilityLabel={`Cümleyi dinle: ${plain(e.en)}`} onPress={() => speak(plain(e.en), s.accent)} style={t.example}>
              <Sentence text={e.en} />
              <Text style={[u.p, { marginTop: 4 }]}>{e.tr}</Text>
            </Pressable>
          ))}
          <Text style={{ fontSize: 14, color: C.soft }}>Cümleyi dinlemek için üzerine dokun.</Text>
        </View>
      </View>

      {done ? <Btn label="Mini teste geç" onPress={onQuiz} /> : <Btn label="Öğrendim" onPress={onDone} />}

      <View>
        <Text style={u.h2}>{n ? `${n} günlük seri` : 'Serin bugün başlasın'}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {week.map((d) => {
            const ok = !!s.days[dayKey(d)];
            const isToday = dayKey(d) === dayKey(today);
            return (
              <View key={dayKey(d)} style={{ alignItems: 'center', gap: 6 }} accessible accessibilityLabel={`${DAYS[d.getDay()]}, ${ok ? 'tamamlandı' : 'tamamlanmadı'}`}>
                <View style={[t.dot, ok && { backgroundColor: C.red, borderColor: C.red }, isToday && !ok && { borderColor: C.red }]}>
                  <Text style={{ fontWeight: '700', color: ok ? '#fff' : C.soft }}>{ok ? '✓' : d.getDate()}</Text>
                </View>
                <Text style={{ fontSize: 13, color: isToday ? C.red : C.soft, fontWeight: isToday ? '700' : '400' }}>{SHORT[d.getDay()]}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const t = StyleSheet.create({
  leaf: { backgroundColor: C.paper, borderRadius: 14, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  band: { backgroundColor: C.red, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 14 },
  day: { fontFamily: serif, fontSize: 54, lineHeight: 62, fontWeight: '700', color: '#fff' },
  month: { fontSize: 18, fontWeight: '700', color: '#fff' },
  weekday: { fontSize: 15, color: '#fff' },
  level: { fontSize: 13, fontWeight: '700', color: C.deep, backgroundColor: '#fff', borderRadius: 6, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 4 },
  holes: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, marginTop: -5 },
  hole: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.deep },
  word: { fontFamily: serif, fontSize: 44, lineHeight: 54, fontWeight: '700', color: C.ink },
  ipa: { fontSize: 16, color: C.soft },
  tr: { fontSize: 22, lineHeight: 30, fontWeight: '700', color: C.red, marginTop: 8 },
  example: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 14 },
  dot: { width: 38, height: 38, borderRadius: 8, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper },
});
