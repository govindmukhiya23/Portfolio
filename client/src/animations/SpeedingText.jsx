import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export default function SpeedingText({ value, duration = 900, suffix = '', className = '' }) {
  const isNumeric = typeof value === 'number' && Number.isFinite(value);
  const [display, setDisplay] = useState(isNumeric ? 0 : value);
  const [blurring, setBlurring] = useState(false);
  const ref = useRef(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (!isNumeric) {
      setBlurring(true);
      setDisplay(value);
      const t = window.setTimeout(() => setBlurring(false), 240);
      return () => window.clearTimeout(t);
    }

    const el = ref.current;
    if (!el) return undefined;

    const startAnim = () => {
      if (animatedRef.current) {
        setDisplay(value);
        return;
      }
      animatedRef.current = true;
      setBlurring(true);
      const start = performance.now();
      const step = now => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(value * eased));
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          setDisplay(value);
          setBlurring(false);
        }
      };
      requestAnimationFrame(step);
    };

    const obs = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) {
          startAnim();
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, duration, isNumeric]);

  return (
    <motion.span
      ref={ref}
      animate={{ filter: blurring ? 'blur(1.5px)' : 'blur(0px)', skewX: blurring ? -6 : 0 }}
      transition={{ duration: 0.18 }}
      className={`inline-block tabular-nums ${className}`}
    >
      {display}
      {suffix}
    </motion.span>
  );
}
