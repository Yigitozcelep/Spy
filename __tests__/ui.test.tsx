import React from 'react';
import { formatTime } from '../src/screens/PlayScreen';
import { AVATAR_COLORS, Button, ConfirmDialog, Stepper, avatarColor, initialOf } from '../src/ui';
import { render } from '../testing/harness';

describe('yardımcılar', () => {
  test('baş harf Türkçe kurallarıyla büyütülür', () => {
    expect(initialOf('ali')).toBe('A');
    expect(initialOf('  ışık')).toBe('I');
    expect(initialOf('irem')).toBe('İ');
    expect(initialOf('İbrahim')).toBe('İ');
    expect(initialOf('çağla')).toBe('Ç');
    expect(initialOf('şule')).toBe('Ş');
    expect(initialOf('Oyuncu 3')).toBe('O');
    expect(initialOf('')).toBe('?');
    expect(initialOf('😀x')).toBe('😀');
  });

  test('avatar renkleri sırayla döner', () => {
    expect(avatarColor(0)).toBe(AVATAR_COLORS[0]);
    expect(avatarColor(AVATAR_COLORS.length)).toBe(AVATAR_COLORS[0]);
    expect(avatarColor(AVATAR_COLORS.length + 3)).toBe(AVATAR_COLORS[3]);
    expect(avatarColor(-1)).toBe(AVATAR_COLORS[AVATAR_COLORS.length - 1]);
  });

  test('süre dakika:saniye olarak yazılır ve yukarı yuvarlanır', () => {
    expect(formatTime(8 * 60_000)).toBe('08:00');
    expect(formatTime(60_000)).toBe('01:00');
    expect(formatTime(59_999)).toBe('01:00');
    expect(formatTime(59_000)).toBe('00:59');
    expect(formatTime(1)).toBe('00:01');
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(-500)).toBe('00:00');
    expect(formatTime(30 * 60_000)).toBe('30:00');
  });
});

describe('Button', () => {
  test('basınca çalışır, devre dışıyken basılamaz', () => {
    const onPress = jest.fn();
    const ui = render(<Button label="Tamam" onPress={onPress} />);
    ui.press('Tamam');
    expect(onPress).toHaveBeenCalledTimes(1);

    const off = render(<Button label="Tamam" onPress={onPress} disabled />);
    expect(off.isDisabled('Tamam')).toBe(true);
    expect(off.tryPress('Tamam')).toBe(false);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('Stepper', () => {
  test('alt ve üst sınırda ilgili düğme kapanır', () => {
    const onChange = jest.fn();
    const low = render(<Stepper name="Sayı" value={3} min={3} max={5} onChange={onChange} />);
    expect(low.isDisabled('Sayı azalt')).toBe(true);
    low.press('Sayı artır');
    expect(onChange).toHaveBeenLastCalledWith(4);

    const high = render(<Stepper name="Sayı" value={5} min={3} max={5} onChange={onChange} />);
    expect(high.isDisabled('Sayı artır')).toBe(true);
    high.press('Sayı azalt');
    expect(onChange).toHaveBeenLastCalledWith(4);
  });

  test('devre dışıyken iki düğme de kapalıdır ve özel etiket gösterilir', () => {
    const ui = render(<Stepper name="Sayı" value={2} label="?" min={1} max={5} disabled onChange={jest.fn()} />);
    expect(ui.isDisabled('Sayı azalt')).toBe(true);
    expect(ui.isDisabled('Sayı artır')).toBe(true);
    expect(ui.has('?')).toBe(true);
    expect(ui.has('2')).toBe(false);
  });
});

describe('ConfirmDialog', () => {
  const props = { title: 'Emin misin?', message: 'Geri alınamaz.', confirmLabel: 'Evet' };

  test('görünmezken hiçbir şey çizmez', () => {
    const ui = render(<ConfirmDialog {...props} visible={false} onConfirm={jest.fn()} onCancel={jest.fn()} />);
    expect(ui.texts()).toEqual([]);
  });

  test('onay, vazgeç ve arka plana dokunma doğru geri çağrıyı tetikler', () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    const ui = render(<ConfirmDialog {...props} visible onConfirm={onConfirm} onCancel={onCancel} />);
    expect(ui.has('Emin misin?')).toBe(true);
    expect(ui.has('Geri alınamaz.')).toBe(true);
    ui.press('Evet');
    expect(onConfirm).toHaveBeenCalledTimes(1);
    ui.press('Vazgeç');
    ui.press('Pencereyi kapat');
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});
