import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md';
  className?: string;
  style?: React.CSSProperties;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  style
}) => {
  const variants = {
    primary: 'bg-primary-600/80 text-primary-100',
    secondary: 'bg-primary-800 text-primary-300',
    accent: 'bg-accent-600/80 text-white',
    success: 'bg-green-600/80 text-white',
    warning: 'bg-warning-600/80 text-white',
    danger: 'bg-red-600/80 text-white'
  };

  const sizes = {
    sm: 'px-1.5 py-0.5 text-xs',
    md: 'px-2 py-1 text-sm'
  };

  return (
    <span
      className={`inline-flex items-center justify-center font-medium rounded-full ${variants[variant]} ${sizes[size]} ${className}`}
      style={style}
    >
      {children}
    </span>
  );
};
