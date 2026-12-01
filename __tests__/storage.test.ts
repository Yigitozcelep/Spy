import NativeSpyStorage from '../src/native/NativeSpyStorage';
import { loadJSON, saveJSON } from '../src/storage';

const { __store: store } = jest.requireMock('../src/native/NativeSpyStorage') as { __store: Map<string, string> };
const native = NativeSpyStorage as unknown as { getItem: jest.Mock; setItem: jest.Mock };

beforeEach(() => store.clear());

describe('kalıcı depo', () => {
  test('kaydedilen değer aynen geri okunur', () => {
    saveJSON('k', { a: 1, b: ['x', 'ş'], c: null });
    expect(store.get('k')).toBe('{"a":1,"b":["x","ş"],"c":null}');
    expect(loadJSON('k')).toEqual({ a: 1, b: ['x', 'ş'], c: null });
  });

  test('olmayan anahtar null döner', () => {
    expect(loadJSON('yok')).toBeNull();
  });

  test('bozuk JSON çökertmez, null döner', () => {
    store.set('k', '{bozuk');
    expect(loadJSON('k')).toBeNull();
  });

  test('native taraf hata fırlatsa da oyun çökmez', () => {
    native.getItem.mockImplementationOnce(() => {
      throw new Error('disk hatası');
    });
    expect(loadJSON('k')).toBeNull();
    native.setItem.mockImplementationOnce(() => {
      throw new Error('disk dolu');
    });
    expect(() => saveJSON('k', 1)).not.toThrow();
  });

  test('JSON\'a çevrilemeyen değer sessizce atlanır', () => {
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    expect(() => saveJSON('k', loop)).not.toThrow();
    expect(store.has('k')).toBe(false);
  });
});

describe('native modül yokken', () => {
  test('bellekte çalışmaya devam eder', () => {
    jest.isolateModules(() => {
      jest.doMock('../src/native/NativeSpyStorage', () => ({ __esModule: true, default: null }));
      const storage = require('../src/storage') as typeof import('../src/storage');
      expect(storage.loadJSON('k')).toBeNull();
      storage.saveJSON('k', [1, 2]);
      expect(storage.loadJSON('k')).toEqual([1, 2]);
    });
  });
});
