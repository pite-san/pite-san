import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface CelebrationBurstProps {
  trigger: number;
  tone?: 'emerald' | 'amber';
}

const PARTICLES = Array.from({ length: 16 }, (_, index) => {
  const angle = (index / 16) * Math.PI * 2;
  const distance = 72 + (index % 4) * 18;
  return {
    id: index,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: 5 + (index % 3) * 2,
    isCoin: index % 3 === 0,
    delay: (index % 4) * 0.025,
    color:
      index % 4 === 0
        ? '#fbbf24'
        : index % 4 === 1
        ? '#34d399'
        : index % 4 === 2
        ? '#38bdf8'
        : '#a78bfa',
  };
});

export function CelebrationBurst({ trigger, tone = 'emerald' }: CelebrationBurstProps) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (trigger <= 0) return;
    setActive(true);
    const timer = window.setTimeout(() => setActive(false), 1050);
    return () => window.clearTimeout(timer);
  }, [trigger]);

  const ringColor = tone === 'amber' ? 'rgba(251, 191, 36, 0.55)' : 'rgba(52, 211, 153, 0.55)';
  const badgeColor =
    tone === 'amber'
      ? 'from-amber-400 to-orange-500'
      : 'from-emerald-400 to-teal-500';

  return (
    <div className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center overflow-hidden">
      <AnimatePresence>
        {active && (
          <motion.div
            key={trigger}
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative w-0 h-0"
          >
            {/* Expanding rings */}
            {[0, 1].map((ring) => (
              <motion.span
                key={ring}
                initial={{ width: 28, height: 28, opacity: 0.8, x: '-50%', y: '-50%' }}
                animate={{
                  width: 190 + ring * 70,
                  height: 190 + ring * 70,
                  opacity: 0,
                  x: '-50%',
                  y: '-50%',
                }}
                transition={{ duration: 0.8, delay: ring * 0.12, ease: 'easeOut' }}
                className="absolute left-0 top-0 rounded-full border-2"
                style={{ borderColor: ringColor }}
              />
            ))}

            {/* Radiating particles */}
            {PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{
                  x: p.x,
                  y: p.y + 24,
                  scale: [0, 1, 0.4],
                  opacity: [1, 1, 0],
                  rotate: p.id * 45,
                }}
                transition={{
                  duration: 0.85,
                  delay: p.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`absolute ${p.isCoin ? 'rounded-full' : 'rounded-sm'}`}
                style={{
                  width: p.isCoin ? p.size + 3 : p.size,
                  height: p.isCoin ? p.size + 3 : p.size * 1.5,
                  background: p.isCoin
                    ? 'radial-gradient(circle at 30% 30%, #fef3c7, #f59e0b 70%)'
                    : p.color,
                  boxShadow: p.isCoin
                    ? '0 0 0 1.5px rgba(245, 158, 11, 0.35)'
                    : undefined,
                }}
              />
            ))}

            {/* Center badge pulse */}
            <motion.div
              initial={{ scale: 0, rotate: -20, opacity: 0 }}
              animate={{
                scale: [0, 1.15, 1, 0.9],
                rotate: [0, 8, -4, 0],
                opacity: [0, 1, 1, 0],
              }}
              transition={{ duration: 0.95, ease: 'easeOut' }}
              className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-2xl bg-gradient-to-br ${badgeColor} text-white flex items-center justify-center shadow-xl`}
            >
              <Sparkles className="w-7 h-7" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
