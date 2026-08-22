import React from 'react';

export function Card({ children, className = '', ...props }) {
  return (
    <div 
      className={`bg-surface rounded-2xl shadow-soft border border-border p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
