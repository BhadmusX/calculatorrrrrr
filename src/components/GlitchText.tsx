import { motion } from 'motion/react';
import React from 'react';

interface GlitchTextProps {
  text: string;
  className?: string;
}

export const GlitchText: React.FC<GlitchTextProps> = ({ text, className = "" }) => {
  return (
    <div className={`relative inline-block ${className}`}>
      <span className="relative z-10">{text}</span>
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ 
          opacity: [0, 0.2, 0],
          x: [-1, 1, 0],
        }}
        transition={{ 
          repeat: Infinity, 
          duration: 0.3, 
          repeatDelay: 4 
        }}
        className="absolute top-0 left-0 text-bento-accent z-0 select-none pointer-events-none"
      >
        {text}
      </motion.span>
    </div>
  );
};
