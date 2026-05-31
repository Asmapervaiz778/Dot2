import React from 'react';

const ProtectedRoute = ({
  isAuthenticated,
  children
}) => {
  if (!isAuthenticated) {
    return (
      <div
        style={{
          minHeight: '100vh',

          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',

          padding: '40px',

          fontFamily: 'Inter, sans-serif',

          position: 'relative',
          overflow: 'hidden',

          background: `
            radial-gradient(circle at top left, rgba(245,158,11,0.18), transparent 25%),
            radial-gradient(circle at top right, rgba(139,92,246,0.2), transparent 30%),
            radial-gradient(circle at bottom center, rgba(96,165,250,0.14), transparent 30%),
            linear-gradient(
              135deg,
              #fdf2f8 0%,
              #ede9fe 35%,
              #dbeafe 70%,
              #ffffff 100%
            )
          `
        }}
      >
        {/* Background Glow */}
        <div
          style={{
            position: 'absolute',

            width: '400px',
            height: '400px',

            background: '#8b5cf6',

            filter: 'blur(130px)',

            opacity: 0.15,

            top: '-100px',
            left: '-100px'
          }}
        />

        <div
          style={{
            position: 'absolute',

            width: '300px',
            height: '300px',

            background: '#ec4899',

            filter: 'blur(120px)',

            opacity: 0.12,

            bottom: '-80px',
            right: '-80px'
          }}
        />

        {/* Main Card */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,

            width: '100%',
            maxWidth: '500px',

            padding: '55px 45px',

            borderRadius: '32px',

            background: 'rgba(255,255,255,0.72)',

            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',

            border:
              '1px solid rgba(255,255,255,0.5)',

            boxShadow:
              '0 20px 50px rgba(139,92,246,0.12)',

            textAlign: 'center'
          }}
        >
          {/* Icon */}
          <div
            style={{
              width: '90px',
              height: '90px',

              margin: '0 auto 28px',

              borderRadius: '28px',

              background:
                'linear-gradient(135deg, #8b5cf6 0%, #ec4899 50%, #3b82f6 100%)',

              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',

              color: 'white',

              fontSize: '40px',

              boxShadow:
                '0 18px 40px rgba(139,92,246,0.28)'
            }}
          >
            🛡️
          </div>

          {/* Heading */}
          <h1
            style={{
              margin: 0,
              marginBottom: '14px',

              fontSize: '38px',
              fontWeight: '800',

              color: '#111827',

              letterSpacing: '-1px'
            }}
          >
            Access Denied
          </h1>

          {/* Description */}
          <p
            style={{
              margin: 0,
              marginBottom: '32px',

              color: '#6b7280',

              fontSize: '16px',
              lineHeight: '1.8'
            }}
          >
            Please sign in to continue and access
            your secure Dot dashboard experience.
          </p>

          {/* Button */}
          <button
            style={{
              padding: '16px 30px',

              border: 'none',
              borderRadius: '18px',

              background:
                'linear-gradient(90deg, #8b5cf6, #ec4899)',

              color: 'white',

              fontSize: '16px',
              fontWeight: '700',

              cursor: 'pointer',

              boxShadow:
                '0 14px 30px rgba(139,92,246,0.25)',

              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform =
                'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform =
                'translateY(0)';
            }}
          >
            Sign In to Continue
          </button>

          {/* Footer Text */}
          <div
            style={{
              marginTop: '28px',

              color: '#9ca3af',

              fontSize: '13px'
            }}
          >
            Protected by secure authentication
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;