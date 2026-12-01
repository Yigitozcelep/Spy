import { CATEGORIES } from '../src/data/locations';
import {
  applyResult,
  createRound,
  DEFAULT_SETTINGS,
  pickLocation,
  Player,
  randomSpyRange,
  ranking,
  resolveSpyCount,
  sanitizePlayers,
  sanitizeSettings,
  Settings,
} from '../src/game';

function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const players = (n: number): Player[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, score: 0 }));

describe('mekân verisi', () => {
  test('16 kategori ve toplam 400 mekân var', () => {
    expect(CATEGORIES).toHaveLength(16);
    expect(CATEGORIES.reduce((sum, c) => sum + c.locations.length, 0)).toBe(400);
  });

  test('kategori kimlikleri ve mekân adları benzersiz', () => {
    expect(new Set(CATEGORIES.map(c => c.id)).size).toBe(16);
    const all = CATEGORIES.flatMap(c => c.locations);
    expect(new Set(all).size).toBe(all.length);
    expect(all.every(l => l.trim() === l && l.length > 0)).toBe(true);
  });
});

describe('casus sayısı', () => {
  test('sabit sayı oyuncu sayısının altında kalır', () => {
    const s: Settings = { ...DEFAULT_SETTINGS, spyCount: 9 };
    expect(resolveSpyCount(5, s)).toBe(4);
    expect(resolveSpyCount(5, { ...s, spyCount: 2 })).toBe(2);
  });

  test('rastgele modda aralığın tamamı çıkar, dışına taşmaz', () => {
    const s: Settings = { ...DEFAULT_SETTINGS, randomSpies: true };
    const rng = seededRng(7);
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) {
      seen.add(resolveSpyCount(8, s, rng));
    }
    expect(randomSpyRange(8)).toEqual([1, 4]);
    expect([...seen].sort()).toEqual([1, 2, 3, 4]);
    expect(randomSpyRange(3)).toEqual([1, 1]);
  });
});

describe('tur oluşturma', () => {
  test('casuslar oyunculardan seçilir ve her oyuncu casus olabilir', () => {
    const rng = seededRng(42);
    const ps = players(5);
    const spyHits = new Map<string, number>();
    for (let i = 0; i < 400; i++) {
      const { round } = createRound(ps, DEFAULT_SETTINGS, [], rng);
      expect(round.spyIds).toHaveLength(1);
      expect(ps.some(p => p.id === round.firstPlayerId)).toBe(true);
      spyHits.set(round.spyIds[0], (spyHits.get(round.spyIds[0]) ?? 0) + 1);
    }
    expect(spyHits.size).toBe(5);
    for (const hits of spyHits.values()) {
      expect(hits).toBeGreaterThan(40);
    }
  });

  test('birden çok casus birbirinden farklıdır', () => {
    const { round } = createRound(players(6), { ...DEFAULT_SETTINGS, spyCount: 3 }, [], seededRng(1));
    expect(new Set(round.spyIds).size).toBe(3);
  });

  test('mekân yalnızca seçili kategorilerden gelir', () => {
    const only = 'is-sanayi';
    const settings: Settings = {
      ...DEFAULT_SETTINGS,
      disabledCategoryIds: CATEGORIES.filter(c => c.id !== only).map(c => c.id),
    };
    const rng = seededRng(3);
    for (let i = 0; i < 50; i++) {
      const { round } = createRound(players(4), settings, [], rng);
      expect(round.categoryId).toBe(only);
      expect(round.categoryName).toBe('İş & Sanayi');
      expect(CATEGORIES.find(c => c.id === only)!.locations).toContain(round.location);
    }
  });

  test('mekânlar bitene kadar tekrar etmez, bitince yeniden başlar', () => {
    const cats = [CATEGORIES[2]]; // Sağlık: 23 mekân
    const rng = seededRng(9);
    let used: string[] = ['spor/Halı saha'];
    const picked: string[] = [];
    for (let i = 0; i < 23; i++) {
      const r = pickLocation(cats, used, rng);
      picked.push(r.location);
      used = r.used;
    }
    expect(new Set(picked).size).toBe(23);
    const again = pickLocation(cats, used, rng);
    expect(cats[0].locations).toContain(again.location);
    // Başka kategorinin geçmişi korunur, bu kategorininki sıfırlanır.
    expect(again.used).toContain('spor/Halı saha');
    expect(again.used).toHaveLength(2);
  });

  test('hiç kategori yoksa hata verir', () => {
    expect(() => pickLocation([], [])).toThrow();
  });
});

describe('puanlama', () => {
  const round = { categoryId: 'spor', categoryName: 'Spor', location: 'Maraton', spyIds: ['p1', 'p3'], firstPlayerId: 'p0' };

  test('casus kazanırsa her casus 1 puan alır', () => {
    const after = applyResult(players(4), round, true);
    expect(after.map(p => p.score)).toEqual([0, 1, 0, 1]);
  });

  test('oyuncular kazanırsa puan değişmez', () => {
    const after = applyResult(players(4), round, false);
    expect(after.map(p => p.score)).toEqual([0, 0, 0, 0]);
  });

  test('sıralama puana göredir, eşit puanlar aynı sırayı paylaşır', () => {
    const ps = players(4);
    ps[2].score = 3;
    ps[0].score = 1;
    ps[3].score = 1;
    const r = ranking(ps);
    expect(r.map(e => e.player.id)).toEqual(['p2', 'p0', 'p3', 'p1']);
    expect(r.map(e => e.rank)).toEqual([1, 2, 2, 4]);
  });
});

describe('kayıttan yükleme', () => {
  test('bozuk veriler varsayılana döner', () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings({ spyCount: -2, roundMinutes: 999, disabledCategoryIds: ['yok', 'spor'] })).toEqual({
      ...DEFAULT_SETTINGS,
      disabledCategoryIds: ['spor'],
    });
    expect(sanitizePlayers('x')).toHaveLength(5);
    expect(sanitizePlayers([{ id: 'a', name: 'Ali', score: 2 }])).toHaveLength(3);
    expect(sanitizePlayers([{ id: 'a', name: 'Ali', score: 2 }])[0]).toEqual({ id: 'a', name: 'Ali', score: 2 });
  });
});
