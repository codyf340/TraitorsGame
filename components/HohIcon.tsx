import React from 'react';

interface Props {
  className?: string;
  size?: number;
}

export const HohIcon: React.FC<Props> = ({ className = '', size = 24 }) => (
  <img 
    src="https://i.ibb.co/0xT8R1J/1000013484-removebg-preview.png" 
    alt="Head of Household" 
    style={{ width: size, height: size, objectFit: 'contain' }}
    className={className}
    referrerPolicy="no-referrer"
  />
);
