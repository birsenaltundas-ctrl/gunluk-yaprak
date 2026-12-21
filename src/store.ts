import AsyncStorage from '@react-native-async-storage/async-storage';
import { initialState, State } from './logic';

const KEY = 'gunluk-yaprak-v1';

export async function load(): Promise<State> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...initialState(), ...JSON.parse(raw) } : initialState();
  } catch {
    return initialState();
  }
}
export async function save(s: State) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Depolama kapalıysa uygulama bu oturumda çalışmaya devam eder.
  }
}
