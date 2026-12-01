import { CATEGORIES } from '../src/data/words';
import {
  DEFAULT_SETTINGS,
  MAX_PLAYERS,
  MAX_ROUND_MINUTES,
  MIN_PLAYERS,
  Player,
  Round,
  Settings,
  applyResult,
  categoryById,
  createRound,
  defaultPlayers,
  displayName,
  enabledCategories,
  maxSpyCount,
  newPlayerId,
  pickWord,
  pruneUsed,
  randomSpyRange,
  ranking,
  resolveSpyCount,
  sanitizePlayers,
  sanitizeSettings,
  shuffle,
  wordKey,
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

const onlyCategory = (id: string): Settings => ({
  ...DEFAULT_SETTINGS,
  disabledCategoryIds: CATEGORIES.filter(c => c.id !== id).map(c => c.id),
});

describe('oyuncular', () => {
  test('varsayılan oyuncular benzersiz kimlikli ve sıfır puanlı', () => {
    const list = defaultPlayers();
    expect(list).toHaveLength(5);
    expect(new Set(list.map(p => p.id)).size).toBe(5);
    expect(list.every(p => p.score === 0 && p.name === '')).toBe(true);
    expect(defaultPlayers(8)).toHaveLength(8);
  });

  test('yeni kimlikler çakışmaz', () => {
    const ids = new Set(Array.from({ length: 2000 }, () => newPlayerId()));
    expect(ids.size).toBe(2000);
  });

  test('boş ya da yalnızca boşluk olan isim "Oyuncu N" olarak gösterilir', () => {
    expect(displayName({ id: 'a', name: '', score: 0 }, 0)).toBe('Oyuncu 1');
    expect(displayName({ id: 'a', name: '   ', score: 0 }, 6)).toBe('Oyuncu 7');
    expect(displayName({ id: 'a', name: '  Ayşe ', score: 0 }, 2)).toBe('Ayşe');
  });
});

describe('casus sayısı', () => {
  test('her zaman en az bir kişi casus değildir', () => {
    for (let n = MIN_PLAYERS; n <= MAX_PLAYERS; n++) {
      expect(maxSpyCount(n)).toBe(n - 1);
    }
  });

  test('sabit sayı 1 ile oyuncu sayısı − 1 arasına sıkıştırılır', () => {
    const s: Settings = { ...DEFAULT_SETTINGS, spyCount: 9 };
    expect(resolveSpyCount(5, s)).toBe(4);
    expect(resolveSpyCount(5, { ...s, spyCount: 2 })).toBe(2);
    expect(resolveSpyCount(5, { ...s, spyCount: 0 })).toBe(1);
    expect(resolveSpyCount(3, { ...s, spyCount: 3 })).toBe(2);
  });

  test('rastgele aralık 1 ile oyuncu sayısının yarısı arasıdır', () => {
    expect(randomSpyRange(3)).toEqual([1, 1]);
    expect(randomSpyRange(4)).toEqual([1, 2]);
    expect(randomSpyRange(5)).toEqual([1, 2]);
    expect(randomSpyRange(8)).toEqual([1, 4]);
    expect(randomSpyRange(20)).toEqual([1, 10]);
  });

  test('rastgele modda aralığın tamamı çıkar, dışına taşmaz', () => {
    const s: Settings = { ...DEFAULT_SETTINGS, randomSpies: true, spyCount: 7 };
    for (let n = MIN_PLAYERS; n <= MAX_PLAYERS; n++) {
      const rng = seededRng(n);
      const [min, max] = randomSpyRange(n);
      const seen = new Set<number>();
      for (let i = 0; i < 600; i++) {
        seen.add(resolveSpyCount(n, s, rng));
      }
      expect([...seen].sort((a, b) => a - b)).toEqual(Array.from({ length: max - min + 1 }, (_, i) => min + i));
    }
  });

  test('rastgele sayı üreticisi uç değer verse de aralık aşılmaz', () => {
    const s: Settings = { ...DEFAULT_SETTINGS, randomSpies: true };
    expect(resolveSpyCount(8, s, () => 0)).toBe(1);
    expect(resolveSpyCount(8, s, () => 0.999999)).toBe(4);
  });
});

describe('karıştırma', () => {
  test('eleman kaybetmez, girdiyi değiştirmez', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const copy = input.slice();
    const out = shuffle(input, seededRng(5));
    expect(input).toEqual(copy);
    expect(out.slice().sort((a, b) => a - b)).toEqual(copy);
  });

  test('her eleman her konuma gelebilir', () => {
    const rng = seededRng(11);
    const firsts = new Set<number>();
    for (let i = 0; i < 300; i++) {
      firsts.add(shuffle([1, 2, 3, 4], rng)[0]);
    }
    expect(firsts.size).toBe(4);
  });
});

describe('kelime seçimi', () => {
  test('yalnızca seçili kategorilerden gelir', () => {
    const settings = onlyCategory('vahsi-hayvanlar');
    expect(enabledCategories(settings).map(c => c.id)).toEqual(['vahsi-hayvanlar']);
    const rng = seededRng(3);
    for (let i = 0; i < 60; i++) {
      const { round } = createRound(players(4), settings, [], rng);
      expect(round.categoryId).toBe('vahsi-hayvanlar');
      expect(round.categoryName).toBe('Vahşi hayvanlar');
      expect(categoryById('vahsi-hayvanlar')!.words).toContain(round.word);
    }
  });

  test('kelime her zaman bildirilen kategoriye aittir', () => {
    const rng = seededRng(21);
    for (let i = 0; i < 300; i++) {
      const { round } = createRound(players(5), DEFAULT_SETTINGS, [], rng);
      expect(categoryById(round.categoryId)!.words).toContain(round.word);
      expect(categoryById(round.categoryId)!.name).toBe(round.categoryName);
    }
  });

  test('kelimeler bitene kadar tekrar etmez, bitince yeniden başlar', () => {
    const category = categoryById('uzay')!;
    const rng = seededRng(9);
    let used: string[] = ['meyveler/Elma'];
    const picked: string[] = [];
    for (let i = 0; i < category.words.length; i++) {
      const r = pickWord([category], used, rng);
      picked.push(r.word);
      used = r.used;
    }
    expect(new Set(picked).size).toBe(category.words.length);
    const again = pickWord([category], used, rng);
    expect(category.words).toContain(again.word);
    // Başka kategorinin geçmişi korunur, bu kategorininki sıfırlanır.
    expect(again.used).toContain('meyveler/Elma');
    expect(again.used).toHaveLength(2);
  });

  test('2000 kelimenin tamamı tekrarsız çıkar', () => {
    const rng = seededRng(77);
    let used: string[] = [];
    const picked = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const r = pickWord(CATEGORIES, used, rng);
      picked.add(wordKey(r.category.id, r.word));
      used = r.used;
    }
    expect(picked.size).toBe(2000);
    expect(used).toHaveLength(2000);
  });

  test('girdi olarak verilen "çıkanlar" listesini değiştirmez', () => {
    const used: string[] = [];
    pickWord(CATEGORIES, used, seededRng(1));
    expect(used).toEqual([]);
  });

  test('hiç kategori yoksa hata verir', () => {
    expect(() => pickWord([], [])).toThrow();
    expect(() => createRound(players(4), { ...DEFAULT_SETTINGS, disabledCategoryIds: CATEGORIES.map(c => c.id) }, [])).toThrow();
  });

  test('artık var olmayan kelimeler geçmişten ayıklanır', () => {
    expect(pruneUsed(['meyveler/Elma', 'eski-kategori/Bir şey', 'meyveler/Olmayan', 'meyveler/Elma'])).toEqual([
      'meyveler/Elma',
    ]);
    expect(pruneUsed([])).toEqual([]);
  });
});

describe('tur oluşturma', () => {
  test('casuslar oyunculardan seçilir ve her oyuncu casus olabilir', () => {
    const rng = seededRng(42);
    const ps = players(5);
    const spyHits = new Map<string, number>();
    const firstHits = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const { round } = createRound(ps, DEFAULT_SETTINGS, [], rng);
      expect(round.spyIds).toHaveLength(1);
      expect(ps.some(p => p.id === round.firstPlayerId)).toBe(true);
      firstHits.add(round.firstPlayerId);
      spyHits.set(round.spyIds[0], (spyHits.get(round.spyIds[0]) ?? 0) + 1);
    }
    expect(spyHits.size).toBe(5);
    expect(firstHits.size).toBe(5);
    for (const hits of spyHits.values()) {
      // Adil dağılım: beklenen 100; kabaca 60–140 arası olmalı.
      expect(hits).toBeGreaterThan(60);
      expect(hits).toBeLessThan(140);
    }
  });

  test('birden çok casus birbirinden farklıdır ve hepsi oyuncudur', () => {
    const ps = players(8);
    const rng = seededRng(1);
    for (let i = 0; i < 100; i++) {
      const { round } = createRound(ps, { ...DEFAULT_SETTINGS, spyCount: 3 }, [], rng);
      expect(new Set(round.spyIds).size).toBe(3);
      expect(round.spyIds.every(id => ps.some(p => p.id === id))).toBe(true);
    }
  });

  test('her oyuncu sayısında geçerli bir tur kurulur', () => {
    const rng = seededRng(13);
    for (let n = MIN_PLAYERS; n <= MAX_PLAYERS; n++) {
      for (const randomSpies of [false, true]) {
        const { round, used } = createRound(players(n), { ...DEFAULT_SETTINGS, randomSpies, spyCount: 99 }, [], rng);
        expect(round.spyIds.length).toBeGreaterThanOrEqual(1);
        expect(round.spyIds.length).toBeLessThanOrEqual(n - 1);
        expect(used).toEqual([wordKey(round.categoryId, round.word)]);
      }
    }
  });
});

describe('puanlama', () => {
  const round: Round = {
    categoryId: 'sporlar',
    categoryName: 'Spor dalları & terimler',
    word: 'Maraton',
    spyIds: ['p1', 'p3'],
    firstPlayerId: 'p0',
  };

  test('casus kazanırsa her casus 1 puan alır', () => {
    const after = applyResult(players(4), round, true);
    expect(after.map(p => p.score)).toEqual([0, 1, 0, 1]);
  });

  test('oyuncular kazanırsa puan değişmez', () => {
    const before = players(4);
    expect(applyResult(before, round, false)).toBe(before);
  });

  test('puanlar birikir, girdi değişmez', () => {
    const before = players(4);
    const once = applyResult(before, round, true);
    const twice = applyResult(once, round, true);
    expect(before.map(p => p.score)).toEqual([0, 0, 0, 0]);
    expect(twice.map(p => p.score)).toEqual([0, 2, 0, 2]);
  });

  test('sıralama puana göredir, eşit puanlar aynı sırayı paylaşır', () => {
    const ps = players(4);
    ps[2].score = 3;
    ps[0].score = 1;
    ps[3].score = 1;
    const r = ranking(ps);
    expect(r.map(e => e.player.id)).toEqual(['p2', 'p0', 'p3', 'p1']);
    expect(r.map(e => e.rank)).toEqual([1, 2, 2, 4]);
    expect(r.map(e => e.index)).toEqual([2, 0, 3, 1]);
  });

  test('herkes sıfırsa oyuncu sırası korunur ve herkes 1. olur', () => {
    const r = ranking(players(3));
    expect(r.map(e => e.player.id)).toEqual(['p0', 'p1', 'p2']);
    expect(r.map(e => e.rank)).toEqual([1, 1, 1]);
  });
});

describe('kayıttan yükleme', () => {
  test('boş ya da bozuk ayarlar varsayılana döner', () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings({})).toEqual(DEFAULT_SETTINGS);
    expect(
      sanitizeSettings({
        spyCount: -2,
        roundMinutes: 999,
        disabledCategoryIds: ['yok', 'sporlar'],
        randomSpies: 'evet' as unknown as boolean,
      }),
    ).toEqual({ ...DEFAULT_SETTINGS, disabledCategoryIds: ['sporlar'] });
    expect(sanitizeSettings({ disabledCategoryIds: 'x' as unknown as string[] }).disabledCategoryIds).toEqual([]);
    expect(sanitizeSettings({ spyCount: 1.5 }).spyCount).toBe(1);
  });

  test('geçerli ayarlar aynen korunur', () => {
    const custom: Settings = {
      spyCount: 3,
      randomSpies: true,
      spySeesCategory: false,
      roundMinutes: 0,
      disabledCategoryIds: ['uzay', 'markalar'],
    };
    expect(sanitizeSettings(custom)).toEqual(custom);
    expect(sanitizeSettings({ roundMinutes: MAX_ROUND_MINUTES }).roundMinutes).toBe(MAX_ROUND_MINUTES);
  });

  test('bozuk oyuncu listesi onarılır', () => {
    expect(sanitizePlayers('x')).toHaveLength(5);
    expect(sanitizePlayers(null)).toHaveLength(5);
    const fixed = sanitizePlayers([{ id: 'a', name: 'Ali', score: 2 }, null, { name: 'kimliksiz' }, { id: 'b', name: 5, score: -3 }]);
    expect(fixed).toHaveLength(MIN_PLAYERS);
    expect(fixed[0]).toEqual({ id: 'a', name: 'Ali', score: 2 });
    expect(fixed[1]).toEqual({ id: 'b', name: '', score: 0 });
    expect(sanitizePlayers(Array.from({ length: 50 }, (_, i) => ({ id: `p${i}`, name: '', score: 0 })))).toHaveLength(
      MAX_PLAYERS,
    );
  });

  test('aynı kimlikli oyuncular teke indirilir', () => {
    const fixed = sanitizePlayers([
      { id: 'a', name: 'Ali', score: 1 },
      { id: 'a', name: 'Kopya', score: 5 },
      { id: 'b', name: 'Veli', score: 0 },
      { id: 'c', name: 'Can', score: 0 },
    ]);
    expect(fixed.map(p => p.id)).toEqual(['a', 'b', 'c']);
    expect(fixed[0].name).toBe('Ali');
  });
});
