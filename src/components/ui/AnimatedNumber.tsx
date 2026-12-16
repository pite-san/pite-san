import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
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
      stiffness: 140,
      damping: 22,
      mass: 0.7,
      onUpdate: (latest) => {
        setDisplayValue(latest);
      },
      onComplete: () => {
        setDisplayValue(to);
        prevValueRef.current = to;
      },
    });

    prevValueRef.current = to;
    return () => controls.stop();
  }, [value]);

  return (
    <span className={`tabular-nums ${className}`}>
      {formatCurrency(displayValue, currency, { showPlus })}
    </span>
  );
}
