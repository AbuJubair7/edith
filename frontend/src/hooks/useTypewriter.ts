import { useEffect, useRef } from 'react';

/**
 * Streams `fullText` character by character into `onTick`,
 * calling `onDone` when complete.
 */
export function useTypewriter(
  fullText: string,
  active: boolean,
  onTick: (partial: string) => void,
  onDone: () => void,
  speed = 18 // ms per character
) {
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!active || !fullText) return;

    indexRef.current = 0;

    const tick = () => {
      indexRef.current += 1;
      const partial = fullText.slice(0, indexRef.current);
      onTick(partial);

      if (indexRef.current < fullText.length) {
        timerRef.current = setTimeout(tick, speed);
      } else {
        onDone();
      }
    };

    timerRef.current = setTimeout(tick, speed);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullText, active]);
}
