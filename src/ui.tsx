import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const colors = {
  bg: '#0F1115',
  surface: '#1A1D24',
  surfaceHigh: '#252A35',
  border: '#313745',
  text: '#F2F3F5',
  muted: '#9AA1AE',
  accent: '#F5B83D',
  onAccent: '#1B1503',
  spy: '#EF4444',
  spyDark: '#3A1518',
  good: '#34C77B',
  goodDark: '#12301F',
};

export function Screen({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <SafeAreaView style={[styles.screen, style]}>{children}</SafeAreaView>;
}

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
  big = false,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  big?: boolean;
}) {
  const textStyle: TextStyle[] = [styles.buttonText];
  if (variant === 'primary') {
    textStyle.push({ color: colors.onAccent });
  } else if (variant === 'danger') {
    textStyle.push({ color: '#FFFFFF' });
  } else if (variant === 'ghost') {
    textStyle.push({ color: colors.muted });
  }
  if (big) {
    textStyle.push({ fontSize: 18 });
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        big && styles.buttonBig,
        buttonVariants[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      <Text style={textStyle}>{label}</Text>
    </Pressable>
  );
}

export function Stepper({
  value,
  label,
  onChange,
  min,
  max,
  disabled = false,
  name,
}: {
  value: number;
  /** Sayı yerine gösterilecek metin (ör. "Süresiz"). */
  label?: string;
  onChange: (next: number) => void;
  min: number;
  max: number;
  disabled?: boolean;
  /** Erişilebilirlik etiketleri için: "Oyuncu sayısı" gibi. */
  name: string;
}) {
  const canDec = !disabled && value > min;
  const canInc = !disabled && value < max;
  return (
    <View style={[styles.stepper, disabled && styles.disabled]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name} azalt`}
        disabled={!canDec}
        onPress={() => onChange(value - 1)}
        hitSlop={6}
        style={({ pressed }) => [styles.stepButton, pressed && styles.pressed, !canDec && styles.stepDisabled]}>
        <Text style={styles.stepButtonText}>−</Text>
      </Pressable>
      <Text style={styles.stepValue}>{label ?? String(value)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name} artır`}
        disabled={!canInc}
        onPress={() => onChange(value + 1)}
        hitSlop={6}
        style={({ pressed }) => [styles.stepButton, pressed && styles.pressed, !canInc && styles.stepDisabled]}>
        <Text style={styles.stepButtonText}>+</Text>
      </Pressable>
    </View>
  );
}

export function SectionTitle({ children, right }: { children: string; right?: React.ReactNode }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {right}
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** Tüm ekranı kaplayan basit onay penceresi. */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Vazgeç',
  danger = false,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!visible) {
    return null;
  }
  return (
    <View style={styles.dialogBackdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel="Pencereyi kapat" />
      <View style={styles.dialog}>
        <Text style={styles.dialogTitle}>{title}</Text>
        {message ? <Text style={styles.dialogMessage}>{message}</Text> : null}
        <View style={styles.dialogButtons}>
          <Button label={cancelLabel} variant="secondary" onPress={onCancel} style={styles.flex} />
          <Button
            label={confirmLabel}
            variant={danger ? 'danger' : 'primary'}
            onPress={onConfirm}
            style={styles.flex}
          />
        </View>
      </View>
    </View>
  );
}

const buttonVariants = StyleSheet.create({
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.surfaceHigh, borderWidth: 1, borderColor: colors.border },
  danger: { backgroundColor: colors.spy },
  ghost: { backgroundColor: 'transparent' },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.bg },
  button: {
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonBig: { minHeight: 58, borderRadius: 16 },
  buttonText: { color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  stepButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisabled: { opacity: 0.35 },
  stepButtonText: { color: colors.text, fontSize: 24, fontWeight: '600', lineHeight: 28 },
  stepValue: {
    minWidth: 72,
    textAlign: 'center',
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 26,
    marginBottom: 10,
    minHeight: 30,
  },
  sectionTitle: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  dialogBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  dialogTitle: { color: colors.text, fontSize: 20, fontWeight: '800' },
  dialogMessage: { color: colors.muted, fontSize: 15, lineHeight: 21, marginTop: 8 },
  dialogButtons: { flexDirection: 'row', gap: 10, marginTop: 20 },
});
