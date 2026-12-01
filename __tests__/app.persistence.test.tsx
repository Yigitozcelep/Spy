import { CATEGORIES } from '../src/data/words';
import {
  categoryWords,
  defaultNames,
  endRound,
  launch,
  playToRound,
  readScores,
  selectOnlyCategory,
  store,
} from '../testing/play';

const five = defaultNames(5);

beforeEach(() => store.clear());

/** Uygulamayı kapatıp yeniden açar (depo aynı kalır). */
function restart(app: ReturnType<typeof launch>) {
  app.unmount();
  return launch();
}

describe('uygulama kapanıp açılınca', () => {
  test('isimler ve oyuncu sayısı korunur', () => {
    let app = launch();
    app.press('Oyuncu sayısı artır');
    app.type('1. oyuncunun adı', 'Ayşe');
    app.type('6. oyuncunun adı', 'Çağrı');
    app = restart(app);
    expect(app.inputValue('1. oyuncunun adı')).toBe('Ayşe');
    expect(app.inputValue('2. oyuncunun adı')).toBe('');
    expect(app.inputValue('6. oyuncunun adı')).toBe('Çağrı');
    expect(app.hasButton('7. oyuncuyu çıkar')).toBe(false);
  });

  test('tüm ayarlar korunur', () => {
    let app = launch();
    app.press('Casus sayısı artır');
    app.toggle('Rastgele casus sayısı', true);
    app.toggle('Casus kategoriyi görsün', false);
    app.press('Tur süresi artır');
    app.press('Ülkeler');
    app.press('Spor grubu');
    app = restart(app);
    expect(app.switchValue('Rastgele casus sayısı')).toBe(true);
    expect(app.switchValue('Casus kategoriyi görsün')).toBe(false);
    expect(app.has('9 dk')).toBe(true);
    expect(app.has(`${CATEGORIES.length - 4} kategori, ${2000 - categoryWords('Ülkeler').length - 120} kelime oyunda.`)).toBe(
      true,
    );
    app.toggle('Rastgele casus sayısı', false);
    expect(app.has('2')).toBe(true);
  });

  test('puanlar korunur', () => {
    let app = launch();
    const roles = playToRound(app, five);
    endRound(app, 'spy');
    const before = readScores(app, five);
    app = restart(app);
    // Yarım kalan ekran yok: kurulumdan açılır.
    expect(app.has('SPY')).toBe(true);
    app.press('Puanlar');
    expect(readScores(app, five)).toEqual(before);
    expect(five.filter(name => before[name] === 1)).toEqual(five.filter(name => roles[name].spy));
    // Önceki turun "+1" vurgusu yeni açılışta gösterilmez.
    expect(app.count('+1')).toBe(0);
    expect(app.has('Casus olarak kazanılan turlar puan getirir.')).toBe(true);
  });

  test('çıkan kelimeler hatırlanır: yeniden açılışta da tekrar gelmez', () => {
    const total = categoryWords('Uzay & gökyüzü').length;
    const seen: string[] = [];
    let app = launch();
    selectOnlyCategory(app, 'Uzay & gökyüzü');
    for (let round = 0; round < total; round++) {
      const roles = playToRound(app, five);
      seen.push(Object.values(roles).find(r => !r.spy)!.word!);
      endRound(app, 'players');
      app = restart(app); // her turdan sonra uygulamayı kapat
    }
    expect(new Set(seen).size).toBe(total);
  });

  test('yarıda kalan tur geri gelmez ama puanları da bozmaz', () => {
    let app = launch();
    playToRound(app, five);
    app = restart(app);
    expect(app.has('SPY')).toBe(true);
    expect(app.has('TUR SÜRÜYOR')).toBe(false);
    app.press('Puanlar');
    expect(Object.values(readScores(app, five))).toEqual([0, 0, 0, 0, 0]);
  });
});

describe('bozuk ya da eski kayıtlar', () => {
  test('depodaki veriler bozuksa varsayılanlarla açılır', () => {
    store.set('players', '{bozuk json');
    store.set('settings', '"metin"');
    store.set('usedWords', '{"a":1}');
    const app = launch();
    expect(app.has(`${CATEGORIES.length} kategori, 2000 kelime oyunda.`)).toBe(true);
    expect(app.has('8 dk')).toBe(true);
    expect(app.hasButton('5. oyuncuyu çıkar')).toBe(true);
    expect(app.hasButton('6. oyuncuyu çıkar')).toBe(false);
    playToRound(app, five);
    endRound(app, 'spy');
    expect(Object.values(readScores(app, five)).reduce((a, b) => a + b, 0)).toBe(1);
  });

  test('eksik alanlı ve geçersiz değerli kayıtlar onarılır', () => {
    store.set(
      'players',
      JSON.stringify([{ id: 'a', name: 'Ali', score: 3 }, { id: 'b' }, { name: 'kimliksiz' }, { id: 'c', name: 7, score: 'çok' }]),
    );
    store.set('settings', JSON.stringify({ spyCount: 50, roundMinutes: -4, disabledCategoryIds: ['eski-kategori', 'uzay'] }));
    const app = launch();
    expect(app.inputValue('1. oyuncunun adı')).toBe('Ali');
    expect(app.inputValue('2. oyuncunun adı')).toBe('');
    expect(app.hasButton('3. oyuncuyu çıkar')).toBe(true);
    expect(app.hasButton('4. oyuncuyu çıkar')).toBe(false);
    expect(app.has('8 dk')).toBe(true);
    // 50 casus istenmiş olsa da 3 kişilik oyunda en fazla 2 gösterilir.
    expect(app.has('En fazla 2')).toBe(true);
    expect(app.has(`${CATEGORIES.length - 1} kategori, ${2000 - categoryWords('Uzay & gökyüzü').length} kelime oyunda.`)).toBe(
      true,
    );
    app.press('Puanlar');
    expect(readScores(app, ['Ali', 'Oyuncu 2', 'Oyuncu 3'])).toEqual({ Ali: 3, 'Oyuncu 2': 0, 'Oyuncu 3': 0 });
  });

  test('eski sürümden kalan, artık olmayan kelimeler geçmişten temizlenir', () => {
    store.set('usedWords', JSON.stringify(['is-sanayi/Tersane', 'uzay/Mars', 42, 'uzay/Mars']));
    const app = launch();
    expect(JSON.parse(store.get('usedWords')!)).toEqual(['uzay/Mars']);
    selectOnlyCategory(app, 'Uzay & gökyüzü');
    const seen: string[] = [];
    let start = 'OYUNU BAŞLAT';
    for (let i = 0; i < categoryWords('Uzay & gökyüzü').length - 1; i++) {
      const roles = playToRound(app, five, start);
      seen.push(Object.values(roles).find(r => !r.spy)!.word!);
      endRound(app, 'players');
      start = 'Yeni tur';
    }
    // "Mars" daha önce çıkmış sayıldığı için kalan 19 kelime arasında yoktur.
    expect(seen).not.toContain('Mars');
    expect(new Set(seen).size).toBe(seen.length);
  });

  test('her değişiklik anında depoya yazılır', () => {
    const app = launch();
    app.type('1. oyuncunun adı', 'Deniz');
    expect(JSON.parse(store.get('players')!)[0].name).toBe('Deniz');
    app.toggle('Rastgele casus sayısı', true);
    expect(JSON.parse(store.get('settings')!).randomSpies).toBe(true);
    app.press('OYUNU BAŞLAT');
    expect(JSON.parse(store.get('usedWords')!)).toHaveLength(1);
  });
});
