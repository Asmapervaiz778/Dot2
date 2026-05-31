import React from 'react';

const Avatar = ({ initials, size = 40 }) => {
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#948e8e', color: '#61dafb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
      {initials}
    </div>
  );
};

export default Avatar;
