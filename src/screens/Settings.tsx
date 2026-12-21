import { Linking, Platform, Pressable, Switch, Text, View } from 'react-native';
import { State } from '../logic';
import { hosted } from '../notifications';
import { Connect } from '../WebPush';
import { Btn, C, LevelPicker, speak, TimePicker, u } from '../ui';

type Props = { s: State; set: (p: Partial<State>) => void; onNotify: (on: boolean) => void; onTest: () => void; denied: boolean };

export default function Settings({ s, set, onNotify, onTest, denied }: Props) {
  return (
    <View style={{ gap: 28 }}>
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={[u.h2, { marginBottom: 0 }]}>Günlük bildirim</Text>
          <Switch accessibilityLabel="Günlük bildirim" value={s.notify} onValueChange={onNotify} trackColor={{ true: C.red, false: '#b9adaf' }} thumbColor="#fff" />
        </View>
        {s.notify && !hosted && <TimePicker hour={s.hour} minute={s.minute} onChange={(hour, minute) => set({ hour, minute })} />}
        {s.notify && <Btn kind="line" label="Deneme bildirimi gönder" onPress={onTest} />}
        <Connect s={s} full />
        {denied && (
          <View style={{ gap: 10 }}>
            <Text style={u.p}>Telefonun bildirim iznini kapalı tutuyor. Açmak için telefon ayarlarından izin ver, sonra buradan yeniden aç.</Text>
            {Platform.OS !== 'web' && <Btn kind="line" label="Telefon ayarlarını aç" onPress={() => void Linking.openSettings()} />}
          </View>
        )}
      </View>
      <View>
        <Text style={u.h2}>Kelimeler</Text>
        <LevelPicker value={s.levels} onChange={(levels) => set({ levels })} />
      </View>
      <View>
        <Text style={u.h2}>Telaffuz</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {([['en-GB', 'İngiliz'], ['en-US', 'Amerikan']] as const).map(([id, name]) => (
            <Pressable key={id} accessibilityRole="radio" aria-checked={s.accent === id} accessibilityState={{ checked: s.accent === id }}
              onPress={() => { set({ accent: id }); speak('Good morning', id); }}
              style={[u.row, { flex: 1, justifyContent: 'center' }, s.accent === id && u.rowOn]}>
              <Text style={u.rowTitle}>{name}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
