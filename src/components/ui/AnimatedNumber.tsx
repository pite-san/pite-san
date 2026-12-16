import { useEffect, useRef, useState } from 'react';
import { animate, motion, useAnimation } from 'framer-motion';
import { CurrencyCode } from '../../types/finance';
import { formatCurrency } from '../../utils/currency';

interface AnimatedNumberProps {
  value: number;
  currency: CurrencyCode;
  showPlus?: boolean;
  className?: string;
}

export function AnimatedNumber({
  value,
  currency,
  showPlus = false,
  className = '',
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);
  const pulseControls = useAnimation();

  useEffect(() => {
    const from = prevValueRef.current;
    const to = value;

    if (Math.abs(from - to) < 0.0001) {
      setDisplayValue(to);
      prevValueRef.current = to;
      return;
    }

    const controls = animate(from, to, {
      type: 'spring',
      stiffness: 180,
      damping: 20,
      mass: 0.65,
      onUpdate: (latest) => {
        setDisplayValue(latest);
      },
      onComplete: () => {
        setDisplayValue(to);
        prevValueRef.current = to;
      },
    });

    prevValueRef.current = to;

    // Subtle celebratory pulse whenever the balance changes.
    void pulseControls.start({
      scale: [1, 1.035, 1],
      transition: { duration: 0.45, ease: 'easeOut' },
    });

    return () => controls.stop();
  }, [value, pulseControls]);

  return (
    <motion.span
      animate={pulseControls}
      style={{ display: 'inline-block', transformOrigin: 'left center' }}
      className={`tabular-nums ${className}`}
    >
      {formatCurrency(displayValue, currency, { showPlus })}
    </motion.span>
  );
}
