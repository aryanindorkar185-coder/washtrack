import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export function Card({
  children,
  className = '',
  interactive = false,
  onClick,
}: CardProps) {
  if (interactive || onClick) {
    return (
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        onClick={onClick}
        className={`cw-card transition-shadow ${
          onClick ? 'cursor-pointer hover:border-[#1AA69F]/50' : ''
        } ${className}`}
      >
        {children}
      </motion.div>
    );
  }

  return <div className={`cw-card ${className}`}>{children}</div>;
}
