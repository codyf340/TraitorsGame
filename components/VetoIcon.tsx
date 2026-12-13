import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface Props {
  className?: string;
  size?: number;
}

export const VetoIcon: React.FC<Props> = ({ className = '', size = 24 }) => {
  const [error, setError] = React.useState(false);

  // Use a thumbnail for better mobile compatibility
  const imageUrl = "https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Big_Brother_PoV_sign.png/120px-Big_Brother_PoV_sign.png";

  if (error) {
    return (
      <div className={`flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
        <ShieldCheck size={size} />
      </div>
    );
  }

  return (
    <div 
      style={{ width: size, height: size }} 
      className={`flex items-center justify-center overflow-hidden flex-shrink-0 ${className}`}
    >
      <img 
        src={imageUrl} 
        alt="Power of Veto" 
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        onError={() => {
          console.warn("Veto icon failed to load, falling back to Lucide icon");
          setError(true);
        }}
        referrerPolicy="no-referrer"
      />
    </div>
  );
};
