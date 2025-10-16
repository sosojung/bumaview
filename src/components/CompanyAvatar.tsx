import { useState } from 'react';
import { getCompanyInitial, getCompanyColorIndex, getCompanyLogoUrls } from '../utils/companyLogo';

interface CompanyAvatarProps {
  companyName: string;
  logoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-10 h-10 text-lg',
  md: 'w-16 h-16 text-2xl',
  lg: 'w-24 h-24 text-4xl',
};

const colors = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-indigo-500',
  'bg-red-500',
  'bg-yellow-500',
  'bg-teal-500',
];

export function CompanyAvatar({ 
  companyName, 
  logoUrl, 
  size = 'md',
  className = '' 
}: CompanyAvatarProps) {
  const [currentUrlIndex, setCurrentUrlIndex] = useState(0);
  const [showFallback, setShowFallback] = useState(false);
  
  const logoUrls = getCompanyLogoUrls(companyName, logoUrl);
  const initial = getCompanyInitial(companyName);
  const colorIndex = getCompanyColorIndex(companyName, colors.length);
  const bgColor = colors[colorIndex];

  const handleImageError = () => {
    // 다음 URL 시도
    if (currentUrlIndex < logoUrls.length - 1) {
      setCurrentUrlIndex(currentUrlIndex + 1);
    } else {
      // 모든 URL 실패 시 이니셜 표시
      setShowFallback(true);
    }
  };

  if (showFallback || logoUrls.length === 0) {
    // 이니셜 아바타 표시
    return (
      <div 
        className={`${sizeClasses[size]} ${bgColor} rounded-lg flex items-center justify-center text-white font-bold ${className}`}
        title={companyName}
      >
        {initial}
      </div>
    );
  }

  // 이미지 로드 시도
  return (
    <div className={`${sizeClasses[size]} bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 ${className}`}>
      <img
        src={logoUrls[currentUrlIndex]}
        alt={`${companyName} 로고`}
        className="w-full h-full object-cover"
        onError={handleImageError}
        loading="lazy"
      />
    </div>
  );
}
