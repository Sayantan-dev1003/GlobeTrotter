import React from 'react';

export function Input({ 
  label,
  error,
  className = '',
  ...props 
}) {
  return (
    <div className={`flex flex-col space-y-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-primary-text">
          {label}
        </label>
      )}
      <input
        className={`flex h-10 w-full rounded-xl border ${error ? 'border-error focus:ring-error' : 'border-border focus:ring-primary'} bg-transparent px-3 py-2 text-sm placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50`}
        {...props}
      />
      {error && (
        <span className="text-xs text-error">{error}</span>
      )}
    </div>
  );
}
