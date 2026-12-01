import React, { useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Player, displayName, ranking } from '../game';
import { Avatar, Button, ConfirmDialog, FadeIn, Screen, colors } from '../ui';

export type LastResult = {
  spiesWon: boolean;
  /** Bu tur puan alan oyuncular. */
  scorerIds: string[];
} | null;

type Props = {
  players: Player[];
  lastResult: LastResult;
  canStart: boolean;
  onNewRound: () => void;
  onSetup: () => void;
  onReset: () => void;
};

const MEDALS = ['🥇', '🥈', '🥉'];

export function ScoresScreen({ players, lastResult, canStart, onNewRound, onSetup, onReset }: Props) {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (confirmReset) {
        setConfirmReset(false);
      } else {
        onSetup();
      }
      return true;
    });
    return () => sub.remove();
  }, [confirmReset, onSetup]);

  const rows = ranking(players);
  const hasPoints = players.some(p => p.score > 0);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Puan tablosu</Text>
        {lastResult ? (
          <FadeIn style={[styles.banner, lastResult.spiesWon ? styles.bannerSpy : styles.bannerGood]}>
            <Text style={styles.bannerEmoji}>{lastResult.spiesWon ? '🕵️' : '🎉'}</Text>
            <Text style={styles.bannerText}>
              {lastResult.spiesWon
                ? lastResult.scorerIds.length > 1
                  ? 'Casuslar kazandı: her biri +1 puan'
                  : 'Casus kazandı: +1 puan'
                : 'Oyuncular kazandı: casus puan alamadı'}
            </Text>
          </FadeIn>
        ) : (
          <Text style={styles.subtitle}>Casus olarak kazanılan turlar puan getirir.</Text>
        )}

        <View style={styles.table}>
          <View style={[styles.row, styles.headRow]}>
            <Text style={[styles.rank, styles.head]}>#</Text>
            <Text style={[styles.name, styles.head]}>OYUNCU</Text>
            <Text style={[styles.score, styles.head]}>PUAN</Text>
          </View>
          {rows.map(({ player, index, rank }) => {
            const scored = lastResult?.scorerIds.includes(player.id) ?? false;
            const leader = hasPoints && rank === 1;
            const medal = hasPoints && player.score > 0 && rank <= MEDALS.length ? MEDALS[rank - 1] : null;
            const name = displayName(player, index);
            return (
              <View key={player.id} style={[styles.row, styles.bodyRow, scored && styles.rowScored]}>
                <Text style={[styles.rank, medal ? styles.medal : null]}>{medal ?? String(rank)}</Text>
                <Avatar name={name} index={index} size={30} />
                <Text style={[styles.name, styles.nameCell, leader && styles.leader]} numberOfLines={1}>
                  {name}
                </Text>
                {scored ? <Text style={styles.plus}>+1</Text> : null}
                <Text
                  style={[styles.score, leader && styles.leader]}
                  accessibilityLabel={`${name}: ${player.score} puan`}>
                  {player.score}
                </Text>
              </View>
            );
          })}
        </View>

        <Button
          label="Puanları sıfırla"
          variant="ghost"
          onPress={() => setConfirmReset(true)}
          disabled={!hasPoints}
          style={styles.reset}
        />
      </ScrollView>

      <View style={styles.bottom}>
        <Button big label="Yeni tur" onPress={onNewRound} disabled={!canStart} />
        <Button label="Oyuncular ve ayarlar" variant="secondary" onPress={onSetup} />
      </View>

      <ConfirmDialog
        visible={confirmReset}
        title="Puanlar sıfırlansın mı?"
        message="Herkesin puanı 0 olur. Bu işlem geri alınamaz."
        confirmLabel="Sıfırla"
        danger
        onConfirm={() => {
          setConfirmReset(false);
          onReset();
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 16 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 15, marginTop: 6 },
  banner: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bannerSpy: { borderColor: colors.spy, backgroundColor: colors.spyDark },
  bannerGood: { borderColor: colors.good, backgroundColor: colors.goodDark },
  bannerEmoji: { fontSize: 24 },
  bannerText: { color: colors.text, fontSize: 16, fontWeight: '700', flex: 1 },
  table: {
    marginTop: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  headRow: { paddingVertical: 10, backgroundColor: colors.surfaceHigh },
  bodyRow: {
    minHeight: 56,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  rowScored: { backgroundColor: colors.spyDark },
  head: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1.2 },
  rank: { width: 36, color: colors.muted, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  medal: { fontSize: 20 },
  name: { flex: 1, color: colors.text, fontSize: 17, fontWeight: '600' },
  nameCell: { marginLeft: 10 },
  plus: { color: colors.spy, fontSize: 14, fontWeight: '800', marginRight: 10 },
  score: {
    minWidth: 48,
    textAlign: 'right',
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  leader: { color: colors.accent },
  reset: { marginTop: 10, alignSelf: 'center' },
  bottom: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12, gap: 10 },
});
