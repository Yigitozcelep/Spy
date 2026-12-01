import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const colors = {
  bg: '#0E1014',
  surface: '#181B22',
  surfaceHigh: '#232834',
  border: '#2F3543',
  text: '#F4F5F7',
  muted: '#9AA1AE',
  faint: '#5E6676',
  accent: '#F5B83D',
  accentSoft: '#3A2E10',
  onAccent: '#1B1503',
  spy: '#F0524F',
  spyDark: '#3A1518',
  good: '#34C77B',
  goodDark: '#12301F',
};

/** Oyunculara sırayla verilen avatar renkleri. */
export const AVATAR_COLORS = ['#F5B83D', '#5B9DF9', '#34C77B', '#EF6A6A', '#B48CF2', '#3CC8C8', '#F28B4B', '#E879B9'];

export function avatarColor(index: number): string {
  return AVATAR_COLORS[((index % AVATAR_COLORS.length) + AVATAR_COLORS.length) % AVATAR_COLORS.length];
}

/** İsmin baş harfi (Türkçe büyük harf kurallarıyla). */
export function initialOf(name: string): string {
  const first = Array.from(name.trim())[0] ?? '?';
  if (first === 'i') {
    return 'İ';
  }
  if (first === 'ı') {
    return 'I';
  }
  return first.toUpperCase();
}

export function Screen({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <SafeAreaView style={[styles.screen, style]}>{children}</SafeAreaView>;
}

/** Ekrana gelirken hafifçe belirip yukarı kayan sarmalayıcı. */
export function FadeIn({
  children,
  style,
  delay = 0,
  pop = false,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  /** Kayma yerine hafif büyüme efekti (rol kartı için). */
  pop?: boolean;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 280,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, delay]);
  const transform = pop
    ? [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }]
    : [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }];
  return <Animated.View style={[style, { opacity: progress, transform }]}>{children}</Animated.View>;
}

export function Avatar({ name, index, size = 36, dimmed = false }: { name: string; index: number; size?: number; dimmed?: boolean }) {
  const color = avatarColor(index);
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: dimmed ? colors.surfaceHigh : color },
      ]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.44, color: dimmed ? colors.faint : colors.onAccent }]}>
        {initialOf(name)}
      </Text>
    </View>
  );
}

export function ProgressBar({ value, color = colors.accent }: { value: number; color?: string }) {
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <View style={styles.progressTrack} accessibilityRole="progressbar">
      <View style={[styles.progressFill, { width: `${clamped * 100}%`, backgroundColor: color }]} />
    </View>
  );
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
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      android_ripple={variant === 'ghost' ? undefined : { color: 'rgba(255,255,255,0.18)' }}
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
        accessibilityState={{ disabled: !canDec }}
        disabled={!canDec}
        onPress={() => onChange(value - 1)}
        hitSlop={6}
        style={({ pressed }) => [styles.stepButton, pressed && styles.pressed, !canDec && styles.stepDisabled]}>
        <Text style={styles.stepButtonText}>−</Text>
      </Pressable>
      <Text style={styles.stepValue} accessibilityLabel={`${name}: ${label ?? value}`}>
        {label ?? String(value)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name} artır`}
        accessibilityState={{ disabled: !canInc }}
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
      <FadeIn pop style={styles.dialog}>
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
      </FadeIn>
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
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800' },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceHigh, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  button: {
    minHeight: 50,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  buttonBig: { minHeight: 60, borderRadius: 18 },
  buttonText: { color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  stepButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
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
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 10,
    minHeight: 30,
  },
  sectionTitle: { color: colors.muted, fontSize: 13, fontWeight: '800', letterSpacing: 1.4 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  dialogBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.74)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  dialogTitle: { color: colors.text, fontSize: 20, fontWeight: '800' },
  dialogMessage: { color: colors.muted, fontSize: 15, lineHeight: 21, marginTop: 8 },
  dialogButtons: { flexDirection: 'row', gap: 10, marginTop: 20 },
});
