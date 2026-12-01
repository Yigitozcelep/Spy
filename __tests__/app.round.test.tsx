import { Vibration } from 'react-native';
import { CATEGORIES } from '../src/data/words';
import { advance, backButton } from '../testing/harness';
import {
  categoryWords,
  defaultNames,
  endRound,
  launch,
  playToRound,
  readScores,
  reveal,
  revealAll,
  selectOnlyCategory,
  store,
} from '../testing/play';

const five = defaultNames(5);

beforeEach(() => {
  store.clear();
  backButton.install();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('rol gösterme', () => {
  test('herkes bakmadan tur başlatılamaz', () => {
    const app = launch();
    app.press('OYUNU BAŞLAT');
    expect(app.has('Rolüne bak')).toBe(true);
    expect(app.has('0 / 5 kişi baktı')).toBe(true);
    expect(app.isDisabled('Turu başlat')).toBe(true);
    for (const [i, name] of five.entries()) {
      expect(app.isDisabled('Turu başlat')).toBe(true);
      reveal(app, name);
      expect(app.has(`${i + 1} / 5 kişi baktı`)).toBe(true);
    }
    expect(app.has('Herkes rolünü gördü')).toBe(true);
    expect(app.isDisabled('Turu başlat')).toBe(false);
  });

  test('her isim yalnızca bir kez açılır', () => {
    const app = launch();
    app.press('OYUNU BAŞLAT');
    reveal(app, 'Oyuncu 2');
    expect(app.isDisabled('Oyuncu 2')).toBe(true);
    expect(app.tryPress('Oyuncu 2')).toBe(false);
    expect(app.has('TELEFON ŞU AN KİMDE?')).toBe(false);
    expect(app.count('✓ Baktı')).toBe(1);
    expect(app.count('Dokun')).toBe(4);
    // Diğerleri hâlâ açık.
    for (const name of ['Oyuncu 1', 'Oyuncu 3', 'Oyuncu 4', 'Oyuncu 5']) {
      expect(app.isDisabled(name)).toBe(false);
    }
  });

  test('onay ekranında vazgeçen kişinin hakkı yanmaz ve rol görünmez', () => {
    const app = launch();
    app.press('OYUNU BAŞLAT');
    app.press('Oyuncu 3');
    expect(app.has('TELEFON ŞU AN KİMDE?')).toBe(true);
    expect(app.has('Oyuncu 3')).toBe(true);
    expect(app.has('GİZLİ KELİME')).toBe(false);
    expect(app.has('CASUSSUN')).toBe(false);
    app.press('Geri dön, bu ben değilim');
    expect(app.has('0 / 5 kişi baktı')).toBe(true);
    expect(app.isDisabled('Oyuncu 3')).toBe(false);
  });

  test('rol ekrana geldiği anda hak kullanılmış sayılır', () => {
    const app = launch();
    app.press('OYUNU BAŞLAT');
    app.press('Oyuncu 1');
    app.press('Rolümü göster');
    backButton.press(); // "Gördüm" demeden geri tuşuyla çıkmak
    expect(app.has('1 / 5 kişi baktı')).toBe(true);
    expect(app.isDisabled('Oyuncu 1')).toBe(true);
  });

  test('tek casus: oyuncular aynı kelimeyi görür, casus yalnızca kategoriyi görür', () => {
    for (let round = 0; round < 25; round++) {
      store.clear();
      const app = launch();
      app.press('OYUNU BAŞLAT');
      const roles = Object.values(revealAll(app, five));
      const spies = roles.filter(r => r.spy);
      const civilians = roles.filter(r => !r.spy);
      expect(spies).toHaveLength(1);
      const word = civilians[0].word!;
      const category = civilians[0].category;
      expect(civilians.every(r => r.word === word && r.category === category)).toBe(true);
      // Kelime gerçekten o kategoride.
      expect(categoryWords(category)).toContain(word);
      // Casusun ekranında kelime yok; kategori (emojisiyle) var.
      expect(spies[0].texts).not.toContain(word);
      expect(spies[0].texts.join(' ')).not.toContain(word);
      expect(spies[0].category.endsWith(category)).toBe(true);
      app.unmount();
    }
  });

  test('sabit 3 casus: tam 3 kişi casus olur', () => {
    const app = launch();
    app.press('Oyuncu sayısı artır');
    app.press('Casus sayısı artır');
    app.press('Casus sayısı artır');
    app.press('OYUNU BAŞLAT');
    const roles = Object.values(revealAll(app, defaultNames(6)));
    expect(roles.filter(r => r.spy)).toHaveLength(3);
    expect(new Set(roles.filter(r => !r.spy).map(r => r.word)).size).toBe(1);
  });

  test('kategori gizliyken casus hiçbir ipucu görmez', () => {
    const app = launch();
    app.toggle('Casus kategoriyi görsün', false);
    selectOnlyCategory(app, 'Meyveler & kuruyemişler');
    app.press('OYUNU BAŞLAT');
    const roles = revealAll(app, five);
    const spy = Object.values(roles).find(r => r.spy)!;
    expect(spy.category).toBe('Gizli');
    expect(spy.texts.join(' ')).not.toContain('Meyveler');
    // Diğer oyuncular kategoriyi görmeye devam eder.
    expect(Object.values(roles).find(r => !r.spy)!.category).toBe('Meyveler & kuruyemişler');
    // Tur ekranı da kategoriyi ve kelime listesini ele vermez.
    app.press('Turu başlat');
    expect(app.texts().join(' ')).not.toContain('Meyveler');
    expect(app.hasButton('Bu kategorideki kelimeleri göster')).toBe(false);
  });

  test('rastgele casus: sayı her tur 1 ile oyuncu sayısının yarısı arasındadır', () => {
    const app = launch();
    for (let i = 0; i < 3; i++) {
      app.press('Oyuncu sayısı artır');
    }
    app.toggle('Rastgele casus sayısı', true);
    const names = defaultNames(8);
    const seen = new Set<number>();
    let start = 'OYUNU BAŞLAT';
    for (let round = 0; round < 40; round++) {
      const roles = playToRound(app, names, start);
      const spyCount = Object.values(roles).filter(r => r.spy).length;
      expect(spyCount).toBeGreaterThanOrEqual(1);
      expect(spyCount).toBeLessThanOrEqual(4);
      seen.add(spyCount);
      // Tur ekranı casus sayısını ele vermez.
      expect(app.has('8 kişi · ? casus')).toBe(true);
      endRound(app, 'players');
      start = 'Yeni tur';
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe('tur ekranı', () => {
  test('oyuncu ve casus sayısı, ilk soran ve kategori gösterilir', () => {
    const app = launch();
    selectOnlyCategory(app, 'Taşıtlar');
    playToRound(app, five);
    expect(app.has('TUR SÜRÜYOR')).toBe(true);
    expect(app.has('5 kişi · 1 casus')).toBe(true);
    // Etiketten sonra avatar harfi, ardından isim gelir.
    const texts = app.texts();
    expect(five).toContain(texts[texts.indexOf('İlk soruyu soran') + 2]);
    expect(app.textAfter('Kategori')).toContain('Taşıtlar');
  });

  test('kelime listesi açılıp kapanır ve gizli kelimeyi de içerir', () => {
    const app = launch();
    selectOnlyCategory(app, 'Uzay & gökyüzü');
    const roles = playToRound(app, five);
    const word = Object.values(roles).find(r => !r.spy)!.word!;
    expect(app.has(word)).toBe(false);
    app.press('Bu kategorideki kelimeleri göster');
    for (const w of categoryWords('Uzay & gökyüzü')) {
      expect(app.has(w)).toBe(true);
    }
    expect(app.has(word)).toBe(true);
    app.press('Kelime listesini gizle');
    expect(app.has(word)).toBe(false);
  });

  test('geri sayım çalışır, duraklatılır, devam eder ve bitince titreşim verir', () => {
    const app = launch();
    for (let i = 0; i < 7; i++) {
      app.press('Tur süresi azalt'); // 1 dakika
    }
    playToRound(app, five);
    expect(app.has('01:00')).toBe(true);
    expect(app.has('Kalan süre')).toBe(true);

    advance(10_000);
    expect(app.has('00:50')).toBe(true);

    app.press('Duraklat');
    expect(app.has('Duraklatıldı')).toBe(true);
    advance(60_000);
    expect(app.has('00:50')).toBe(true);
    expect(Vibration.vibrate).not.toHaveBeenCalled();

    app.press('Devam et');
    advance(20_000);
    expect(app.has('00:30')).toBe(true);

    advance(29_000);
    expect(app.has('00:01')).toBe(true);
    expect(app.has('Süre doldu! Oylama zamanı.')).toBe(false);

    advance(1_500);
    expect(app.has('00:00')).toBe(true);
    expect(app.has('Süre doldu! Oylama zamanı.')).toBe(true);
    expect(app.hasButton('Duraklat')).toBe(false);
    expect(Vibration.vibrate).toHaveBeenCalledTimes(1);

    // Süre bittikten sonra sayaç eksiye düşmez, tekrar titremez, tur yine bitirilebilir.
    advance(120_000);
    expect(app.has('00:00')).toBe(true);
    expect(Vibration.vibrate).toHaveBeenCalledTimes(1);
    endRound(app, 'spy');
    expect(app.has('Puan tablosu')).toBe(true);
  });

  test('uygulama arka planda kalıp zaman atlasa da süre doğru hesaplanır', () => {
    const app = launch();
    playToRound(app, five);
    expect(app.has('08:00')).toBe(true);
    // Zamanlayıcılar çalışmadan saat 3 dakika ilerler (telefon uykuda), sonra tek bir tik gelir.
    jest.setSystemTime(Date.now() + 180_000);
    advance(250);
    expect(app.has('05:00')).toBe(true);
  });

  test('süresiz turda sayaç yoktur', () => {
    const app = launch();
    for (let i = 0; i < 8; i++) {
      app.press('Tur süresi azalt');
    }
    playToRound(app, five);
    expect(app.has('Süresiz tur')).toBe(true);
    expect(app.hasButton('Duraklat')).toBe(false);
    advance(3_600_000);
    expect(app.has('Süre doldu! Oylama zamanı.')).toBe(false);
    expect(Vibration.vibrate).not.toHaveBeenCalled();
  });

  test('"casusu açıkla" onay ister; vazgeçince tur sürer', () => {
    const app = launch();
    playToRound(app, five);
    app.press('Turu bitir ve casusu açıkla');
    expect(app.has('Casus açıklansın mı?')).toBe(true);
    app.press('Vazgeç');
    expect(app.has('Casus açıklansın mı?')).toBe(false);
    expect(app.has('TUR SÜRÜYOR')).toBe(true);
  });
});

describe('sonuç ve puan tablosu', () => {
  test('sonuç ekranı doğru kelimeyi ve casusu gösterir', () => {
    const app = launch();
    const roles = playToRound(app, five);
    const spy = five.find(name => roles[name].spy)!;
    const civilian = Object.values(roles).find(r => !r.spy)!;
    app.press('Turu bitir ve casusu açıkla');
    app.press('Açıkla');
    expect(app.has('TUR BİTTİ')).toBe(true);
    expect(app.textAfter('GİZLİ KELİME')).toBe(civilian.word);
    expect(app.has(civilian.category)).toBe(true);
    expect(app.has('CASUS')).toBe(true);
    expect(app.has(spy)).toBe(true);
    for (const other of five.filter(name => name !== spy)) {
      expect(app.has(other)).toBe(false);
    }
  });

  test('casus kazanırsa yalnızca casus 1 puan alır', () => {
    const app = launch();
    const roles = playToRound(app, five);
    endRound(app, 'spy');
    expect(app.has('Casus kazandı: +1 puan')).toBe(true);
    expect(app.count('+1')).toBe(1);
    const scores = readScores(app, five);
    for (const name of five) {
      expect(scores[name]).toBe(roles[name].spy ? 1 : 0);
    }
    expect(app.has('🥇')).toBe(true);
  });

  test('oyuncular kazanırsa kimse puan almaz', () => {
    const app = launch();
    playToRound(app, five);
    endRound(app, 'players');
    expect(app.has('Oyuncular kazandı: casus puan alamadı')).toBe(true);
    expect(app.count('+1')).toBe(0);
    expect(Object.values(readScores(app, five))).toEqual([0, 0, 0, 0, 0]);
    expect(app.has('🥇')).toBe(false);
    expect(app.isDisabled('Puanları sıfırla')).toBe(true);
  });

  test('birden çok casus kazanırsa her biri 1 puan alır', () => {
    const app = launch();
    app.press('Casus sayısı artır');
    const roles = playToRound(app, five);
    app.press('Turu bitir ve casusu açıkla');
    app.press('Açıkla');
    expect(app.has('CASUSLAR (2)')).toBe(true);
    app.press('Casuslar kazandı');
    expect(app.has('Casuslar kazandı: her biri +1 puan')).toBe(true);
    expect(app.count('+1')).toBe(2);
    const scores = readScores(app, five);
    expect(five.filter(name => scores[name] === 1).sort()).toEqual(five.filter(name => roles[name].spy).sort());
  });

  test('puanlar turlar boyunca birikir ve tablo puana göre sıralanır', () => {
    const app = launch();
    const expected: Record<string, number> = Object.fromEntries(five.map(name => [name, 0]));
    let start = 'OYUNU BAŞLAT';
    for (let round = 0; round < 30; round++) {
      const roles = playToRound(app, five, start);
      const spyWins = round % 3 !== 0;
      endRound(app, spyWins ? 'spy' : 'players');
      if (spyWins) {
        for (const name of five) {
          if (roles[name].spy) {
            expected[name] += 1;
          }
        }
      }
      expect(readScores(app, five)).toEqual(expected);
      start = 'Yeni tur';
    }
    expect(Object.values(expected).reduce((a, b) => a + b, 0)).toBe(20);
    // Tablodaki isim sırası puana göre azalan olmalı.
    const order = app.texts().filter(t => five.includes(t));
    const sorted = [...order].sort((a, b) => expected[b] - expected[a] || five.indexOf(a) - five.indexOf(b));
    expect(order).toEqual(sorted);
  });

  test('puanları sıfırlama onay ister', () => {
    const app = launch();
    playToRound(app, five);
    endRound(app, 'spy');
    app.press('Puanları sıfırla');
    expect(app.has('Puanlar sıfırlansın mı?')).toBe(true);
    app.press('Vazgeç');
    expect(Object.values(readScores(app, five)).reduce((a, b) => a + b, 0)).toBe(1);
    app.press('Puanları sıfırla');
    app.press('Sıfırla');
    expect(Object.values(readScores(app, five))).toEqual([0, 0, 0, 0, 0]);
    expect(app.count('+1')).toBe(0);
    expect(app.has('Puanlar sıfırlansın mı?')).toBe(false);
  });

  test('"yeni tur" herkesin yeniden bakabildiği taze bir tur açar', () => {
    const app = launch();
    playToRound(app, five);
    endRound(app, 'players');
    app.press('Yeni tur');
    expect(app.has('0 / 5 kişi baktı')).toBe(true);
    for (const name of five) {
      expect(app.isDisabled(name)).toBe(false);
    }
  });

  test('oyuncu çıkarılınca puanı da gider, diğerlerininki kalır', () => {
    const app = launch();
    const roles = playToRound(app, five);
    endRound(app, 'spy');
    const spy = five.find(name => roles[name].spy)!;
    const spyIndex = five.indexOf(spy);
    app.press('Oyuncular ve ayarlar');
    // Casus olmayan birini çıkar.
    const removeIndex = spyIndex === 0 ? 1 : 0;
    app.press(`${removeIndex + 1}. oyuncuyu çıkar`);
    app.press('Puanlar');
    const names = defaultNames(4);
    const scores = readScores(app, names);
    expect(Object.values(scores).reduce((a, b) => a + b, 0)).toBe(1);
  });
});

describe('kelime tekrarı', () => {
  test('kategorideki kelimeler bitmeden aynı kelime iki kez gelmez', () => {
    const app = launch();
    selectOnlyCategory(app, 'Uzay & gökyüzü');
    const total = categoryWords('Uzay & gökyüzü').length;
    const seen: string[] = [];
    let start = 'OYUNU BAŞLAT';
    for (let round = 0; round < total; round++) {
      const roles = playToRound(app, five, start);
      seen.push(Object.values(roles).find(r => !r.spy)!.word!);
      endRound(app, 'players');
      start = 'Yeni tur';
    }
    expect(new Set(seen).size).toBe(total);
    expect([...seen].sort()).toEqual([...categoryWords('Uzay & gökyüzü')].sort());
    // Hepsi bitince oyun kilitlenmez; yeniden başlar.
    const roles = playToRound(app, five, 'Yeni tur');
    expect(categoryWords('Uzay & gökyüzü')).toContain(Object.values(roles).find(r => !r.spy)!.word);
  });
});

describe('turu iptal etme', () => {
  test('rol ekranından iptal: onay ister, puanlar değişmez', () => {
    const app = launch();
    app.press('OYUNU BAŞLAT');
    reveal(app, 'Oyuncu 1');
    app.press('Turu iptal et');
    expect(app.has('Tur iptal edilsin mi?')).toBe(true);
    app.press('Devam et');
    expect(app.has('1 / 5 kişi baktı')).toBe(true);
    app.press('Turu iptal et');
    app.press('İptal et');
    expect(app.has('SPY')).toBe(true);
    app.press('Puanlar');
    expect(Object.values(readScores(app, five))).toEqual([0, 0, 0, 0, 0]);
  });

  test('tur ekranından iptal: ayarlara döner, sonraki tur sıfırdan başlar', () => {
    const app = launch();
    playToRound(app, five);
    app.press('Turu iptal et');
    app.press('İptal et');
    expect(app.has('SPY')).toBe(true);
    app.press('OYUNU BAŞLAT');
    expect(app.has('0 / 5 kişi baktı')).toBe(true);
  });
});

describe('Android geri tuşu', () => {
  test('kurulum ekranında uygulama geri tuşunu sahiplenmez (çıkışa izin verir)', () => {
    launch();
    expect(backButton.press()).toBe(false);
  });

  test('rol ekranı: onay adımını kapatır, sonra iptal penceresini açıp kapatır', () => {
    const app = launch();
    app.press('OYUNU BAŞLAT');
    app.press('Oyuncu 4');
    expect(backButton.press()).toBe(true);
    expect(app.has('Rolüne bak')).toBe(true);
    expect(app.isDisabled('Oyuncu 4')).toBe(false);

    expect(backButton.press()).toBe(true);
    expect(app.has('Tur iptal edilsin mi?')).toBe(true);
    expect(backButton.press()).toBe(true);
    expect(app.has('Tur iptal edilsin mi?')).toBe(false);
    expect(app.has('Rolüne bak')).toBe(true);
  });

  test('tur ekranı: iptal penceresini açar, tekrar basınca kapatır', () => {
    const app = launch();
    playToRound(app, five);
    expect(backButton.press()).toBe(true);
    expect(app.has('Tur iptal edilsin mi?')).toBe(true);
    expect(backButton.press()).toBe(true);
    expect(app.has('Tur iptal edilsin mi?')).toBe(false);
    expect(app.has('TUR SÜRÜYOR')).toBe(true);
  });

  test('sonuç ekranından geri çıkılamaz; kazanan seçilmek zorunda', () => {
    const app = launch();
    playToRound(app, five);
    app.press('Turu bitir ve casusu açıkla');
    app.press('Açıkla');
    expect(backButton.press()).toBe(true);
    expect(app.has('TUR BİTTİ')).toBe(true);
  });

  test('puan tablosu: önce açık pencereyi kapatır, sonra ayarlara döner', () => {
    const app = launch();
    playToRound(app, five);
    endRound(app, 'spy');
    app.press('Puanları sıfırla');
    expect(backButton.press()).toBe(true);
    expect(app.has('Puanlar sıfırlansın mı?')).toBe(false);
    expect(app.has('Puan tablosu')).toBe(true);
    expect(backButton.press()).toBe(true);
    expect(app.has('SPY')).toBe(true);
    // Ayarlara dönünce dinleyici kalmaz.
    expect(backButton.press()).toBe(false);
  });
});

describe('dayanıklılık', () => {
  test('her kategoriyle tek tek tur kurulabilir', () => {
    for (const category of CATEGORIES) {
      store.clear();
      const app = launch();
      selectOnlyCategory(app, category.name);
      app.press('OYUNU BAŞLAT');
      const roles = Object.values(revealAll(app, five));
      const civilian = roles.find(r => !r.spy)!;
      expect(category.words).toContain(civilian.word);
      expect(civilian.category).toBe(category.name);
      app.unmount();
    }
  });

  test('3 ve 20 kişilik oyunlar baştan sona oynanır', () => {
    for (const count of [3, 20]) {
      store.clear();
      const app = launch();
      for (let i = 5; i < count; i++) {
        app.press('Oyuncu sayısı artır');
      }
      for (let i = 5; i > count; i--) {
        app.press('Oyuncu sayısı azalt');
      }
      const names = defaultNames(count);
      const roles = playToRound(app, names);
      expect(Object.values(roles).filter(r => r.spy)).toHaveLength(1);
      expect(app.has(`${count} kişi · 1 casus`)).toBe(true);
      endRound(app, 'spy');
      expect(Object.values(readScores(app, names)).reduce((a, b) => a + b, 0)).toBe(1);
      app.unmount();
    }
  });
});
