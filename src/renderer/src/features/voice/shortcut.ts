/** Electron accelerators as each system names its keys ("⇧⌘V" on a Mac, "Ctrl+Shift+V" elsewhere). */

export type System = 'mac' | 'windows' | 'linux';

/** The system Alex runs on, from the page's own user agent. */
export function currentSystem(agent = navigator.userAgent): System {
  if (/Mac/.test(agent)) return 'mac';
  if (/Windows/.test(agent)) return 'windows';
  return 'linux';
}

type Modifier = 'control' | 'alt' | 'shift' | 'super' | 'command';

const MODIFIER: Record<string, (system: System) => Modifier> = {
  Command: () => 'command',
  Cmd: () => 'command',
  Control: () => 'control',
  Ctrl: () => 'control',
  CommandOrControl: (system) => (system === 'mac' ? 'command' : 'control'),
  CmdOrCtrl: (system) => (system === 'mac' ? 'command' : 'control'),
  Alt: () => 'alt',
  Option: () => 'alt',
  AltGr: () => 'alt',
  Shift: () => 'shift',
  Super: (system) => (system === 'mac' ? 'command' : 'super'),
  Meta: (system) => (system === 'mac' ? 'command' : 'super'),
};

/** A Mac lists modifiers in this order, as its menus do. */
const MAC_ORDER: Modifier[] = ['control', 'alt', 'shift', 'command'];
const MAC: Record<Modifier, string> = {
  control: '⌃',
  alt: '⌥',
  shift: '⇧',
  command: '⌘',
  super: '⌘',
};
const PC: Record<System, Record<Modifier, string>> = {
  mac: MAC,
  windows: { control: 'Ctrl', alt: 'Alt', shift: 'Shift', super: 'Win', command: 'Win' },
  linux: { control: 'Ctrl', alt: 'Alt', shift: 'Shift', super: 'Super', command: 'Super' },
};

export function formatShortcut(accelerator: string, system: System): string {
  const parts = accelerator.split('+');
  const key = parts.pop() ?? '';
  const named = key === 'Plus' ? '+' : key;
  const modifiers = parts.flatMap((part) => {
    const modifier = MODIFIER[part];
    return modifier ? [modifier(system)] : [];
  });
  if (system === 'mac') {
    const sorted = MAC_ORDER.filter((modifier) => modifiers.includes(modifier));
    return `${sorted.map((modifier) => MAC[modifier]).join('')}${named}`;
  }
  return [...modifiers.map((modifier) => PC[system][modifier]), named].join('+');
}

/** Accelerator key names whose `KeyboardEvent.key` is spelled otherwise. */
const KEY_NAMES: Record<string, string[]> = {
  Space: [' '],
  Return: ['Enter'],
  Enter: ['Enter'],
  Esc: ['Escape'],
  Escape: ['Escape'],
  Up: ['ArrowUp'],
  Down: ['ArrowDown'],
  Left: ['ArrowLeft'],
  Right: ['ArrowRight'],
  Plus: ['+'],
  Backspace: ['Backspace'],
  Delete: ['Delete'],
  Tab: ['Tab'],
};

/** Whether `event`'s key is the accelerator's key, whatever modifiers are down. */
export function matchesAcceleratorKey(accelerator: string, event: KeyboardEvent): boolean {
  const key = accelerator.split('+').pop() ?? '';
  const names = KEY_NAMES[key] ?? [key];
  if (names.includes(event.key)) return true;
  // Letters and digits by their place, so Shift or another keyboard layout doesn't matter.
  if (/^[A-Z]$/i.test(key)) return event.code === `Key${key.toUpperCase()}`;
  if (/^[0-9]$/.test(key)) return event.code === `Digit${key}`;
  return event.code === key;
}

/** Whether a key press is exactly the accelerator: its key, with its modifiers and no others. */
export function matchesAccelerator(
  accelerator: string,
  event: KeyboardEvent,
  system: System,
): boolean {
  const parts = accelerator.split('+');
  parts.pop();
  const wanted = new Set(parts.map((part) => MODIFIER[part]?.(system)));
  const meta = system === 'mac' ? 'command' : 'super';
  const down: [boolean, Modifier][] = [
    [event.ctrlKey, 'control'],
    [event.altKey, 'alt'],
    [event.shiftKey, 'shift'],
    [event.metaKey, meta],
  ];
  return (
    down.every(([pressed, modifier]) => pressed === wanted.has(modifier)) &&
    matchesAcceleratorKey(accelerator, event)
  );
}
