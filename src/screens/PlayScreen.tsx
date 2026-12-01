import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';
import { CATEGORIES } from '../data/locations';
import { Player, Round, Settings, displayName } from '../game';
import { Button, Card, ConfirmDialog, Screen, colors } from '../ui';

type Props = {
  players: Player[];
  round: Round;
  settings: Settings;
  /** Tur biter, casus ve mekân açıklanır. */
  onEnd: () => void;
  onCancel: () => void;
};

function formatTime(ms: number): string {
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
  const [showLocations, setShowLocations] = useState(false);
  const buzzed = useRef(false);

  const remaining = runningSince === null ? remainingAtStart : Math.max(0, remainingAtStart - (now - runningSince));
  const timeUp = hasTimer && remaining <= 0;
  const paused = hasTimer && runningSince === null && !timeUp;

  useEffect(() => {
    if (runningSince === null) {
      return;
    }
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [runningSince]);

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
  const categoryLocations = CATEGORIES.find(c => c.id === round.categoryId)?.locations ?? [];
  const spyCountText = settings.randomSpies ? '? casus' : `${round.spyIds.length} casus`;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.overline}>TUR SÜRÜYOR</Text>

        {hasTimer ? (
          <View style={styles.timerBox}>
            <Text
              style={[styles.timer, timeUp && styles.timerUp, paused && styles.timerPaused]}
              numberOfLines={1}
              adjustsFontSizeToFit>
              {formatTime(remaining)}
            </Text>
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

        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>İlk soruyu soran</Text>
            <Text style={styles.infoValue}>{firstName}</Text>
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
              <Text style={styles.infoValue}>{round.categoryName}</Text>
            </View>
          ) : null}
        </Card>

        <Text style={styles.howTo}>
          Sırayla birbirinize mekânla ilgili sorular sorun. Casus mekânı tahmin etmeye, diğerleri casusu bulmaya
          çalışır.
        </Text>

        {settings.spySeesCategory ? (
          <View style={styles.locations}>
            <Button
              label={showLocations ? 'Mekân listesini gizle' : 'Bu kategorideki mekânları göster'}
              variant="secondary"
              onPress={() => setShowLocations(v => !v)}
            />
            {showLocations ? (
              <Card style={styles.locationList}>
                {categoryLocations.map(location => (
                  <Text key={location} style={styles.locationItem}>
                    {location}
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
        message="Mekân ve casus herkese gösterilir. Önce oylamayı ya da casusun tahminini bitirin."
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
  howTo: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 16 },
  locations: { marginTop: 18 },
  locationList: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  locationItem: {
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
