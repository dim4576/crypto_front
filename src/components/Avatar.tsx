'use client';

import Image from 'next/image';
import { useState } from 'react';

interface AvatarProps {
  avatar?: string; // base64 строка или URL
  firstName?: string;
  username?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export default function Avatar({ 
  avatar, 
  firstName, 
  username, 
  size = 'md',
  className = '' 
}: AvatarProps) {
  const [imageError, setImageError] = useState(false);

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-6 w-6 text-xs';
      case 'md':
        return 'h-8 w-8 text-sm';
      case 'lg':
        return 'h-12 w-12 text-base';
      case 'xl':
        return 'h-24 w-24 text-lg';
      default:
        return 'h-8 w-8 text-sm';
    }
  };

  const getInitials = () => {
    if (firstName) {
      return firstName.charAt(0).toUpperCase();
    }
    if (username) {
      return username.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getAvatarSrc = () => {
    if (!avatar) return null;
    
    // Если это base64 строка (начинается с iVBORw0KGgo или подобного)
    if (avatar.match(/^[A-Za-z0-9+/=]+$/)) {
      return `data:image/jpeg;base64,${avatar}`;
    }
    
    // Если это URL (начинается с http:// или https://)
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return avatar;
    }
    
    // Если это относительный путь (начинается с /)
    if (avatar.startsWith('/')) {
      return avatar;
    }
    
    // По умолчанию считаем, что это base64
    return `data:image/jpeg;base64,${avatar}`;
  };

  const avatarSrc = getAvatarSrc();
  const isBase64 = avatarSrc?.startsWith('data:image/');

  // Если есть ошибка загрузки изображения или нет аватара, показываем инициалы
  if (imageError || !avatarSrc) {
    return (
      <div className={`rounded-full bg-blue-600 flex items-center justify-center text-white font-medium ${getSizeClasses()} ${className}`}>
        <span>{getInitials()}</span>
      </div>
    );
  }

  return (
    <Image
      src={avatarSrc}
      alt="Аватар пользователя"
      width={size === 'sm' ? 24 : size === 'md' ? 32 : size === 'lg' ? 48 : 96}
      height={size === 'sm' ? 24 : size === 'md' ? 32 : size === 'lg' ? 48 : 96}
      className={`rounded-full object-cover ${getSizeClasses()} ${className}`}
      onError={() => setImageError(true)}
      unoptimized={isBase64}
    />
  );
} 