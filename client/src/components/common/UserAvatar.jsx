import React, { useState } from 'react';

export default function UserAvatar({ user, size = 'md', className = '', showStatus = false, isAvailable = true }) {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    xs: 'w-7 h-7 text-xs rounded-lg',
    sm: 'w-10 h-10 text-sm rounded-xl',
    md: 'w-14 h-14 text-base rounded-2xl',
    lg: 'w-16 h-16 text-xl rounded-2xl',
    xl: 'w-24 h-24 text-3xl rounded-2xl',
  };

  const selectedSizeClass = sizeClasses[size] || size;
  const avatarUrl = user?.avatar || '';
  const initial = user?.name?.charAt(0)?.toUpperCase() || 'U';

  const defaultAiAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=2563eb&color=ffffff&bold=true`;

  return (
    <div className={`relative shrink-0 inline-block ${className}`}>
      {avatarUrl && !imgError ? (
        <img
          src={avatarUrl}
          alt={user?.name || 'User Profile'}
          onError={() => setImgError(true)}
          className={`${selectedSizeClass} object-cover ring-2 ring-blue-500/30 shadow-md shadow-orange-500/10 transition-transform duration-200 hover:scale-105`}
        />
      ) : (
        <div
          className={`${selectedSizeClass} bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center font-black text-white shadow-md shadow-orange-500/20 ring-2 ring-blue-500/30`}
        >
          {initial}
        </div>
      )}
      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 block w-3.5 h-3.5 rounded-full ring-2 ring-slate-900 ${
            isAvailable ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-slate-500'
          }`}
          title={isAvailable ? 'Available' : 'Offline'}
        />
      )}
    </div>
  );
}
