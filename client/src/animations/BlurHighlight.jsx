import { motion } from 'framer-motion';

export default function BlurHighlight({ text = '', highlights = [], className = '', highlightClassName = '' }) {
  if (!text) return null;

  const escaped = highlights
    .filter(Boolean)
    .map(h => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = escaped.length ? new RegExp(`(${escaped.join('|')})`, 'gi') : null;
  const parts = regex ? text.split(regex) : [text];

  return (
    <motion.p
      initial={{ opacity: 0, filter: 'blur(10px)', y: 10 }}
      whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`leading-relaxed ${className}`}
    >
      {parts.map((part, i) => {
        const isHighlight = regex && highlights.some(h => h.toLowerCase() === part.toLowerCase());
        if (!isHighlight) return <span key={i}>{part}</span>;
        return (
          <motion.span
            key={i}
            initial={{ backgroundSize: '0% 100%' }}
            whileInView={{ backgroundSize: '100% 100%' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.2 + i * 0.04, ease: [0.22, 1, 0.36, 1] }}
            className={`px-1 py-0.5 rounded font-medium bg-no-repeat bg-left-bottom ${highlightClassName}`}
            style={{
              backgroundImage: 'linear-gradient(120deg, var(--accent-soft, rgba(99, 102, 241, 0.24)), var(--accent-soft-2, rgba(34, 211, 238, 0.22)))',
              color: 'var(--text-primary)'
            }}
          >
            {part}
          </motion.span>
        );
      })}
    </motion.p>
  );
}
