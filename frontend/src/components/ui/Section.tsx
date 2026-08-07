import React from 'react';

interface SectionProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
}

export const Section: React.FC<SectionProps> = ({ children, id, className = '' }) => {
  return (
    <section id={id} className={`py-16 lg:py-24 relative z-10 ${className}`}>
      {children}
    </section>
  );
};

export default Section;
