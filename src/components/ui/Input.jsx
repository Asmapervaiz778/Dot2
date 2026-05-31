import React from 'react';

const Input = ({
  label,
  id,
  type = 'text',
  placeholder,
  value,
  onChange
}) => {
  return (
    <div
      style={{
        marginBottom: '22px',
        width: '100%'
      }}
    >
      {/* Label */}
      {label && (
        <label
          htmlFor={id}
          style={{
            display: 'block',

            marginBottom: '10px',

            color: '#374151',

            fontSize: '14px',
            fontWeight: '700',

            letterSpacing: '0.2px'
          }}
        >
          {label}
        </label>
      )}

      {/* Input */}
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          width: '100%',

          padding: '15px 18px',

          borderRadius: '16px',

          border:
            '1px solid rgba(209,213,219,0.8)',

          background:
            'rgba(255,255,255,0.82)',

          backdropFilter: 'blur(12px)',

          color: '#111827',

          fontSize: '15px',

          outline: 'none',

          boxSizing: 'border-box',

          transition: 'all 0.3s ease',

          boxShadow:
            '0 4px 14px rgba(0,0,0,0.03)'
        }}
        onFocus={(e) => {
          e.target.style.border =
            '1px solid #8b5cf6';

          e.target.style.boxShadow =
            '0 0 0 4px rgba(139,92,246,0.12)';
        }}
        onBlur={(e) => {
          e.target.style.border =
            '1px solid rgba(209,213,219,0.8)';

          e.target.style.boxShadow =
            '0 4px 14px rgba(0,0,0,0.03)';
        }}
      />
    </div>
  );
};

export default Input;
