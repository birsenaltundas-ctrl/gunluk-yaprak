import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { State } from './logic';
import { canPush, hosted, makeCode } from './notifications.web';
import { Btn, C, u } from './ui';

export const needsInstall = hosted && !canPush;
const KEY = 'gunluk-yaprak-kod';
const signature = (s: State) => [...s.levels].sort().join() + s.start;
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

const Steps = ({ items }: { items: string[] }) => (
  <View style={{ gap: 10 }}>
    {items.map((t, i) => (
      <View key={t} style={{ flexDirection: 'row', gap: 10 }}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: C.red, width: 18 }}>{i + 1}</Text>
        <Text style={[u.p, { flex: 1, color: C.ink }]}>{t}</Text>
      </View>
    ))}
  </View>
);

export function Install() {
  return (
    <View style={{ gap: 20 }}>
      <Text style={u.h1}>Önce ana ekrana ekle</Text>
      <Text style={u.p}>iPhone bildirimlere yalnızca ana ekrandan açılan uygulamalarda izin verir (iOS 16.4 ve üstü).</Text>
      <Steps items={['Bu sayfayı Safari’de aç.', 'Paylaş düğmesine dokun.', '“Ana Ekrana Ekle”yi seç, ardından “Ekle”ye dokun.', 'Günlük Yaprak’ı ana ekrandaki simgesinden aç.']} />
    </View>
  );
}

export function Connect({ s, full }: { s: State; full?: boolean }) {
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'idle' | 'busy' | 'made' | 'copied'>('idle');
  const [error, setError] = useState('');
  const [done, setDone] = useState(saved);
  if (!hosted || !s.notify || (done === signature(s) && !full && step === 'idle')) return null;

  const owner = location.hostname.split('.')[0];
  const repo = location.pathname.split('/')[1];
  const make = async () => {
    setStep('busy');
    setError('');
    try {
      setCode(await makeCode(s));
      setStep('made');
    } catch {
      setError('Kod oluşturulamadı. Bildirim iznini ve internet bağlantını kontrol edip yeniden dene.');
      setStep('idle');
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      try { localStorage.setItem(KEY, signature(s)); } catch { /* yalnızca hatırlatma için */ }
      setDone(signature(s));
      setStep('copied');
    } catch {
      setError('Kopyalanamadı, yeniden dokun.');
    }
  };

  return (
    <View style={{ gap: 12, padding: 16, borderRadius: 12, backgroundColor: C.tint }}>
      <Text style={[u.h2, { marginBottom: 0 }]}>{done && done !== signature(s) ? 'Kelime seçimin değişti, kodu yenile' : 'Günlük bildirimi bağla'}</Text>
      {step === 'copied' ? (
        <>
          <Steps items={['GitHub’ı aç ve giriş yap.', 'Name kutusuna BILDIRIM_KODU yaz.', 'Secret kutusuna kodu yapıştır, “Add secret”e dokun.']} />
          <Text style={u.p}>Kod daha önce eklendiyse GitHub’da BILDIRIM_KODU’nun yanındaki kalemle güncelle.</Text>
          <Btn label="GitHub’ı aç" onPress={() => void Linking.openURL(`https://github.com/${owner}/${repo}/settings/secrets/actions${done && full ? '' : '/new'}`)} />
        </>
      ) : step === 'made' ? (
        <>
          <Text style={[u.p, { color: C.ink }]}>Kod hazır. Bu kod şifre gibidir: yalnızca GitHub’daki gizli alana yapıştır, kimseye gönderme.</Text>
          <Btn label="Kodu kopyala" onPress={() => void copy()} />
        </>
      ) : (
        <>
          <Text style={u.p}>Her gün 09.00’da bildirim gelmesi için bir kez kod oluşturup GitHub’a eklemen gerekiyor. Yeni kod oluşturunca eskisi çalışmaz.</Text>
          <Btn label={step === 'busy' ? 'Oluşturuluyor' : 'Kod oluştur'} disabled={step === 'busy'} onPress={() => void make()} />
        </>
      )}
      {!!error && <Text accessibilityRole="alert" style={{ color: C.red, fontSize: 15, fontWeight: '700' }}>{error}</Text>}
    </View>
  );
}
