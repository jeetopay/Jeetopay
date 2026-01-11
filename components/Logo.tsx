
import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-24 h-24',
    xl: 'w-32 h-32'
  };

  return (
    <div className={`bg-white rounded-[28%] flex items-center justify-center shadow-xl border border-blue-50 transition-transform hover:scale-105 ${sizes[size]} ${className}`}>
      <div className="w-full h-full bg-[#0070ba] rounded-[26%] flex items-center justify-center shadow-inner relative overflow-hidden">
        {/* Subtle light blue background effect */}
        <div className="absolute inset-0 bg-blue-400 opacity-20 transform -rotate-12 translate-x-4"></div>
        
        <svg viewBox="0 0 100 100" className="w-3/5 h-3/5 text-white fill-current relative z-10">
          <path d="M30 20 H55 V60 C55 75 45 80 35 80 C25 80 20 75 20 70 V65 H30 V70 C30 71 32 72 35 72 C38 72 45 71 45 60 V30 H30 V20 Z" />
          <path d="M50 20 H75 C85 20 90 30 90 40 C90 50 85 60 75 60 H55 V50 H75 C80 50 82 45 82 40 C82 35 80 30 75 30 H55 L50 20 Z" opacity="0.8" />
        </svg>
      </div>
    </div>
  );
};

export default Logo;
