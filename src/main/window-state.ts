import { readFileSync, writeFileSync } from 'node:fs';
import type { BrowserWindow, Rectangle } from 'electron';
import { z } from 'zod';

export const MIN_SIZE = { width: 960, height: 640 };
const DEFAULT_SIZE = { width: 1280, height: 800 };
/** This much of the title bar must be on screen, or the window can't be dragged back. */
const REACHABLE = { width: 120, height: 32 };

const stateSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  maximized: z.boolean(),
});

type Placement = { width: number; height: number; x?: number; y?: number };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Where to open the window. Leaving out x and y lets the system center it. */
export function placeWindow(saved: unknown, workAreas: readonly Rectangle[]): Placement {
  const state = stateSchema.safeParse(saved);
  if (!state.success) return { ...DEFAULT_SIZE };
  const { x, y, width, height } = state.data;

  const screen = workAreas.find(
    (area) =>
      y >= area.y &&
      y + REACHABLE.height <= area.y + area.height &&
      Math.min(x + width, area.x + area.width) - Math.max(x, area.x) >= REACHABLE.width,
  );
  const room = screen ?? workAreas[0] ?? { ...DEFAULT_SIZE };
  const size = {
    width: clamp(width, MIN_SIZE.width, Math.max(MIN_SIZE.width, room.width)),
    height: clamp(height, MIN_SIZE.height, Math.max(MIN_SIZE.height, room.height)),
  };
  return screen ? { x, y, ...size } : size;
}

export function readWindowState(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return undefined;
  }
}

export function wasMaximized(saved: unknown): boolean {
  const state = stateSchema.safeParse(saved);
  return state.success && state.data.maximized;
}

/** Saves the window's place when it closes. */
export function rememberWindow(window: BrowserWindow, file: string): void {
  window.on('close', () => {
    const state = { ...window.getNormalBounds(), maximized: window.isMaximized() };
    try {
      writeFileSync(file, JSON.stringify(state));
    } catch {
      // Losing the window position is harmless.
    }
  });
}
