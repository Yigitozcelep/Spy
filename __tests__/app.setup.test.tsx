import { CATEGORIES, GROUPS } from '../src/data/words';
import { MAX_PLAYERS, MAX_ROUND_MINUTES, MIN_PLAYERS } from '../src/game';
import { categoryWords, launch, reveal, selectOnlyCategory, store } from '../testing/play';

beforeEach(() => store.clear());

describe('kurulum ekranı', () => {
  test('ilk açılışta 5 oyuncu, 1 casus, 8 dakika ve tüm kategoriler seçili', () => {
    const app = launch();
    expect(app.has('SPY')).toBe(true);
    expect(app.has('5')).toBe(true);
    for (let i = 1; i <= 5; i++) {
      expect(app.inputValue(`${i}. oyuncunun adı`)).toBe('');
    }
    expect(app.has('En fazla 4')).toBe(true);
    expect(app.has('8 dk')).toBe(true);
    expect(app.switchValue('Rastgele casus sayısı')).toBe(false);
    expect(app.switchValue('Casus kategoriyi görsün')).toBe(true);
    expect(app.has(`${CATEGORIES.length} kategori, 2000 kelime oyunda.`)).toBe(true);
    expect(app.isDisabled('OYUNU BAŞLAT')).toBe(false);
  });

  test('her grup ve her kategori ekranda görünür', () => {
    const app = launch();
    for (const group of GROUPS) {
      expect(app.hasButton(`${group.name} grubu`)).toBe(true);
    }
    for (const category of CATEGORIES) {
      expect(app.hasButton(category.name)).toBe(true);
    }
  });
});

describe('oyuncular', () => {
  test('oyuncu sayısı 3 ile 20 arasında kalır', () => {
    const app = launch();
    app.press('Oyuncu sayısı azalt');
    app.press('Oyuncu sayısı azalt');
    expect(app.isDisabled('Oyuncu sayısı azalt')).toBe(true);
    expect(app.tryPress('Oyuncu sayısı azalt')).toBe(false);
    expect(app.hasButton(`${MIN_PLAYERS}. oyuncuyu çıkar`)).toBe(true);
    expect(app.hasButton(`${MIN_PLAYERS + 1}. oyuncuyu çıkar`)).toBe(false);
    // En az sayıdayken tek tek çıkarma da kapalıdır.
    expect(app.isDisabled('1. oyuncuyu çıkar')).toBe(true);

    for (let i = MIN_PLAYERS; i < MAX_PLAYERS; i++) {
      app.press('Oyuncu sayısı artır');
    }
    expect(app.isDisabled('Oyuncu sayısı artır')).toBe(true);
    expect(app.hasButton(`${MAX_PLAYERS}. oyuncuyu çıkar`)).toBe(true);
    expect(app.has(`En fazla ${MAX_PLAYERS - 1}`)).toBe(true);
  });

  test('isim yazılır, aradaki oyuncu çıkarılınca diğerleri kayar', () => {
    const app = launch();
    app.type('1. oyuncunun adı', 'Ayşe');
    app.type('2. oyuncunun adı', 'Mehmet');
    app.type('3. oyuncunun adı', 'Zeynep');
    app.press('2. oyuncuyu çıkar');
    expect(app.inputValue('1. oyuncunun adı')).toBe('Ayşe');
    expect(app.inputValue('2. oyuncunun adı')).toBe('Zeynep');
    expect(app.has('4')).toBe(true);
    expect(app.hasButton('5. oyuncuyu çıkar')).toBe(false);
  });

  test('isimler rol ekranında kullanılır; boş bırakılanlar "Oyuncu N" olur', () => {
    const app = launch();
    app.type('1. oyuncunun adı', '  Ayşe ');
    app.type('3. oyuncunun adı', '   ');
    app.press('OYUNU BAŞLAT');
    for (const name of ['Ayşe', 'Oyuncu 2', 'Oyuncu 3', 'Oyuncu 4', 'Oyuncu 5']) {
      expect(app.hasButton(name)).toBe(true);
    }
  });

  test('aynı isimli iki oyuncu ayrı ayrı rol alır', () => {
    const app = launch();
    app.press('Oyuncu sayısı azalt');
    app.press('Oyuncu sayısı azalt');
    app.type('1. oyuncunun adı', 'Ali');
    app.type('2. oyuncunun adı', 'Ali');
    app.press('OYUNU BAŞLAT');
    reveal(app, 'Ali');
    // İlk "Ali" kapandı; aynı isimli ikinci oyuncu hâlâ açılabilir.
    expect(app.has('1 / 3 kişi baktı')).toBe(true);
    const tiles = app.root.findAll(n => n.props.accessibilityLabel === 'Ali' && typeof n.props.onPress === 'function');
    expect(tiles.some(t => t.props.disabled === true)).toBe(true);
    expect(tiles.some(t => t.props.disabled !== true)).toBe(true);
  });
});

describe('casus sayısı ayarı', () => {
  test('1 ile oyuncu sayısı − 1 arasında kalır', () => {
    const app = launch();
    expect(app.isDisabled('Casus sayısı azalt')).toBe(true);
    for (let i = 0; i < 3; i++) {
      app.press('Casus sayısı artır');
    }
    expect(app.isDisabled('Casus sayısı artır')).toBe(true);
    expect(app.has('4')).toBe(true);
  });

  test('oyuncu azalınca casus sayısı da sınırlanır', () => {
    const app = launch();
    for (let i = 0; i < 3; i++) {
      app.press('Casus sayısı artır');
    }
    app.press('Oyuncu sayısı azalt');
    app.press('Oyuncu sayısı azalt');
    expect(app.has('En fazla 2')).toBe(true);
    expect(app.isDisabled('Casus sayısı artır')).toBe(true);
    // 3 kişilik oyunda en fazla 2 casus çıkar.
    app.press('OYUNU BAŞLAT');
    const spies = ['Oyuncu 1', 'Oyuncu 2', 'Oyuncu 3'].filter(name => reveal(app, name).spy);
    expect(spies).toHaveLength(2);
  });

  test('rastgele açılınca sayı gizlenir ve seçilemez', () => {
    const app = launch();
    app.toggle('Rastgele casus sayısı', true);
    expect(app.has('?')).toBe(true);
    expect(app.isDisabled('Casus sayısı azalt')).toBe(true);
    expect(app.isDisabled('Casus sayısı artır')).toBe(true);
    expect(app.has('Her tur 1–2 casus; kaç tane olduğunu kimse bilmez')).toBe(true);
    app.press('Oyuncu sayısı azalt');
    app.press('Oyuncu sayısı azalt');
    expect(app.has('Bu oyuncu sayısında 1 casus olur')).toBe(true);
    app.toggle('Rastgele casus sayısı', false);
    expect(app.has('En fazla 2')).toBe(true);
  });
});

describe('diğer ayarlar', () => {
  test('tur süresi 0 (süresiz) ile 30 dakika arasında kalır', () => {
    const app = launch();
    for (let i = 0; i < 8; i++) {
      app.press('Tur süresi azalt');
    }
    expect(app.has('Süresiz')).toBe(true);
    expect(app.has('Geri sayım yok')).toBe(true);
    expect(app.isDisabled('Tur süresi azalt')).toBe(true);
    for (let i = 0; i < MAX_ROUND_MINUTES; i++) {
      app.press('Tur süresi artır');
    }
    expect(app.has(`${MAX_ROUND_MINUTES} dk`)).toBe(true);
    expect(app.isDisabled('Tur süresi artır')).toBe(true);
  });

  test('"casus kategoriyi görsün" açıklaması ayara göre değişir', () => {
    const app = launch();
    expect(app.has('Casus kelimeyi görmez, yalnızca kategoriyi görür')).toBe(true);
    app.toggle('Casus kategoriyi görsün', false);
    expect(app.has('Casus hiçbir ipucu görmez')).toBe(true);
  });
});

describe('kategori seçimi', () => {
  test('tek kategori kapatılınca sayaçlar güncellenir', () => {
    const app = launch();
    app.press('Ülkeler');
    const words = 2000 - categoryWords('Ülkeler').length;
    expect(app.has(`${CATEGORIES.length - 1} kategori, ${words} kelime oyunda.`)).toBe(true);
    expect(app.has('5/6')).toBe(true);
    app.press('Ülkeler');
    expect(app.has(`${CATEGORIES.length} kategori, 2000 kelime oyunda.`)).toBe(true);
  });

  test('grup başlığı tüm grubu kapatır; kısmen açıkken hepsini açar', () => {
    const app = launch();
    const group = GROUPS.find(g => g.id === 'canlilar')!;
    const inGroup = CATEGORIES.filter(c => c.groupId === group.id);
    const groupWords = inGroup.reduce((sum, c) => sum + c.words.length, 0);

    app.press(`${group.name} grubu`);
    expect(app.has(`${CATEGORIES.length - inGroup.length} kategori, ${2000 - groupWords} kelime oyunda.`)).toBe(true);
    expect(app.has(`0/${inGroup.length}`)).toBe(true);

    app.press(inGroup[0].name); // yalnızca biri açık
    expect(app.has(`1/${inGroup.length}`)).toBe(true);
    app.press(`${group.name} grubu`); // kısmen açık -> hepsi açılır
    expect(app.has(`${CATEGORIES.length} kategori, 2000 kelime oyunda.`)).toBe(true);
  });

  test('hiç kategori yokken oyun başlatılamaz', () => {
    const app = launch();
    app.press('Tüm kategorileri kaldır');
    expect(app.has('Başlamak için en az bir kategori seç.')).toBe(true);
    expect(app.isDisabled('OYUNU BAŞLAT')).toBe(true);
    expect(app.tryPress('OYUNU BAŞLAT')).toBe(false);
    expect(app.has('SPY')).toBe(true);
    // Puan tablosundan da yeni tur başlatılamaz.
    app.press('Puanlar');
    expect(app.isDisabled('Yeni tur')).toBe(true);
    app.press('Oyuncular ve ayarlar');
    app.press('Tüm kategorileri seç');
    expect(app.isDisabled('OYUNU BAŞLAT')).toBe(false);
    expect(app.has(`${CATEGORIES.length} kategori, 2000 kelime oyunda.`)).toBe(true);
  });

  test('yalnızca seçili kategoriden kelime gelir', () => {
    for (const categoryName of ['Vahşi hayvanlar', 'Sporcular', 'Ev eşyaları']) {
      store.clear();
      const app = launch();
      selectOnlyCategory(app, categoryName);
      expect(app.has(`1 kategori, ${categoryWords(categoryName).length} kelime oyunda.`)).toBe(true);
      app.press('OYUNU BAŞLAT');
      const roles = ['Oyuncu 1', 'Oyuncu 2', 'Oyuncu 3', 'Oyuncu 4', 'Oyuncu 5'].map(name => reveal(app, name));
      const civilian = roles.find(r => !r.spy)!;
      expect(civilian.category).toBe(categoryName);
      expect(categoryWords(categoryName)).toContain(civilian.word);
      app.unmount();
    }
  });
});
