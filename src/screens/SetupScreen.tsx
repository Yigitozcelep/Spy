import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { CATEGORIES, GROUPS } from '../data/words';
import {
  MAX_PLAYERS,
  MAX_ROUND_MINUTES,
  MIN_PLAYERS,
  Player,
  Settings,
  displayName,
  maxSpyCount,
  newPlayerId,
  randomSpyRange,
} from '../game';
import { Avatar, Button, Card, FadeIn, Screen, SectionTitle, Stepper, colors } from '../ui';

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
  const disabled = settings.disabledCategoryIds;
  const enabledCategories = CATEGORIES.filter(c => !disabled.includes(c.id));
  const enabledCount = enabledCategories.length;
  const wordCount = enabledCategories.reduce((sum, c) => sum + c.words.length, 0);

  const setPlayerCount = (next: number) => {
    if (next > playerCount && playerCount < MAX_PLAYERS) {
      onChangePlayers([...players, { id: newPlayerId(), name: '', score: 0 }]);
    } else if (next < playerCount && playerCount > MIN_PLAYERS) {
      onChangePlayers(players.slice(0, next));
    }
  };

  const renamePlayer = (id: string, name: string) => {
    onChangePlayers(players.map(p => (p.id === id ? { ...p, name } : p)));
  };

  const removePlayer = (id: string) => {
    if (playerCount > MIN_PLAYERS) {
      onChangePlayers(players.filter(p => p.id !== id));
    }
  };

  const setDisabled = (ids: string[]) => onChangeSettings({ ...settings, disabledCategoryIds: ids });

  const toggleCategory = (id: string) => {
    setDisabled(disabled.includes(id) ? disabled.filter(x => x !== id) : [...disabled, id]);
  };

  /** Grubun tamamı açıksa hepsini kapatır, değilse hepsini açar. */
  const toggleGroup = (groupId: string) => {
    const ids = CATEGORIES.filter(c => c.groupId === groupId).map(c => c.id);
    const allOn = ids.every(id => !disabled.includes(id));
    setDisabled(allOn ? [...disabled, ...ids] : disabled.filter(id => !ids.includes(id)));
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FadeIn style={styles.hero}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroEmoji}>🕵️</Text>
          </View>
          <View style={styles.heroText}>
            <Text style={styles.title}>SPY</Text>
            <Text style={styles.subtitle}>Aranızda bir casus var. Gizli kelimeyi bilmeyen kim?</Text>
          </View>
        </FadeIn>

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
              <Avatar name={displayName(player, index)} index={index} size={34} />
              <TextInput
                value={player.name}
                onChangeText={text => renamePlayer(player.id, text)}
                placeholder={`Oyuncu ${index + 1}`}
                placeholderTextColor={colors.faint}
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
                accessibilityState={{ disabled: playerCount <= MIN_PLAYERS }}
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

        <SectionTitle>CASUSLAR</SectionTitle>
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
                  ? 'Casus kelimeyi görmez, yalnızca kategoriyi görür'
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
                accessibilityLabel="Tüm kategorileri seç"
                onPress={() => setDisabled([])}
                hitSlop={8}>
                <Text style={styles.link}>Tümü</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tüm kategorileri kaldır"
                onPress={() => setDisabled(CATEGORIES.map(c => c.id))}
                hitSlop={8}>
                <Text style={styles.link}>Hiçbiri</Text>
              </Pressable>
            </View>
          }>
          KATEGORİLER
        </SectionTitle>
        <Text style={[styles.summary, enabledCount === 0 && styles.summaryWarning]}>
          {enabledCount === 0
            ? 'Başlamak için en az bir kategori seç.'
            : `${enabledCount} kategori, ${wordCount} kelime oyunda.`}
        </Text>

        {GROUPS.map(group => {
          const categories = CATEGORIES.filter(c => c.groupId === group.id);
          const onCount = categories.filter(c => !disabled.includes(c.id)).length;
          const allOn = onCount === categories.length;
          return (
            <Card key={group.id} style={styles.groupCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${group.name} grubu`}
                onPress={() => toggleGroup(group.id)}
                style={({ pressed }) => [styles.groupHeader, pressed && styles.pressed]}>
                <Text style={styles.groupEmoji}>{group.emoji}</Text>
                <Text style={styles.groupName}>{group.name}</Text>
                <Text style={[styles.groupCount, onCount > 0 && styles.groupCountOn]}>
                  {onCount}/{categories.length}
                </Text>
                <View
                  style={[styles.checkbox, allOn && styles.checkboxOn, onCount > 0 && !allOn && styles.checkboxPartial]}>
                  <Text style={[styles.checkboxMark, !allOn && styles.checkboxMarkPartial]}>
                    {allOn ? '✓' : onCount > 0 ? '–' : ''}
                  </Text>
                </View>
              </Pressable>
              <View style={styles.chips}>
                {categories.map(category => {
                  const selected = !disabled.includes(category.id);
                  return (
                    <Pressable
                      key={category.id}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: selected }}
                      accessibilityLabel={category.name}
                      onPress={() => toggleCategory(category.id)}
                      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}>
                      <Text style={[styles.chipEmoji, !selected && styles.chipEmojiOff]}>{category.emoji}</Text>
                      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{category.name}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Puanlar" variant="secondary" onPress={onShowScores} />
        <Button label="OYUNU BAŞLAT" onPress={onStart} disabled={enabledCount === 0} style={styles.startButton} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingBottom: 24 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 22, paddingBottom: 2 },
  heroBadge: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: { fontSize: 40 },
  heroText: { flex: 1 },
  title: { color: colors.accent, fontSize: 46, fontWeight: '900', letterSpacing: 8, lineHeight: 52 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 19, marginTop: 2 },
  playerCard: { paddingVertical: 4 },
  playerRow: { flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 12 },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  rowSpaced: { marginTop: 12, paddingTop: 12 },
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
  summary: { color: colors.muted, fontSize: 13, marginBottom: 12 },
  summaryWarning: { color: colors.spy },
  groupCard: { marginBottom: 12 },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40, marginBottom: 10 },
  groupEmoji: { fontSize: 20 },
  groupName: { flex: 1, color: colors.text, fontSize: 17, fontWeight: '800' },
  groupCount: { color: colors.faint, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  groupCountOn: { color: colors.accent },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  checkboxPartial: { borderColor: colors.accent },
  checkboxMark: { color: colors.onAccent, fontSize: 15, fontWeight: '900', lineHeight: 18 },
  checkboxMarkPartial: { color: colors.accent },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  chipSelected: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipEmoji: { fontSize: 15 },
  chipEmojiOff: { opacity: 0.35 },
  chipText: { color: colors.faint, fontSize: 14, fontWeight: '600', flexShrink: 1 },
  chipTextSelected: { color: colors.text },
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
