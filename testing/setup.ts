// Tüm testlerde ortak taklitler.

// Güvenli alan kütüphanesinin native kısmı testte yok; kendi sahte sürümünü kullan.
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

// Kalıcı depo: native modül yerine bellekteki bir Map. Testler `__store` üzerinden içeriğe bakabilir.
jest.mock('../src/native/NativeSpyStorage', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    __store: store,
    default: {
      getItem: jest.fn((key: string) => (store.has(key) ? (store.get(key) as string) : null)),
      setItem: jest.fn((key: string, value: string) => {
        store.set(key, value);
      }),
      removeItem: jest.fn((key: string) => {
        store.delete(key);
      }),
    },
  };
});
