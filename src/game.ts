import { CATEGORIES, Category } from './data/words';

export type Player = {
  id: string;
  name: string;
  score: number;
};

export type Settings = {
  /** "Rastgele" kapalıyken kullanılan sabit casus sayısı. */
  spyCount: number;
  /** Açıkken her tur casus sayısı rastgele seçilir. */
  randomSpies: boolean;
  /** Kapalıyken casus kategoriyi de göremez. */
  spySeesCategory: boolean;
  /** Tur süresi (dakika). 0 = süresiz. */
  roundMinutes: number;
  /** Oyundan çıkarılan kategoriler. */
  disabledCategoryIds: string[];
};

export type Round = {
  categoryId: string;
  categoryName: string;
  /** Casus dışındaki herkesin gördüğü gizli kelime. */
  word: string;
  spyIds: string[];
  /** İlk soruyu soracak oyuncu. */
  firstPlayerId: string;
};

export type Rng = () => number;

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const MAX_ROUND_MINUTES = 30;

export const DEFAULT_SETTINGS: Settings = {
  spyCount: 1,
  randomSpies: false,
  spySeesCategory: true,
  roundMinutes: 8,
  disabledCategoryIds: [],
};

let idCounter = 0;
export function newPlayerId(): string {
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export function defaultPlayers(count = 5): Player[] {
  return Array.from({ length: count }, () => ({ id: newPlayerId(), name: '', score: 0 }));
}

/** Boş bırakılan isimler için "Oyuncu 3" gibi bir ad üretir. */
export function displayName(player: Player, index: number): string {
  const trimmed = player.name.trim();
  return trimmed.length > 0 ? trimmed : `Oyuncu ${index + 1}`;
}

/** En az bir kişi casus olmamalı. */
export function maxSpyCount(playerCount: number): number {
  return Math.max(1, playerCount - 1);
}

/** Rastgele modda casus sayısı bu aralıktan (uçlar dahil) seçilir. */
export function randomSpyRange(playerCount: number): [number, number] {
  return [1, Math.max(1, Math.floor(playerCount / 2))];
}

function randomInt(min: number, max: number, rng: Rng): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function resolveSpyCount(playerCount: number, settings: Settings, rng: Rng = Math.random): number {
  if (settings.randomSpies) {
    const [min, max] = randomSpyRange(playerCount);
    return randomInt(min, max, rng);
  }
  return Math.min(Math.max(1, settings.spyCount), maxSpyCount(playerCount));
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function enabledCategories(settings: Settings, categories: Category[] = CATEGORIES): Category[] {
  return categories.filter(c => !settings.disabledCategoryIds.includes(c.id));
}

export function categoryById(id: string, categories: Category[] = CATEGORIES): Category | undefined {
  return categories.find(c => c.id === id);
}

export function wordKey(categoryId: string, word: string): string {
  return `${categoryId}/${word}`;
}

/** Kayıttaki "çıkanlar" listesinden artık var olmayan kelimeleri ayıklar. */
export function pruneUsed(used: readonly string[], categories: Category[] = CATEGORIES): string[] {
  const valid = new Set(categories.flatMap(c => c.words.map(word => wordKey(c.id, word))));
  return [...new Set(used)].filter(key => valid.has(key));
}

/**
 * Seçili kategorilerden, daha önce çıkmamış bir kelime seçer.
 * Hepsi çıktıysa liste sıfırlanır. Güncel "çıkanlar" listesini de döndürür.
 */
export function pickWord(
  categories: Category[],
  used: readonly string[],
  rng: Rng = Math.random,
): { category: Category; word: string; used: string[] } {
  const all = categories.flatMap(category => category.words.map(word => ({ category, word })));
  if (all.length === 0) {
    throw new Error('En az bir kategori seçilmeli');
  }
  const usedSet = new Set(used);
  let pool = all.filter(x => !usedSet.has(wordKey(x.category.id, x.word)));
  let nextUsed = used.slice();
  if (pool.length === 0) {
    // Seçili kategorilerdeki her kelime çıktı: yalnızca onları yeniden serbest bırak.
    const selectedKeys = new Set(all.map(x => wordKey(x.category.id, x.word)));
    nextUsed = nextUsed.filter(key => !selectedKeys.has(key));
    pool = all;
  }
  const choice = pool[Math.floor(rng() * pool.length)];
  nextUsed.push(wordKey(choice.category.id, choice.word));
  return { category: choice.category, word: choice.word, used: nextUsed };
}

export function createRound(
  players: Player[],
  settings: Settings,
  used: readonly string[],
  rng: Rng = Math.random,
): { round: Round; used: string[] } {
  const picked = pickWord(enabledCategories(settings), used, rng);
  const spyCount = resolveSpyCount(players.length, settings, rng);
  const spyIds = shuffle(players, rng)
    .slice(0, spyCount)
    .map(p => p.id);
  const firstPlayerId = players[Math.floor(rng() * players.length)].id;
  return {
    round: {
      categoryId: picked.category.id,
      categoryName: picked.category.name,
      word: picked.word,
      spyIds,
      firstPlayerId,
    },
    used: picked.used,
  };
}

/** Casus(lar) kazandıysa her casus 1 puan alır; oyuncular kazandıysa puan değişmez. */
export function applyResult(players: Player[], round: Round, spiesWon: boolean): Player[] {
  if (!spiesWon) {
    return players;
  }
  return players.map(p => (round.spyIds.includes(p.id) ? { ...p, score: p.score + 1 } : p));
}

/** Puana göre azalan sıralama; eşitlikte oyuncu sırası korunur. */
export function ranking(players: Player[]): { player: Player; index: number; rank: number }[] {
  const sorted = players
    .map((player, index) => ({ player, index }))
    .sort((a, b) => b.player.score - a.player.score || a.index - b.index);
  let rank = 0;
  let lastScore: number | null = null;
  return sorted.map((entry, position) => {
    if (entry.player.score !== lastScore) {
      rank = position + 1;
      lastScore = entry.player.score;
    }
    return { ...entry, rank };
  });
}

/** Kayıttan gelen ayarları doğrular; eksik/bozuk alanları varsayılanla doldurur. */
export function sanitizeSettings(raw: Partial<Settings> | null | undefined): Settings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) };
  const validIds = new Set(CATEGORIES.map(c => c.id));
  return {
    spyCount: Number.isInteger(s.spyCount) && s.spyCount >= 1 ? s.spyCount : DEFAULT_SETTINGS.spyCount,
    randomSpies: s.randomSpies === true,
    spySeesCategory: s.spySeesCategory !== false,
    roundMinutes:
      Number.isInteger(s.roundMinutes) && s.roundMinutes >= 0 && s.roundMinutes <= MAX_ROUND_MINUTES
        ? s.roundMinutes
        : DEFAULT_SETTINGS.roundMinutes,
    disabledCategoryIds: Array.isArray(s.disabledCategoryIds)
      ? s.disabledCategoryIds.filter(id => validIds.has(id))
      : [],
  };
}

export function sanitizePlayers(raw: unknown): Player[] {
  if (!Array.isArray(raw)) {
    return defaultPlayers();
  }
  const seenIds = new Set<string>();
  const players = raw
    .filter(p => {
      // Kimliği olmayan ya da kimliği tekrar eden kayıtlar atılır.
      if (!p || typeof p.id !== 'string' || seenIds.has(p.id)) {
        return false;
      }
      seenIds.add(p.id);
      return true;
    })
    .slice(0, MAX_PLAYERS)
    .map(p => ({
      id: p.id as string,
      name: typeof p.name === 'string' ? p.name : '',
      score: Number.isInteger(p.score) && p.score > 0 ? (p.score as number) : 0,
    }));
  while (players.length < MIN_PLAYERS) {
    players.push({ id: newPlayerId(), name: '', score: 0 });
  }
  return players;
}
