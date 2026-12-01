import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

// Android SharedPreferences üzerinde çalışan küçük anahtar/değer deposu.
// Native tarafı: android/app/src/main/java/com/spy/SpyStorageModule.kt
export interface Spec extends TurboModule {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export default TurboModuleRegistry.get<Spec>('SpyStorage');
