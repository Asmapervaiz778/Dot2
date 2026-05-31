import React from 'react';

const Badge = ({ label }) => {
  return (
    <span style={{ display: 'inline-block', padding: '6px 12px', borderRadius: '999px', background: '#8b8888', color: '#61dafb', fontSize: '12px', fontWeight: 700 }}>
      {label}
    </span>
  );
};

export default Badge;
