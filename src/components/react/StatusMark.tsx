import { useMemo } from 'preact/hooks';

const BUTTERFLY_PATH =
  'M12 9C9 2 3 0 1.5 2.5S4 10 9 10.5C4 12 3 16 5.5 17S11 14 12 10c1 4 4 8 6.5 7s1.5-5-3.5-6.5c5-.5 9-5.5 7.5-8S15 2 12 9z';

/**
 * The done / failed mark, using the smooth Dompet butterfly brand mark.
 *
 * aria-hidden throughout. The live region in the runner already announces
 * the outcome in words, and a screen reader does not need it twice.
 */
export default function StatusMark({ kind }: { kind: 'done' | 'error' }) {
  if (kind === 'error') {
    return (
      <span className="nera-shake grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-err-subtle text-err" aria-hidden="true">
        <svg className="h-5 w-6" viewBox="0 0 24 18" fill="currentColor">
          <path d={BUTTERFLY_PATH} />
        </svg>
      </span>
    );
  }
  return (
    <span className="nera-pop flap g-chip grid h-9 w-9 shrink-0 place-items-center rounded-lg" aria-hidden="true">
      <svg className="h-5 w-6" viewBox="0 0 24 18" fill="currentColor">
        <path d={BUTTERFLY_PATH} />
      </svg>
    </span>
  );
}

/** The finale's petals, one pass across the finished panel. */
export function Petals({ count = 14 }: { count?: number }) {
  const petals = useMemo(
    () => Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      duration: 0.9 + Math.random() * 0.9,
      delay: Math.random() * 0.5,
      fall: 90 + Math.random() * 120,
    })),
    [count],
  );
  return (
    <span className="nera-petals" aria-hidden="true">
      {petals.map((p, i) => (
        <i
          key={i}
          className="nera-petal"
          style={{ left: `${p.left}%`, animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s`, ['--fall' as string]: `${p.fall}px` }}
        />
      ))}
    </span>
  );
}
