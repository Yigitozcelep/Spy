import NativeSpyStorage from './native/NativeSpyStorage';

// Native modül yoksa (ör. testlerde) sessizce bellekte çalışır.
const memory = new Map<string, string>();

export function loadJSON<T>(key: string): T | null {
  try {
    const raw = NativeSpyStorage ? NativeSpyStorage.getItem(key) : memory.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    const raw = JSON.stringify(value);
    if (NativeSpyStorage) {
      NativeSpyStorage.setItem(key, raw);
    } else {
      memory.set(key, raw);
    }
  } catch {
    // Kayıt başarısız olursa oyun bellekteki durumla devam eder.
  }
}
