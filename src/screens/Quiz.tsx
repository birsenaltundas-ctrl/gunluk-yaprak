import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { makeQuiz, State } from '../logic';
import { Btn, C, Sentence, speak, u } from '../ui';
import { plain } from '../words';

export default function Quiz({ s, today, onDone, onHome }: { s: State; today: Date; onDone: () => void; onHome: () => void }) {
  const [qs, setQs] = useState(() => makeQuiz(s, today));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  if (i >= qs.length) {
    return (
      <View style={{ gap: 16 }}>
        <Text style={u.h1}>{score} / {qs.length} doğru</Text>
        <Text style={u.p}>{score === qs.length ? 'Hepsini bildin.' : 'Yeni bir testle tekrar deneyebilirsin.'} Bugün serine işlendi.</Text>
        <Btn label="Yeni test" onPress={() => { setQs(makeQuiz(s, today)); setI(0); setScore(0); setPicked(null); }} />
        <Btn kind="line" label="Bugünün kelimesine dön" onPress={onHome} />
      </View>
    );
  }

  const q = qs[i];
  const ex = q.word.examples[0];
  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    if (o === q.answer) setScore(score + 1);
    speak(q.kind === 'gap' ? plain(ex.en) : q.word.word, s.accent);
  };
  const next = () => {
    if (i + 1 === qs.length) onDone();
    setPicked(null);
    setI(i + 1);
  };

  return (
    <View style={{ gap: 18 }}>
      <View accessible accessibilityLabel={`Soru ${i + 1} / ${qs.length}`} style={{ flexDirection: 'row', gap: 6 }}>
        {qs.map((_, k) => <View key={k} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: k <= i ? C.red : C.line }} />)}
      </View>
      {q.kind === 'gap' ? (
        <View style={{ gap: 6 }}>
          <Text style={u.p}>Boşluğa hangi kelime gelir?</Text>
          <Sentence text={ex.en} gap={!picked} style={{ fontSize: 24, lineHeight: 33 }} />
          <Text style={u.p}>{ex.tr}</Text>
        </View>
      ) : (
        <View style={{ gap: 6 }}>
          <Text style={u.p}>{q.kind === 'meaning' ? 'Bu kelime ne demek?' : 'Bunun İngilizcesi hangisi?'}</Text>
          <Text style={u.h1}>{q.kind === 'meaning' ? q.word.word : q.word.tr}</Text>
        </View>
      )}
      <View style={{ gap: 10 }}>
        {q.options.map((o) => {
          const right = !!picked && o === q.answer;
          const wrong = picked === o && o !== q.answer;
          return (
            <Pressable key={o} accessibilityRole="button" disabled={!!picked} onPress={() => pick(o)}
              style={[u.row, right && { borderColor: C.green, backgroundColor: C.greenTint }, wrong && u.rowOn]}>
              <Text style={[u.rowTitle, { flex: 1 }]}>{o}</Text>
              {right && <Text style={{ color: C.green, fontWeight: '700', fontSize: 15 }}>Doğru</Text>}
              {wrong && <Text style={{ color: C.red, fontWeight: '700', fontSize: 15 }}>Yanlış</Text>}
            </Pressable>
          );
        })}
      </View>
      <Btn label={i + 1 === qs.length ? 'Sonucu gör' : 'Sonraki soru'} onPress={next} disabled={!picked} />
    </View>
  );
}
