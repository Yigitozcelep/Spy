// Uygulama akışı testlerinde tekrar eden adımlar.
import React from 'react';
import App from '../App';
import { CATEGORIES } from '../src/data/words';
import { Harness, render } from './harness';

export const store = (jest.requireMock('../src/native/NativeSpyStorage') as { __store: Map<string, string> }).__store;

export function launch(): Harness {
  return render(<App />);
}

export function defaultNames(count: number): string[] {
  return Array.from({ length: count }, (_, i) => `Oyuncu ${i + 1}`);
}

export type SeenRole = { spy: boolean; word: string | null; category: string; texts: string[] };

/** Bir oyuncunun rolünü açar, ekrandakileri okur ve kapatır. */
export function reveal(app: Harness, name: string): SeenRole {
  app.press(name);
  app.press('Rolümü göster');
  const texts = app.texts();
  const spy = texts.includes('CASUSSUN');
  const role: SeenRole = {
    spy,
    word: spy ? null : app.textAfter('GİZLİ KELİME'),
    category: app.textAfter(spy ? 'İPUCU · KATEGORİ' : 'KATEGORİ'),
    texts,
  };
  app.press('Gördüm, gizle');
  return role;
}

export function revealAll(app: Harness, names: string[]): Record<string, SeenRole> {
  const roles: Record<string, SeenRole> = {};
  for (const name of names) {
    roles[name] = reveal(app, name);
  }
  return roles;
}

/** Kurulum ekranından başlayıp herkesin rolüne bakmasını ve turun başlamasını sağlar. */
export function playToRound(app: Harness, names: string[], startLabel = 'OYUNU BAŞLAT'): Record<string, SeenRole> {
  app.press(startLabel);
  const roles = revealAll(app, names);
  app.press('Turu başlat');
  return roles;
}

export function endRound(app: Harness, winner: 'spy' | 'players'): void {
  app.press('Turu bitir ve casusu açıkla');
  app.press('Açıkla');
  if (winner === 'players') {
    app.press('Oyuncular kazandı');
  } else {
    app.press(app.hasButton('Casuslar kazandı') ? 'Casuslar kazandı' : 'Casus kazandı');
  }
}

/** Puan tablosundaki satırları okur: isim -> puan. */
export function readScores(app: Harness, names: string[]): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const name of names) {
    const node = app.root.findAll(
      n => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith(`${name}: `),
    )[0];
    if (!node) {
      throw new Error(`${name} puan tablosunda yok`);
    }
    scores[name] = Number(/: (\d+) puan$/.exec(node.props.accessibilityLabel)![1]);
  }
  return scores;
}

/** Yalnızca verilen kategori açık kalacak şekilde ayarlar (kurulum ekranında). */
export function selectOnlyCategory(app: Harness, categoryName: string): void {
  app.press('Tüm kategorileri kaldır');
  app.press(categoryName);
}

export function categoryWords(categoryName: string): string[] {
  const category = CATEGORIES.find(c => c.name === categoryName);
  if (!category) {
    throw new Error(`${categoryName} kategorisi yok`);
  }
  return category.words;
}
