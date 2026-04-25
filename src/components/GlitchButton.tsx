import { motion } from 'motion/react';
import React from 'react';

interface GlitchButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export const GlitchButton: React.FC<GlitchButtonProps> = ({ children, className = "", active = false, ...props }) => {
  const isOperator = ['/', '*', '-', '+', '='].includes(children as string);
  const isAccent = ['C', '(', ')', 'DEL', 'AC', '±', '%'].includes(children as string);

  return (
    <motion.button
      whileHover={{ scale: 1.02, backgroundColor: isOperator ? '#0EA5E9' : (isAccent ? '#6366F1' : '#334155') }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative px-4 py-2 rounded-2xl font-sans transition-all duration-200 text-lg font-medium
        ${isOperator 
          ? 'bg-bento-accent text-bento-bg' 
          : isAccent 
            ? 'bg-bento-secondary text-bento-text'
            : 'bg-bento-border text-bento-text hover:bg-opacity-80'}
        ${className}
      `}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
};
