import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

function CylinderLine({ line, index, total, progress }) {
  const center = total > 1 ? index / (total - 1) : 0.5;
  const rotateX = useTransform(progress, [0, center, 1], [48 - index * 10, 0, -48 + (total - index) * 8]);
  const opacity = useTransform(progress, [0, 0.25, 0.5, 0.75, 1], [0.35, 0.85, 1, 0.85, 0.45]);
  const scale = useTransform(progress, [0, 0.5, 1], [0.92, 1, 0.94]);

  return (
    <motion.div
      style={{
        rotateX,
        opacity,
        scale,
        transformPerspective: 900,
        transformOrigin: 'center center'
      }}
      className="py-1.5 text-center text-2xl sm:text-4xl font-semibold tracking-tight will-change-transform"
    >
      {line}
    </motion.div>
  );
}

export default function TextReveal3D({ lines = [], className = '' }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start']
  });

  return (
    <div ref={containerRef} className={`py-12 overflow-hidden select-none ${className}`}>
      <div className="max-w-4xl mx-auto px-4" style={{ perspective: '1000px' }}>
        {lines.map((line, i) => (
          <CylinderLine key={i} line={line} index={i} total={lines.length} progress={scrollYProgress} />
        ))}
      </div>
    </div>
  );
}
