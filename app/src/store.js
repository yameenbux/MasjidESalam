import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

// State that is still there next time the app opens. If storage is unavailable it lasts until the app closes.
export function useSaved(key, first) {
  const [v, set] = useState(first), [ready, setReady] = useState(false);
  useEffect(() => { AsyncStorage.getItem(key).then(s => s && set(JSON.parse(s))).catch(() => {}).finally(() => setReady(true)); }, [key]);
  const save = x => { set(x); AsyncStorage.setItem(key, JSON.stringify(x)).catch(() => {}); };
  return [v, save, ready];
}
