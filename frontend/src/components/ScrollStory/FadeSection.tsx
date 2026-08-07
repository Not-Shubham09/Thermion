import React from 'react';
import { motion } from 'framer-motion';

interface FadeSectionProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
}

export const FadeSection: React.FC<FadeSectionProps> = ({ children, id, className = '' }) => {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 50, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`min-h-[85vh] flex flex-col justify-center py-20 relative z-10 ${className}`}
    >
      {children}
    </motion.section>
  );
};

export default FadeSection;
