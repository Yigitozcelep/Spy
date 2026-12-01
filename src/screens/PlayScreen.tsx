import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';
import { Player, Round, Settings, categoryById, displayName } from '../game';
import { Avatar, Button, Card, ConfirmDialog, FadeIn, ProgressBar, Screen, colors } from '../ui';

type Props = {
  players: Player[];
  round: Round;
  settings: Settings;
  /** Tur biter, casus ve kelime açıklanır. */
  onEnd: () => void;
  onCancel: () => void;
};

export function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function PlayScreen({ players, round, settings, onEnd, onCancel }: Props) {
  const hasTimer = settings.roundMinutes > 0;
  const totalMs = settings.roundMinutes * 60_000;

  // Sayaç duraklatılabildiği için "kalan süre" + "ne zamandır çalışıyor" olarak tutulur;
  // böylece uygulama arka plana gidip gelse de süre doğru kalır.
  const [remainingAtStart, setRemainingAtStart] = useState(totalMs);
  const [runningSince, setRunningSince] = useState<number | null>(() => (hasTimer ? Date.now() : null));
  const [now, setNow] = useState(() => Date.now());
  const [dialog, setDialog] = useState<'end' | 'cancel' | null>(null);
  const [showWords, setShowWords] = useState(false);
  const buzzed = useRef(false);

  const remaining = runningSince === null ? remainingAtStart : Math.max(0, remainingAtStart - (now - runningSince));
  const timeUp = hasTimer && remaining <= 0;
  const paused = hasTimer && runningSince === null && !timeUp;
  const lastMinute = hasTimer && !timeUp && remaining <= 60_000;

  useEffect(() => {
    if (runningSince === null || timeUp) {
      return;
    }
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [runningSince, timeUp]);

  useEffect(() => {
    if (timeUp && !buzzed.current) {
      buzzed.current = true;
      Vibration.vibrate([0, 500, 200, 500, 200, 800]);
    }
  }, [timeUp]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setDialog(current => (current ? null : 'cancel'));
      return true;
    });
    return () => sub.remove();
  }, []);

  const togglePause = () => {
    const current = Date.now();
    if (runningSince === null) {
      setNow(current);
      setRunningSince(current);
    } else {
      setRemainingAtStart(Math.max(0, remainingAtStart - (current - runningSince)));
      setRunningSince(null);
    }
  };

  const firstIndex = Math.max(
    0,
    players.findIndex(p => p.id === round.firstPlayerId),
  );
  const firstName = displayName(players[firstIndex], firstIndex);
  const category = categoryById(round.categoryId);
  const categoryWords = category?.words ?? [];
  const spyCountText = settings.randomSpies ? '? casus' : `${round.spyIds.length} casus`;
  const timerColor = timeUp || lastMinute ? colors.spy : colors.accent;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.overline}>TUR SÜRÜYOR</Text>

        {hasTimer ? (
          <View style={styles.timerBox}>
            <Text
              style={[styles.timer, (timeUp || lastMinute) && styles.timerUp, paused && styles.timerPaused]}
              numberOfLines={1}
              adjustsFontSizeToFit>
              {formatTime(remaining)}
            </Text>
            <View style={styles.timerBar}>
              <ProgressBar value={totalMs === 0 ? 0 : remaining / totalMs} color={timerColor} />
            </View>
            <Text style={[styles.timerHint, timeUp && styles.timerUp]}>
              {timeUp ? 'Süre doldu! Oylama zamanı.' : paused ? 'Duraklatıldı' : 'Kalan süre'}
            </Text>
            {!timeUp ? (
              <Button
                label={paused ? 'Devam et' : 'Duraklat'}
                variant="secondary"
                onPress={togglePause}
                style={styles.pauseButton}
              />
            ) : null}
          </View>
        ) : (
          <View style={styles.timerBox}>
            <Text style={styles.noTimer}>Süresiz tur</Text>
            <Text style={styles.timerHint}>Hazır olduğunuzda oylayın.</Text>
          </View>
        )}

        <FadeIn>
          <Card style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>İlk soruyu soran</Text>
              <View style={styles.firstPlayer}>
                <Avatar name={firstName} index={firstIndex} size={26} />
                <Text style={styles.infoValue} numberOfLines={1}>
                  {firstName}
                </Text>
              </View>
            </View>
            <View style={[styles.infoRow, styles.infoDivider]}>
              <Text style={styles.infoLabel}>Oyuncular</Text>
              <Text style={styles.infoValue}>
                {players.length} kişi · {spyCountText}
              </Text>
            </View>
            {settings.spySeesCategory ? (
              <View style={[styles.infoRow, styles.infoDivider]}>
                <Text style={styles.infoLabel}>Kategori</Text>
                <Text style={styles.infoValue}>
                  {category?.emoji ?? ''} {round.categoryName}
                </Text>
              </View>
            ) : null}
          </Card>
        </FadeIn>

        <Text style={styles.howTo}>
          Sırayla birbirinize gizli kelimeyle ilgili sorular sorun. Casus kelimeyi tahmin etmeye, diğerleri casusu
          bulmaya çalışır.
        </Text>

        {settings.spySeesCategory ? (
          <View style={styles.words}>
            <Button
              label={showWords ? 'Kelime listesini gizle' : 'Bu kategorideki kelimeleri göster'}
              variant="secondary"
              onPress={() => setShowWords(v => !v)}
            />
            {showWords ? (
              <Card style={styles.wordList}>
                {categoryWords.map(word => (
                  <Text key={word} style={styles.wordItem}>
                    {word}
                  </Text>
                ))}
              </Card>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.bottom}>
        <Button big label="Turu bitir ve casusu açıkla" onPress={() => setDialog('end')} />
        <Button label="Turu iptal et" variant="ghost" onPress={() => setDialog('cancel')} />
      </View>

      <ConfirmDialog
        visible={dialog === 'end'}
        title="Casus açıklansın mı?"
        message="Gizli kelime ve casus herkese gösterilir. Önce oylamayı ya da casusun tahminini bitirin."
        confirmLabel="Açıkla"
        onConfirm={onEnd}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        visible={dialog === 'cancel'}
        title="Tur iptal edilsin mi?"
        message="Bu tur sayılmaz ve ayarlara dönersin. Puanlar değişmez."
        confirmLabel="İptal et"
        cancelLabel="Devam et"
        danger
        onConfirm={onCancel}
        onCancel={() => setDialog(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 20 },
  overline: { color: colors.muted, fontSize: 13, fontWeight: '700', letterSpacing: 1.5, textAlign: 'center' },
  timerBox: { alignItems: 'center', paddingVertical: 18 },
  timer: {
    color: colors.text,
    fontSize: 84,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    letterSpacing: 2,
  },
  timerPaused: { color: colors.muted },
  timerUp: { color: colors.spy },
  timerBar: { alignSelf: 'stretch', marginTop: 4, marginBottom: 12, paddingHorizontal: 24 },
  noTimer: { color: colors.text, fontSize: 38, fontWeight: '900' },
  timerHint: { color: colors.muted, fontSize: 15, fontWeight: '600', marginTop: 2 },
  pauseButton: { marginTop: 14, minWidth: 160 },
  infoCard: { marginTop: 6 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  infoDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    marginTop: 12,
    paddingTop: 12,
  },
  infoLabel: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  infoValue: { color: colors.text, fontSize: 16, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  firstPlayer: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  howTo: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 16 },
  words: { marginTop: 18 },
  wordList: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  wordItem: {
    color: colors.text,
    fontSize: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: colors.surfaceHigh,
    overflow: 'hidden',
  },
  bottom: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12, gap: 6 },
});
