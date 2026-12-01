import React, { useEffect } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Player, Round, displayName } from '../game';
import { Button, Screen, colors } from '../ui';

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
    .map((player, index) => ({ player, name: displayName(player, index) }))
    .filter(entry => round.spyIds.includes(entry.player.id));
  const plural = spies.length > 1;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.overline}>TUR BİTTİ</Text>

        <View style={styles.card}>
          <Text style={styles.label}>MEKÂN</Text>
          <Text style={styles.location}>{round.location}</Text>
          <Text style={styles.category}>{round.categoryName}</Text>
        </View>

        <View style={[styles.card, styles.spyCard]}>
          <Text style={styles.label}>{plural ? `CASUSLAR (${spies.length})` : 'CASUS'}</Text>
          {spies.map(entry => (
            <Text key={entry.player.id} style={styles.spyName} numberOfLines={1} adjustsFontSizeToFit>
              {entry.name}
            </Text>
          ))}
        </View>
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
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  spyCard: { borderColor: colors.spy, backgroundColor: colors.spyDark },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  location: { color: colors.accent, fontSize: 30, fontWeight: '900', textAlign: 'center', marginTop: 8 },
  category: { color: colors.text, fontSize: 16, fontWeight: '600', marginTop: 6, opacity: 0.85 },
  spyName: { color: colors.text, fontSize: 30, fontWeight: '900', textAlign: 'center', marginTop: 8 },
  bottom: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12, gap: 10 },
  question: { color: colors.text, fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 2 },
  hint: { color: colors.muted, fontSize: 13, textAlign: 'center' },
});
