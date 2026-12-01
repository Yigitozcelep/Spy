import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Player, Round, Settings, displayName } from '../game';
import { Button, ConfirmDialog, Screen, colors } from '../ui';

type Props = {
  players: Player[];
  round: Round;
  settings: Settings;
  /** Herkes rolünü gördükten sonra tur başlatılır. */
  onBegin: () => void;
  onCancel: () => void;
};

type Active = { playerId: string; step: 'confirm' | 'role' } | null;

export function RevealScreen({ players, round, settings, onBegin, onCancel }: Props) {
  const [seen, setSeen] = useState<string[]>([]);
  const [active, setActive] = useState<Active>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const allSeen = seen.length === players.length;

  const showRole = () => {
    if (!active) {
      return;
    }
    // Rol ekrana geldiği anda "baktı" sayılır; geri dönüp tekrar bakılamaz.
    const { playerId } = active;
    setSeen(list => (list.includes(playerId) ? list : [...list, playerId]));
    setActive({ playerId, step: 'role' });
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (confirmCancel) {
        setConfirmCancel(false);
      } else if (active) {
        setActive(null);
      } else {
        setConfirmCancel(true);
      }
      return true;
    });
    return () => sub.remove();
  }, [active, confirmCancel]);

  if (active) {
    const index = players.findIndex(p => p.id === active.playerId);
    const name = displayName(players[index], index);
    const isSpy = round.spyIds.includes(active.playerId);

    if (active.step === 'confirm') {
      return (
        <Screen style={styles.center}>
          <View style={styles.centerBody}>
            <Text style={styles.overline}>TELEFON ŞU AN KİMDE?</Text>
            <Text style={styles.bigName} numberOfLines={1} adjustsFontSizeToFit>
              {name}
            </Text>
            <Text style={styles.paragraph}>
              Bu sen değilsen geri dön. Sensen, ekranı kimsenin görmediğinden emin ol ve rolüne bak. Rolünü yalnızca
              bir kez görebilirsin.
            </Text>
          </View>
          <View style={styles.bottom}>
            <Button big label="Rolümü göster" onPress={showRole} />
            <Button label="Geri dön, bu ben değilim" variant="ghost" onPress={() => setActive(null)} />
          </View>
        </Screen>
      );
    }

    return (
      <Screen style={styles.center}>
        <View style={styles.centerBody}>
          <Text style={styles.overline}>{name}</Text>
          {isSpy ? (
            <View style={styles.roleCard}>
              <Text style={styles.roleLabel}>ROLÜN</Text>
              <Text style={styles.spyTitle} numberOfLines={1} adjustsFontSizeToFit>
                CASUSSUN
              </Text>
              <Text style={styles.roleText}>Mekânı bilmiyorsun. Belli etmeden nerede olduğunuzu bulmaya çalış.</Text>
              <View style={styles.divider} />
              <Text style={styles.roleLabel}>İPUCU · KATEGORİ</Text>
              <Text style={styles.categoryText}>{settings.spySeesCategory ? round.categoryName : 'Gizli'}</Text>
            </View>
          ) : (
            <View style={styles.roleCard}>
              <Text style={styles.roleLabel}>MEKÂN</Text>
              <Text style={styles.locationTitle}>{round.location}</Text>
              <Text style={styles.roleText}>Casus değilsin. Mekânı ele vermeden casusu bulmaya çalış.</Text>
              <View style={styles.divider} />
              <Text style={styles.roleLabel}>KATEGORİ</Text>
              <Text style={styles.categoryText}>{round.categoryName}</Text>
            </View>
          )}
        </View>
        <View style={styles.bottom}>
          <Button big label="Gördüm, gizle" onPress={() => setActive(null)} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>{allSeen ? 'Herkes rolünü gördü' : 'Rolüne bak'}</Text>
        <Text style={styles.subtitle}>
          {allSeen
            ? 'Telefonu ortaya koyun ve turu başlatın.'
            : 'Telefonu sırayla dolaştırın. Herkes yalnızca kendi ismine dokunsun; her isim bir kez açılır.'}
        </Text>
        <Text style={styles.progress}>
          {seen.length} / {players.length} kişi baktı
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        {players.map((player, index) => {
          const done = seen.includes(player.id);
          const name = displayName(player, index);
          return (
            <Pressable
              key={player.id}
              accessibilityRole="button"
              accessibilityLabel={name}
              accessibilityState={{ disabled: done }}
              disabled={done}
              onPress={() => setActive({ playerId: player.id, step: 'confirm' })}
              style={({ pressed }) => [styles.nameTile, done && styles.nameTileDone, pressed && styles.pressed]}>
              <Text style={[styles.nameText, done && styles.nameTextDone]} numberOfLines={2}>
                {name}
              </Text>
              <Text style={[styles.nameStatus, done && styles.nameStatusDone]}>{done ? '✓ Baktı' : 'Dokun'}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.bottom}>
        <Button big label="Turu başlat" onPress={onBegin} disabled={!allSeen} />
        <Button label="Turu iptal et" variant="ghost" onPress={() => setConfirmCancel(true)} />
      </View>

      <ConfirmDialog
        visible={confirmCancel}
        title="Tur iptal edilsin mi?"
        message="Roller silinir ve ayarlara dönersin. Puanlar değişmez."
        confirmLabel="İptal et"
        cancelLabel="Devam et"
        danger
        onConfirm={onCancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 6 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 21, marginTop: 6 },
  progress: { color: colors.accent, fontSize: 14, fontWeight: '700', marginTop: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 18, paddingVertical: 12 },
  nameTile: {
    width: '48%',
    flexGrow: 1,
    minHeight: 92,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceHigh,
    padding: 14,
    justifyContent: 'space-between',
  },
  nameTileDone: { borderColor: colors.border, backgroundColor: colors.bg },
  nameText: { color: colors.text, fontSize: 20, fontWeight: '700' },
  nameTextDone: { color: colors.muted },
  nameStatus: { color: colors.accent, fontSize: 13, fontWeight: '700', marginTop: 8 },
  nameStatusDone: { color: colors.muted },
  pressed: { opacity: 0.7 },
  bottom: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12, gap: 6 },
  center: { justifyContent: 'space-between' },
  centerBody: { flex: 1, justifyContent: 'center', paddingHorizontal: 22 },
  overline: { color: colors.muted, fontSize: 14, fontWeight: '700', letterSpacing: 1.2, textAlign: 'center' },
  bigName: { color: colors.text, fontSize: 44, fontWeight: '900', textAlign: 'center', marginTop: 10 },
  paragraph: { color: colors.muted, fontSize: 16, lineHeight: 23, textAlign: 'center', marginTop: 18 },
  roleCard: {
    marginTop: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 24,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  roleLabel: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  spyTitle: { color: colors.spy, fontSize: 40, fontWeight: '900', letterSpacing: 1, marginTop: 8, textAlign: 'center' },
  locationTitle: { color: colors.accent, fontSize: 30, fontWeight: '900', marginTop: 8, textAlign: 'center' },
  roleText: { color: colors.text, fontSize: 15, lineHeight: 21, textAlign: 'center', marginTop: 12, opacity: 0.85 },
  divider: { alignSelf: 'stretch', height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: 18 },
  categoryText: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 6, textAlign: 'center' },
});
