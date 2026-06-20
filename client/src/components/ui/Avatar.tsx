import React from 'react';
import { getInitials } from '../../utils/getInitials';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isOnline?: boolean;
  showStatus?: boolean;
  className?: string;
}

const sizeMap = {
  xs: { avatar: 'w-7 h-7 text-xs',  dot: 'w-2 h-2 border' },
  sm: { avatar: 'w-8 h-8 text-xs',  dot: 'w-2.5 h-2.5 border' },
  md: { avatar: 'w-10 h-10 text-sm', dot: 'w-3 h-3 border-2' },
  lg: { avatar: 'w-12 h-12 text-base', dot: 'w-3.5 h-3.5 border-2' },
  xl: { avatar: 'w-16 h-16 text-xl', dot: 'w-4 h-4 border-2' },
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  src,
  size = 'md',
  isOnline = false,
  showStatus = false,
  className = '',
}) => {
  const { avatar: avatarSize, dot: dotSize } = sizeMap[size];

  return (
    <div className={`relative shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${avatarSize} rounded-full object-cover`}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : (
        <div
          className={`${avatarSize} rounded-full bg-brand-100 text-brand-600 font-semibold
            flex items-center justify-center select-none`}
        >
          {getInitials(name)}
        </div>
      )}
      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 ${dotSize} rounded-full border-white
            ${isOnline ? 'bg-online' : 'bg-offline'}`}
        />
      )}
    </div>
  );
};
