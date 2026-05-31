import React from 'react';

const Card = ({ children }) => {
  return (
    <div style={{ background: '#807c7c', borderRadius: '16px', padding: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }}>
      {children}
    </div>
  );
};

export default Card;
