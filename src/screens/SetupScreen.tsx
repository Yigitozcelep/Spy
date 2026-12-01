import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { CATEGORIES } from '../data/locations';
import {
  MAX_PLAYERS,
  MAX_ROUND_MINUTES,
  MIN_PLAYERS,
  Player,
  Settings,
  maxSpyCount,
  newPlayerId,
  randomSpyRange,
} from '../game';
import { Button, Card, Screen, SectionTitle, Stepper, colors } from '../ui';

type Props = {
  players: Player[];
  settings: Settings;
  onChangePlayers: (players: Player[]) => void;
  onChangeSettings: (settings: Settings) => void;
  onStart: () => void;
  onShowScores: () => void;
};

export function SetupScreen({ players, settings, onChangePlayers, onChangeSettings, onStart, onShowScores }: Props) {
  const playerCount = players.length;
  const spyMax = maxSpyCount(playerCount);
  const spyCount = Math.min(settings.spyCount, spyMax);
  const [randomMin, randomMax] = randomSpyRange(playerCount);
  const enabledCount = CATEGORIES.length - settings.disabledCategoryIds.length;
  const locationCount = CATEGORIES.filter(c => !settings.disabledCategoryIds.includes(c.id)).reduce(
    (sum, c) => sum + c.locations.length,
    0,
  );

  const setPlayerCount = (next: number) => {
    if (next > playerCount) {
      onChangePlayers([...players, { id: newPlayerId(), name: '', score: 0 }]);
    } else if (next < playerCount) {
      onChangePlayers(players.slice(0, next));
    }
  };

  const renamePlayer = (id: string, name: string) => {
    onChangePlayers(players.map(p => (p.id === id ? { ...p, name } : p)));
  };

  const removePlayer = (id: string) => {
    onChangePlayers(players.filter(p => p.id !== id));
  };

  const toggleCategory = (id: string) => {
    const disabled = settings.disabledCategoryIds.includes(id)
      ? settings.disabledCategoryIds.filter(x => x !== id)
      : [...settings.disabledCategoryIds, id];
    onChangeSettings({ ...settings, disabledCategoryIds: disabled });
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.title}>SPY</Text>
          <Text style={styles.subtitle}>Aranızda bir casus var. Mekânı bilmeyen kim?</Text>
        </View>

        <SectionTitle
          right={
            <Stepper
              name="Oyuncu sayısı"
              value={playerCount}
              min={MIN_PLAYERS}
              max={MAX_PLAYERS}
              onChange={setPlayerCount}
            />
          }>
          OYUNCULAR
        </SectionTitle>
        <Card style={styles.playerCard}>
          {players.map((player, index) => (
            <View key={player.id} style={[styles.playerRow, index > 0 && styles.rowDivider]}>
              <Text style={styles.playerIndex}>{index + 1}</Text>
              <TextInput
                value={player.name}
                onChangeText={text => renamePlayer(player.id, text)}
                placeholder={`Oyuncu ${index + 1}`}
                placeholderTextColor={colors.muted}
                style={styles.playerInput}
                maxLength={18}
                autoCorrect={false}
                autoCapitalize="words"
                returnKeyType="done"
                accessibilityLabel={`${index + 1}. oyuncunun adı`}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${index + 1}. oyuncuyu çıkar`}
                disabled={playerCount <= MIN_PLAYERS}
                onPress={() => removePlayer(player.id)}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.removeButton,
                  pressed && styles.pressed,
                  playerCount <= MIN_PLAYERS && styles.hidden,
                ]}>
                <Text style={styles.removeText}>✕</Text>
              </Pressable>
            </View>
          ))}
        </Card>

        <SectionTitle>CASUS SAYISI</SectionTitle>
        <Card>
          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Casus sayısı</Text>
              <Text style={styles.settingHint}>
                {settings.randomSpies
                  ? randomMin === randomMax
                    ? `Bu oyuncu sayısında ${randomMin} casus olur`
                    : `Her tur ${randomMin}–${randomMax} casus; kaç tane olduğunu kimse bilmez`
                  : `En fazla ${spyMax}`}
              </Text>
            </View>
            <Stepper
              name="Casus sayısı"
              value={spyCount}
              label={settings.randomSpies ? '?' : undefined}
              min={1}
              max={spyMax}
              disabled={settings.randomSpies}
              onChange={next => onChangeSettings({ ...settings, spyCount: next })}
            />
          </View>
          <View style={[styles.settingRow, styles.rowDivider, styles.rowSpaced]}>
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Rastgele</Text>
              <Text style={styles.settingHint}>Casus sayısı her tur rastgele belirlensin</Text>
            </View>
            <Switch
              accessibilityLabel="Rastgele casus sayısı"
              value={settings.randomSpies}
              onValueChange={value => onChangeSettings({ ...settings, randomSpies: value })}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.text}
            />
          </View>
        </Card>

        <SectionTitle>AYARLAR</SectionTitle>
        <Card>
          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Casus kategoriyi görsün</Text>
              <Text style={styles.settingHint}>
                {settings.spySeesCategory
                  ? 'Casus mekânı görmez, yalnızca kategoriyi görür'
                  : 'Casus hiçbir ipucu görmez'}
              </Text>
            </View>
            <Switch
              accessibilityLabel="Casus kategoriyi görsün"
              value={settings.spySeesCategory}
              onValueChange={value => onChangeSettings({ ...settings, spySeesCategory: value })}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.text}
            />
          </View>
          <View style={[styles.settingRow, styles.rowDivider, styles.rowSpaced]}>
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Tur süresi</Text>
              <Text style={styles.settingHint}>
                {settings.roundMinutes === 0 ? 'Geri sayım yok' : 'Dakika cinsinden geri sayım'}
              </Text>
            </View>
            <Stepper
              name="Tur süresi"
              value={settings.roundMinutes}
              label={settings.roundMinutes === 0 ? 'Süresiz' : `${settings.roundMinutes} dk`}
              min={0}
              max={MAX_ROUND_MINUTES}
              onChange={next => onChangeSettings({ ...settings, roundMinutes: next })}
            />
          </View>
        </Card>

        <SectionTitle
          right={
            <View style={styles.categoryActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => onChangeSettings({ ...settings, disabledCategoryIds: [] })}
                hitSlop={8}>
                <Text style={styles.link}>Tümü</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => onChangeSettings({ ...settings, disabledCategoryIds: CATEGORIES.map(c => c.id) })}
                hitSlop={8}>
                <Text style={styles.link}>Hiçbiri</Text>
              </Pressable>
            </View>
          }>
          KATEGORİLER
        </SectionTitle>
        <View style={styles.chips}>
          {CATEGORIES.map(category => {
            const selected = !settings.disabledCategoryIds.includes(category.id);
            return (
              <Pressable
                key={category.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={category.name}
                onPress={() => toggleCategory(category.id)}
                style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}>
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{category.name}</Text>
                <Text style={[styles.chipCount, selected && styles.chipCountSelected]}>
                  {category.locations.length}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.summary, enabledCount === 0 && styles.summaryWarning]}>
          {enabledCount === 0
            ? 'Başlamak için en az bir kategori seç.'
            : `${enabledCount} kategori, ${locationCount} mekân oyunda.`}
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Puan tablosu" variant="secondary" onPress={onShowScores} />
        <Button label="OYUNU BAŞLAT" onPress={onStart} disabled={enabledCount === 0} style={styles.startButton} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingBottom: 24 },
  hero: { paddingTop: 22, paddingBottom: 2 },
  title: { color: colors.accent, fontSize: 52, fontWeight: '900', letterSpacing: 10 },
  subtitle: { color: colors.muted, fontSize: 15, marginTop: 2 },
  playerCard: { paddingVertical: 4 },
  playerRow: { flexDirection: 'row', alignItems: 'center', minHeight: 54 },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  rowSpaced: { marginTop: 12, paddingTop: 12 },
  playerIndex: {
    width: 26,
    color: colors.muted,
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  playerInput: { flex: 1, minWidth: 0, color: colors.text, fontSize: 17, paddingVertical: 10, paddingHorizontal: 0 },
  removeButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  removeText: { color: colors.muted, fontSize: 16 },
  hidden: { opacity: 0 },
  pressed: { opacity: 0.6 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  settingText: { flex: 1 },
  settingLabel: { color: colors.text, fontSize: 16, fontWeight: '600' },
  settingHint: { color: colors.muted, fontSize: 13, marginTop: 2 },
  categoryActions: { flexDirection: 'row', gap: 18 },
  link: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  chipSelected: { backgroundColor: colors.surfaceHigh, borderColor: colors.accent },
  chipText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  chipTextSelected: { color: colors.text },
  chipCount: { color: colors.border, fontSize: 12, fontWeight: '700' },
  chipCountSelected: { color: colors.accent },
  summary: { color: colors.muted, fontSize: 13, marginTop: 12 },
  summaryWarning: { color: colors.spy },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  startButton: { flex: 1 },
});
