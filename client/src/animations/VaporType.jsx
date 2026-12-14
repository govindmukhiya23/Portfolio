import { motion } from 'framer-motion';

export default function VaporType({ text = 'M Govind Mukhiya', as: Tag = 'h1', className = '' }) {
  const words = String(text).split(' ');

  return (
    <Tag className={`inline-flex flex-wrap gap-x-[0.28em] ${className}`} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} className="inline-flex overflow-visible">
          {word.split('').map((char, ci) => (
            <motion.span
              key={`${wi}-${ci}`}
              aria-hidden="true"
              initial={{ opacity: 0, filter: 'blur(14px)', y: 18, scale: 1.15 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0, scale: 1 }}
              transition={{
                duration: 0.75,
                delay: (wi * 4 + ci) * 0.032,
                ease: [0.22, 1, 0.36, 1]
              }}
              whileHover={{
                y: -3,
                filter: 'blur(0.5px)',
                transition: { duration: 0.2 }
              }}
              className="inline-block will-change-transform"
            >
              {char}
            </motion.span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
