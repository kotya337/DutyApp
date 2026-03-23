import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  TASKS: '@duty/tasks',
  USER: '@duty/user',
  RANKING_WEEK: '@duty/ranking_week',
  RANKING_MONTH: '@duty/ranking_month',
  RANKING_ALL: '@duty/ranking_all',
  INITIALIZED: '@duty/initialized',
} as const;

export async function getItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function setItem(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export { KEYS };
