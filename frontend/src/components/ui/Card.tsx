import React from 'react';
import { motion } from 'framer-motion';

type PaddingVariant = 'none' | 'sm' | 'md' | 'lg';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: PaddingVariant;
  onClick?: () => void;
}

const paddingClasses: Record<PaddingVariant, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hover = false,
  padding = 'md',
  onClick,
}) => {
  const baseClasses = `bg-white rounded-2xl shadow-soft border border-gray-100 ${paddingClasses[padding]} ${className}`;

  if (hover) {
    return (
      <motion.div
        className={`${baseClasses} ${onClick ? 'cursor-pointer' : ''}`}
        whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(0,0,0,0.12)' }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        onClick={onClick}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={baseClasses} onClick={onClick}>
      {children}
    </div>
  );
};

export default Card;
