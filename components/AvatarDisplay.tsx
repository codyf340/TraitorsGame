import React from 'react';
import { UserProfile } from '../types';
import { AvatarViewer } from './AvatarViewer';

interface AvatarDisplayProps {
  user: Partial<UserProfile>;
  className?: string;
  imageClassName?: string;
}

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({ user, className = "", imageClassName = "" }) => {
  const avatarUrl = user.avatar || (user as any).imageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username || (user as any).name || 'unknown'}`;
  
  if (user.avatar3DUrl) {
    return (
      <div className={`relative overflow-hidden bg-stone-950 ${className}`}>
        <AvatarViewer url={user.avatar3DUrl} className="w-full h-full" />
      </div>
    );
  }

  return (
    <img 
      src={avatarUrl} 
      alt={user.username || (user as any).name || 'User Avatar'} 
      className={`object-cover ${className} ${imageClassName}`} 
      referrerPolicy="no-referrer"
    />
  );
};
