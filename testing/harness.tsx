// Testler için küçük yardımcılar: uygulamayı bellekte çizer, metinleri okur, düğmelere basar.
import React from 'react';
import { BackHandler, Switch, Text, TextInput } from 'react-native';
import TestRenderer, { ReactTestInstance, ReactTestRenderer, act } from 'react-test-renderer';

function flatten(children: unknown): string {
  if (children === null || children === undefined || typeof children === 'boolean') {
    return '';
  }
  if (Array.isArray(children)) {
    return children.map(flatten).join('');
  }
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children);
  }
  return '';
}

export class Harness {
  constructor(private renderer: ReactTestRenderer) {}

  get root(): ReactTestInstance {
    return this.renderer.root;
  }

  /** Ekrandaki tüm metinler, çizim sırasıyla. */
  texts(): string[] {
    return this.root
      .findAllByType(Text)
      .map(node => flatten(node.props.children))
      .filter(text => text.length > 0);
  }

  has(text: string): boolean {
    return this.texts().includes(text);
  }

  count(text: string): number {
    return this.texts().filter(t => t === text).length;
  }

  /** Verilen metinden hemen sonra gelen metin (ör. "GİZLİ KELİME" etiketinin altındaki kelime). */
  textAfter(label: string): string {
    const all = this.texts();
    const index = all.indexOf(label);
    if (index < 0 || index + 1 >= all.length) {
      throw new Error(`"${label}" bulunamadı. Ekrandakiler: ${all.join(' | ')}`);
    }
    return all[index + 1];
  }

  private pressables(label: string): ReactTestInstance[] {
    // Pressable'ı tipinden değil, taşıdığı onPress özelliğinden tanırız.
    return this.root.findAll(node => {
      if (typeof node.props.onPress !== 'function' || typeof node.type === 'string') {
        return false;
      }
      if (node.parent && node.parent.props.onPress === node.props.onPress) {
        return false; // aynı düğmenin iç katmanı
      }
      if (node.props.accessibilityLabel === label) {
        return true;
      }
      return (
        node.props.accessibilityLabel === undefined &&
        node.findAllByType(Text).some(text => flatten(text.props.children) === label)
      );
    });
  }

  button(label: string): ReactTestInstance {
    const found = this.pressables(label);
    if (found.length === 0) {
      throw new Error(`"${label}" düğmesi bulunamadı. Ekrandakiler: ${this.texts().join(' | ')}`);
    }
    return found[0];
  }

  hasButton(label: string): boolean {
    return this.pressables(label).length > 0;
  }

  isDisabled(label: string): boolean {
    return this.button(label).props.disabled === true;
  }

  /** Gerçek dokunuş gibi: devre dışı düğmeye basmak hata verir. */
  press(label: string): void {
    const node = this.button(label);
    if (node.props.disabled) {
      throw new Error(`"${label}" düğmesi devre dışı`);
    }
    act(() => {
      node.props.onPress();
    });
  }

  /** Devre dışı olsa da olmasa da dokunmayı dener; devre dışıysa hiçbir şey olmaz. */
  tryPress(label: string): boolean {
    const node = this.button(label);
    if (node.props.disabled) {
      return false;
    }
    act(() => {
      node.props.onPress();
    });
    return true;
  }

  type(label: string, value: string): void {
    const input = this.root.findAllByType(TextInput).find(node => node.props.accessibilityLabel === label);
    if (!input) {
      throw new Error(`"${label}" metin kutusu bulunamadı`);
    }
    act(() => {
      input.props.onChangeText(value);
    });
  }

  inputValue(label: string): string {
    const input = this.root.findAllByType(TextInput).find(node => node.props.accessibilityLabel === label);
    if (!input) {
      throw new Error(`"${label}" metin kutusu bulunamadı`);
    }
    return input.props.value;
  }

  toggle(label: string, value: boolean): void {
    const node = this.root.findAllByType(Switch).find(sw => sw.props.accessibilityLabel === label);
    if (!node) {
      throw new Error(`"${label}" anahtarı bulunamadı`);
    }
    act(() => {
      node.props.onValueChange(value);
    });
  }

  switchValue(label: string): boolean {
    const node = this.root.findAllByType(Switch).find(sw => sw.props.accessibilityLabel === label);
    if (!node) {
      throw new Error(`"${label}" anahtarı bulunamadı`);
    }
    return node.props.value;
  }

  unmount(): void {
    act(() => {
      this.renderer.unmount();
    });
  }
}

const mounted: ReactTestRenderer[] = [];

export function render(element: React.ReactElement): Harness {
  let renderer: ReactTestRenderer | undefined;
  act(() => {
    renderer = TestRenderer.create(element);
  });
  mounted.push(renderer as ReactTestRenderer);
  return new Harness(renderer as ReactTestRenderer);
}

/** Test bitince ekranda kalan her şeyi kaldırır; böylece sayaçlar ve animasyonlar arkada çalışmaz. */
export function cleanup(): void {
  act(() => {
    while (mounted.length > 0) {
      (mounted.pop() as ReactTestRenderer).unmount();
    }
  });
}

/** Zamanı ilerletir (jest sahte zamanlayıcılarıyla) ve bekleyen çizimleri işler. */
export function advance(ms: number): void {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
}

type BackListener = Parameters<typeof BackHandler.addEventListener>[1];

/**
 * Android geri tuşunu taklit eder. `install()` çağrıldıktan sonra `press()`,
 * en son eklenen dinleyiciden başlayarak ilk "true" dönene kadar çağırır.
 * Hiçbiri sahiplenmezse false döner (gerçekte uygulamadan çıkılır).
 */
export const backButton = {
  listeners: [] as BackListener[],
  install(): void {
    this.listeners = [];
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
      this.listeners.push(handler);
      return {
        remove: () => {
          this.listeners = this.listeners.filter(l => l !== handler);
        },
      };
    });
  },
  press(): boolean {
    let handled = false;
    act(() => {
      for (const listener of [...this.listeners].reverse()) {
        if (listener({ type: 'hardwareBackPress', timeStamp: Date.now() } as Parameters<BackListener>[0])) {
          handled = true;
          break;
        }
      }
    });
    return handled;
  },
};
