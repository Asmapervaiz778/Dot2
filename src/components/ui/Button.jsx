import React from 'react';

const Button = ({ children, onClick, variant = 'primary' }) => {
  const baseStyles = {
    padding: '12px 18px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
  };

  const variantStyles = variant === 'secondary'
    ? { background: '#2a2a2a', color: '#ffffff' }
    : {
        background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
        color: '#ffffff',
        border: 'none'
      };

  return (
    <button style={{ ...baseStyles, ...variantStyles }} onClick={onClick}>
      {children}
    </button>
  );
};

export default Button;
