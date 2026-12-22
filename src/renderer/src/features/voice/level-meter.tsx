import { Mic } from 'lucide-react';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useAppearance } from '@/lib/appearance';
import { onMicLevel } from './use-microphone';

const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
const subscribeReduce = (changed: () => void) => {
  reduceQuery.addEventListener('change', changed);
  return () => reduceQuery.removeEventListener('change', changed);
};

/** Reduce motion is on, in Settings or in the system. */
export function useReducedMotion(): boolean {
  const system = useSyncExternalStore(subscribeReduce, () => reduceQuery.matches);
  return useAppearance().settings.reduce_motion || system;
}

/** How tall each bar is, against the level: the middle one moves most. */
const WEIGHTS = [0.6, 1, 0.75];
/** Speech is far from full scale: this level fills the meter. */
const FULL = 0.2;

/**
 * The microphone's level as three small bars that move with the voice, or the microphone icon
 * when motion is reduced. Decorative: the button's text says Voice mode is on.
 */
export function LevelMeter() {
  const reduced = useReducedMotion();
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (reduced) return;
    // The level changes 15 times a second: styles change directly, without rendering again.
    return onMicLevel((level) => {
      const share = Math.min(1, level / FULL);
      bars.current.forEach((bar, index) => {
        if (bar) bar.style.transform = `scaleY(${0.25 + 0.75 * share * WEIGHTS[index]!})`;
      });
    });
  }, [reduced]);

  if (reduced) return <Mic aria-hidden="true" className="size-5 shrink-0" />;
  return (
    <span
      aria-hidden="true"
      data-testid="level-meter"
      className="flex h-5 w-5 items-center justify-center gap-0.5"
    >
      {WEIGHTS.map((_, index) => (
        <span
          key={index}
          ref={(element) => {
            bars.current[index] = element;
          }}
          style={{ transform: 'scaleY(0.25)' }}
          className="h-full w-1 origin-center rounded-full bg-current transition-transform duration-75"
        />
      ))}
    </span>
  );
}
