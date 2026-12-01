import React, { useEffect } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Player, Round, categoryById, displayName } from '../game';
import { Avatar, Button, FadeIn, Screen, colors } from '../ui';

type Props = {
  players: Player[];
  round: Round;
  /** Kazanan seçilince puanlar işlenir ve puan tablosuna geçilir. */
  onResult: (spiesWon: boolean) => void;
};

export function ResultScreen({ players, round, onResult }: Props) {
  useEffect(() => {
    // Kazanan seçilmeden bu ekrandan geri çıkılmaz.
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  const spies = players
    .map((player, index) => ({ player, index, name: displayName(player, index) }))
    .filter(entry => round.spyIds.includes(entry.player.id));
  const plural = spies.length > 1;
  const category = categoryById(round.categoryId);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.overline}>TUR BİTTİ</Text>

        <FadeIn style={styles.card}>
          <Text style={styles.emoji}>{category?.emoji ?? '🎯'}</Text>
          <Text style={styles.label}>GİZLİ KELİME</Text>
          <Text style={styles.word}>{round.word}</Text>
          <Text style={styles.category}>{round.categoryName}</Text>
        </FadeIn>

        <FadeIn delay={120} style={[styles.card, styles.spyCard]}>
          <Text style={styles.label}>{plural ? `CASUSLAR (${spies.length})` : 'CASUS'}</Text>
          {spies.map(entry => (
            <View key={entry.player.id} style={styles.spyRow}>
              <Avatar name={entry.name} index={entry.index} size={36} />
              <Text style={styles.spyName} numberOfLines={1} adjustsFontSizeToFit>
                {entry.name}
              </Text>
            </View>
          ))}
        </FadeIn>
      </ScrollView>

      <View style={styles.bottom}>
        <Text style={styles.question}>Bu turu kim kazandı?</Text>
        <Button big label={plural ? 'Casuslar kazandı' : 'Casus kazandı'} variant="danger" onPress={() => onResult(true)} />
        <Button big label="Oyuncular kazandı" variant="secondary" onPress={() => onResult(false)} />
        <Text style={styles.hint}>
          {plural ? 'Casuslar kazanırsa her biri 1 puan alır.' : 'Casus kazanırsa 1 puan alır.'}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 12, gap: 14 },
  overline: { color: colors.muted, fontSize: 13, fontWeight: '700', letterSpacing: 1.5, textAlign: 'center' },
  card: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  spyCard: { borderColor: colors.spy, backgroundColor: colors.spyDark },
  emoji: { fontSize: 44, marginBottom: 8 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  word: { color: colors.accent, fontSize: 30, fontWeight: '900', textAlign: 'center', marginTop: 8 },
  category: { color: colors.text, fontSize: 16, fontWeight: '600', marginTop: 6, opacity: 0.85 },
  spyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 12 },
  spyName: { color: colors.text, fontSize: 28, fontWeight: '900', flexShrink: 1 },
  bottom: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12, gap: 10 },
  question: { color: colors.text, fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 2 },
  hint: { color: colors.muted, fontSize: 13, textAlign: 'center' },
});
