import { motion } from 'framer-motion';

export default function RibbonType({ items = [], className = '' }) {
  const list = items.length ? items : ['React.js', 'Node.js', 'MongoDB', 'Python', 'Agentic AI', 'Tailwind CSS'];

  return (
    <div className={`relative overflow-hidden py-6 ${className}`} style={{ perspective: '900px' }}>
      <motion.div
        animate={{ rotateX: [6, -6, 6], rotateY: [-3, 3, -3] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="flex flex-wrap items-center justify-center gap-3 px-4"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {list.map((label, idx) => (
          <motion.span
            key={`${label}-${idx}`}
            initial={{ opacity: 0, rotateX: -25, y: 12 }}
            whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.05 }}
            whileHover={{ scale: 1.08, rotateZ: idx % 2 === 0 ? -2 : 2 }}
            className="px-4 py-2 rounded-full text-sm font-semibold tracking-wide border shadow-sm cursor-default select-none"
            style={{
              background: 'var(--surface-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            {label}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}
