import React from 'react';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  fullWidth = false,
  disabled = false,
  onClick,
  className = '',
  title,
}) => {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    ghost: 'btn-ghost',
  };

  const sizes = {
    md: '',
    sm: 'btn-sm',
    lg: 'btn-lg',
  };

  return (
    <button
      type={type}
      title={title}
      className={`btn ${variants[variant] || 'btn-primary'} ${sizes[size] || ''} ${className}`.trim()}
      style={fullWidth ? { width: '100%' } : undefined}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default Button;
