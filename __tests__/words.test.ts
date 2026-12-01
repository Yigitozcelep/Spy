import { CATEGORIES, GROUPS, WORD_COUNT } from '../src/data/words';

const allWords = CATEGORIES.flatMap(c => c.words);
const lower = (text: string) => text.toLocaleLowerCase('tr');

describe('kelime verisi', () => {
  test('tam 2000 kelime var', () => {
    expect(allWords).toHaveLength(2000);
    expect(WORD_COUNT).toBe(2000);
  });

  test('hiçbir kelime (büyük/küçük harf farkı gözetmeden) iki kez geçmez', () => {
    const seen = new Map<string, string>();
    const duplicates: string[] = [];
    for (const category of CATEGORIES) {
      for (const word of category.words) {
        const key = lower(word);
        if (seen.has(key)) {
          duplicates.push(`${word} (${seen.get(key)} / ${category.id})`);
        }
        seen.set(key, category.id);
      }
    }
    expect(duplicates).toEqual([]);
  });

  test('kelimeler temiz yazılmış: boş değil, baştan sondan boşluksuz, çift boşluksuz, makul uzunlukta', () => {
    for (const word of allWords) {
      expect(word.length).toBeGreaterThan(0);
      expect(word).toBe(word.trim());
      expect(word).not.toMatch(/\s{2,}/);
      expect(word).not.toMatch(/[,;\n\t`]/);
      expect(word.length).toBeLessThanOrEqual(40);
    }
  });

  test('her kelime büyük harf, rakam ya da bilinen özel yazımla başlar', () => {
    const allowedLowercase = new Set(['maNga', 'e-Devlet', 'iPhone']);
    const bad = allWords.filter(word => {
      if (allowedLowercase.has(word)) {
        return false;
      }
      const first = Array.from(word)[0];
      return !(/[0-9]/.test(first) || first === first.toLocaleUpperCase('tr'));
    });
    expect(bad).toEqual([]);
  });

  test('kategori kimlikleri benzersiz ve düzgün biçimli', () => {
    const ids = CATEGORIES.map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      // Kimlik "kategori/kelime" anahtarında ayraç olarak kullanılan "/" içeremez.
      expect(id).not.toContain('/');
    }
  });

  test('kategori adları benzersiz, her kategorinin emojisi ve yeterli kelimesi var', () => {
    const names = CATEGORIES.map(c => lower(c.name));
    expect(new Set(names).size).toBe(names.length);
    for (const category of CATEGORIES) {
      expect(category.name.trim().length).toBeGreaterThan(0);
      expect(category.emoji.trim().length).toBeGreaterThan(0);
      // Casus tahmin edebilsin diye çok az, liste okunabilsin diye çok fazla olmamalı.
      expect(category.words.length).toBeGreaterThanOrEqual(20);
      expect(category.words.length).toBeLessThanOrEqual(70);
    }
  });

  test('her kategori var olan bir gruba bağlı ve boş grup yok', () => {
    const groupIds = GROUPS.map(g => g.id);
    expect(new Set(groupIds).size).toBe(groupIds.length);
    for (const category of CATEGORIES) {
      expect(groupIds).toContain(category.groupId);
    }
    for (const group of GROUPS) {
      expect(group.name.length).toBeGreaterThan(0);
      expect(group.emoji.length).toBeGreaterThan(0);
      expect(CATEGORIES.some(c => c.groupId === group.id)).toBe(true);
    }
  });

  test('kategoriler gruplarına göre arka arkaya sıralı', () => {
    const order = CATEGORIES.map(c => c.groupId).filter((id, i, list) => i === 0 || list[i - 1] !== id);
    expect(order).toEqual(GROUPS.map(g => g.id));
  });

  test('istenen örnekler listede: ülke, şehir, oyuncu, sporcu, cisim, hayvan', () => {
    const find = (word: string) => CATEGORIES.find(c => c.words.includes(word))?.id;
    expect(find('Türkiye')).toBe('ulkeler');
    expect(find('İstanbul')).toBe('turkiye-sehirleri');
    expect(find('Paris')).toBe('dunya-sehirleri');
    expect(find('Brad Pitt')).toBe('yabanci-yildizlar');
    expect(find('Usain Bolt')).toBe('sporcular');
    expect(find('Televizyon')).toBe('ev-esyalari');
    expect(find('Maymun')).toBe('vahsi-hayvanlar');
  });

  test('oyunun kendi terimleriyle karışacak kelime yok', () => {
    const reserved = ['casus', 'casussun', 'gizli', 'spy', 'gizli kelime'];
    expect(allWords.filter(word => reserved.includes(lower(word)))).toEqual([]);
  });
});
