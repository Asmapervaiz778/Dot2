import React from 'react';

const NotFound = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#121212', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p style={{ color: '#b0b0b0', marginTop: '16px' }}>Page not found.</p>
      </div>
    </div>
  );
};

export default NotFound;
