import { useState } from 'react';
import { motion } from 'framer-motion';

export default function ShatterType({ text = '', as: Tag = 'h2', className = '' }) {
  const [shattered, setShattered] = useState(false);
  const words = String(text).split(' ');

  const triggerShatter = () => {
    setShattered(true);
    window.setTimeout(() => setShattered(false), 420);
  };

  return (
    <Tag
      onClick={triggerShatter}
      className={`inline-flex flex-wrap gap-x-[0.26em] cursor-pointer select-none ${className}`}
      aria-label={text}
    >
      {words.map((word, wi) => (
        <span key={wi} className="inline-flex">
          {word.split('').map((char, ci) => {
            const dx = ((wi + ci) % 2 === 0 ? 1 : -1) * ((ci % 3) + 1) * 5;
            const dy = ((wi * 3 + ci) % 2 === 0 ? -1 : 1) * ((wi % 2) + 1) * 6;
            const rot = ((ci % 5) - 2) * 8;
            return (
              <motion.span
                key={`${wi}-${ci}`}
                aria-hidden="true"
                initial={{ opacity: 0, x: dx * 1.4, y: dy * 1.4, rotate: rot }}
                whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                animate={shattered ? { x: dx * 1.6, y: dy * 1.6, rotate: rot * 1.8, opacity: 0.65 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
                whileHover={{ y: -2, rotate: (ci % 2 === 0 ? 1 : -1) * 3 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20, delay: (wi * 3 + ci) * 0.012 }}
                className="inline-block will-change-transform"
              >
                {char}
              </motion.span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
