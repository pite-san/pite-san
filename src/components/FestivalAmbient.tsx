import { CSSProperties, useMemo } from 'react';

export type FestivalKind =
  | 'christmas'
  | 'newyear'
  | 'independence'
  | 'cny'
  | 'thingyan'
  | 'martyrs'
  | 'thadingyut'
  | 'tazaungdaing';

interface FestivalAmbientProps {
  enabled: boolean;
}

/* ------------------------------------------------------------------
   Date helpers — all comparisons use local calendar days.
   ------------------------------------------------------------------ */

const LUNAR_ANCHORS: Record<'cny' | 'thadingyut' | 'tazaungdaing', string[]> = {
  // Chinese New Year day (lunar window around it).
  cny: [
    '2024-02-10',
    '2025-01-29',
    '2026-02-17',
    '2027-02-06',
    '2028-01-26',
    '2029-02-13',
    '2030-02-03',
    '2031-01-23',
    '2032-02-11',
    '2033-01-31',
    '2034-02-19',
    '2035-02-08',
    '2036-01-28',
    '2037-02-15',
  ],
  // Thadingyut full moon day.
  thadingyut: [
    '2024-10-17',
    '2025-10-06',
    '2026-10-25',
    '2027-10-15',
    '2028-10-03',
    '2029-10-22',
    '2030-10-11',
    '2031-10-01',
    '2032-10-19',
    '2033-10-08',
    '2034-10-27',
    '2035-10-16',
  ],
  // Tazaungdaing full moon day.
  tazaungdaing: [
    '2024-11-15',
    '2025-11-05',
    '2026-11-24',
    '2027-11-13',
    '2028-11-02',
    '2029-11-21',
    '2030-11-10',
    '2031-10-30',
    '2032-11-17',
    '2033-11-06',
    '2034-11-25',
    '2035-11-14',
  ],
};

function startOfLocalDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function withinAnchorWindow(
  date: Date,
  anchors: string[],
  daysBefore: number,
  daysAfter: number
): boolean {
  const today = startOfLocalDay(date);
  const dayMs = 86_400_000;
  for (const anchor of anchors) {
    const [y, m, d] = anchor.split('-').map(Number);
    const anchorMs = new Date(y, m - 1, d).getTime();
    const deltaDays = (today - anchorMs) / dayMs;
    if (deltaDays >= -daysBefore && deltaDays <= daysAfter) return true;
  }
  return false;
}

export function getActiveFestival(date: Date = new Date()): FestivalKind | null {
  const month = date.getMonth() + 1; // 1-12
  const day = date.getDate();

  // Christmas — Dec 20–26
  if (month === 12 && day >= 20 && day <= 26) return 'christmas';

  // New Year — Dec 30–Jan 2
  if ((month === 12 && day >= 30) || (month === 1 && day <= 2)) return 'newyear';

  // Independence Day — Jan 4
  if (month === 1 && day === 4) return 'independence';

  // Chinese New Year — Jan/Feb lunar window
  if (month === 1 || month === 2) {
    if (withinAnchorWindow(date, LUNAR_ANCHORS.cny, 1, 6)) return 'cny';
  }

  // Thingyan — Apr 12–17
  if (month === 4 && day >= 12 && day <= 17) return 'thingyan';

  // Martyrs' Day — Jul 19
  if (month === 7 && day === 19) return 'martyrs';

  // Thadingyut — Oct full moon window
  if (month === 10 || month === 11) {
    if (withinAnchorWindow(date, LUNAR_ANCHORS.thadingyut, 3, 3)) return 'thadingyut';
  }

  // Tazaungdaing — Nov full moon window
  if (month === 10 || month === 11 || month === 12) {
    if (withinAnchorWindow(date, LUNAR_ANCHORS.tazaungdaing, 3, 3)) return 'tazaungdaing';
  }

  return null;
}

/* ------------------------------------------------------------------
   Deterministic particle layouts (10–18 elements max per festival)
   ------------------------------------------------------------------ */

interface ParticleSpec {
  left: number;
  top: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  opacity: number;
  color?: string;
}

function makeParticles(
  count: number,
  seed: number,
  build: (index: number, rnd: (shift: number) => number) => ParticleSpec
): ParticleSpec[] {
  const rnd = (shift: number) => {
    const value = Math.sin((seed + index * 17 + shift * 31) * 12.9898) * 43758.5453;
    return value - Math.floor(value);
  };
  let index = 0;
  return Array.from({ length: count }, () => {
    const spec = build(index, rnd);
    index += 1;
    return spec;
  });
}

const FESTIVAL_PARTICLES: Record<FestivalKind, ParticleSpec[]> = {
  christmas: makeParticles(16, 1, (_, r) => ({
    left: 4 + r(1) * 92,
    top: 0,
    size: 4 + r(2) * 5,
    delay: -r(3) * 16,
    duration: 12 + r(4) * 10,
    drift: (r(5) - 0.5) * 120,
    opacity: 0.28 + r(6) * 0.34,
  })),
  newyear: makeParticles(14, 2, (i, r) => ({
    left: 5 + r(1) * 90,
    top: 8 + r(2) * 84,
    size: 3 + r(3) * 5,
    delay: -r(4) * 9,
    duration: 8 + r(5) * 7,
    drift: (r(6) - 0.5) * 80,
    opacity: 0.3 + r(7) * 0.35,
    color: i % 3 === 0 ? '#fff3c4' : i % 3 === 1 ? '#f4d78a' : '#e8c06a',
  })),
  independence: makeParticles(15, 3, (i, r) => ({
    left: 4 + r(1) * 92,
    top: 6 + r(2) * 84,
    size: 3 + r(3) * 4.5,
    delay: -r(4) * 11,
    duration: 11 + r(5) * 8,
    drift: (r(6) - 0.5) * 70,
    opacity: 0.18 + r(7) * 0.22,
    color: i % 3 === 0 ? '#e6c84a' : i % 3 === 1 ? '#6fae5c' : '#d95c5c',
  })),
  cny: makeParticles(13, 4, (i, r) => ({
    left: 5 + r(1) * 90,
    top: 12 + r(2) * 86,
    size: 5 + r(3) * 7,
    delay: -r(4) * 13,
    duration: 12 + r(5) * 9,
    drift: (r(6) - 0.5) * 65,
    opacity: 0.28 + r(7) * 0.3,
    color: i % 3 === 0 ? '#e8a33d' : i % 3 === 1 ? '#d9614c' : '#f0bd5e',
  })),
  thingyan: makeParticles(16, 5, (_, r) => ({
    left: 3 + r(1) * 94,
    top: 0,
    size: 3.5 + r(2) * 3.5,
    delay: -r(3) * 8,
    duration: 4.5 + r(4) * 3.5,
    drift: (r(5) - 0.5) * 34,
    opacity: 0.22 + r(7) * 0.28,
  })),
  martyrs: makeParticles(10, 6, (i, r) => ({
    left: 6 + r(1) * 88,
    top: 10 + r(2) * 78,
    size: 26 + r(3) * 34,
    delay: -r(4) * 7,
    duration: 6.5 + r(5) * 3.5,
    drift: (r(6) - 0.5) * 12,
    opacity: 0.12 + r(7) * 0.12,
    color: i % 2 === 0 ? '#fffdf5' : '#fff7e2',
  })),
  thadingyut: makeParticles(12, 7, (i, r) => ({
    left: 5 + r(1) * 90,
    top: 25 + r(2) * 78,
    size: 7 + r(3) * 9,
    delay: -r(4) * 15,
    duration: 15 + r(5) * 10,
    drift: (r(6) - 0.5) * 55,
    opacity: 0.26 + r(7) * 0.26,
    color: i % 2 === 0 ? '#f6b85c' : '#f9ce86',
  })),
  tazaungdaing: makeParticles(17, 8, (i, r) => ({
    left: 4 + r(1) * 92,
    top: 6 + r(2) * 86,
    size: 2.5 + r(3) * 3.5,
    delay: -r(4) * 10,
    duration: 5 + r(5) * 6,
    drift: (r(6) - 0.5) * 36,
    opacity: 0.3 + r(7) * 0.4,
    color: i % 3 === 0 ? '#fde9a8' : i % 3 === 1 ? '#f7d06b' : '#fff6cf',
  })),
};

function particleStyle(
  festival: FestivalKind,
  spec: ParticleSpec,
  index: number
): CSSProperties {
  const height = festival === 'thingyan' ? spec.size * 4.5 : spec.size;
  return {
    left: `${spec.left}%`,
    top: `${spec.top}%`,
    width: `${spec.size}px`,
    height: `${height}px`,
    opacity: spec.opacity,
    animationDelay: `${spec.delay}s`,
    animationDuration: `${spec.duration}s`,
    ['--drift' as string]: `${spec.drift}px`,
    ['--i' as string]: String(index),
    ...(spec.color ? { ['--particle-color' as string]: spec.color } : {}),
  } as CSSProperties;
}

export function FestivalAmbient({ enabled }: FestivalAmbientProps) {
  const festival = useMemo(() => getActiveFestival(new Date()), []);

  if (!enabled || !festival) return null;
  const particles = FESTIVAL_PARTICLES[festival];

  return (
    <div
      className={`festival-ambient festival-ambient--${festival}`}
      aria-hidden="true"
      data-festival={festival}
    >
      {particles.map((spec, index) => (
        <span
          key={`${festival}-${index}`}
          className="festival-particle"
          style={particleStyle(festival, spec, index)}
        />
      ))}
    </div>
  );
}

export default FestivalAmbient;
