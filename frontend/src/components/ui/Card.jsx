import React from 'react';

const Card = ({ 
  children, 
  className = '', 
  variant = 'default',
  hover = false,
  ...props 
}) => {
  let cardClass = 'premium-card';
  
  if (variant === 'glass') cardClass = 'premium-glass';
  if (variant === 'glass-dark') cardClass = 'premium-glass-dark';
  
  if (hover) {
    cardClass += ' premium-hover';
  }

  return (
    <div className={`${cardClass} p-6 rounded-2xl ${className}`} {...props}>
      {children}
    </div>
  );
};

export default Card;
