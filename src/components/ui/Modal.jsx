import React from 'react';

const Modal = ({ title, children, onClose }) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,

        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',

        padding: '24px',

        background: 'rgba(15, 23, 42, 0.55)',

        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',

        zIndex: 1000
      }}
    >
      {/* Glow Background */}
      <div
        style={{
          position: 'absolute',

          width: '400px',
          height: '400px',

          background: '#8b5cf6',

          filter: 'blur(120px)',
          opacity: 0.18,

          top: '-120px',
          left: '-120px'
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,

          width: '100%',
          maxWidth: '520px',

          borderRadius: '28px',

          padding: '28px',

          background: 'rgba(255,255,255,0.75)',

          border: '1px solid rgba(255,255,255,0.5)',

          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',

          boxShadow:
            '0 25px 60px rgba(139,92,246,0.18)'
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',

            marginBottom: '22px'
          }}
        >
          <h3
            style={{
              margin: 0,

              fontSize: '22px',
              fontWeight: '800',

              color: '#111827',

              letterSpacing: '-0.5px'
            }}
          >
            {title}
          </h3>

          <button
            onClick={onClose}
            style={{
              width: '38px',
              height: '38px',

              borderRadius: '12px',

              border: 'none',

              background: 'rgba(255,255,255,0.7)',

              color: '#6b7280',

              fontSize: '18px',
              fontWeight: '700',

              cursor: 'pointer',

              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform =
                'scale(1.05)';
              e.target.style.color = '#ef4444';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform =
                'scale(1)';
              e.target.style.color = '#6b7280';
            }}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div
          style={{
            color: '#374151',
            fontSize: '15px',
            lineHeight: '1.7'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;