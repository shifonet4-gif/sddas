import React from 'react';

interface LogoProps {
  className?: string;
  isDark?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = "", isDark = false }) => {
  return (
    <div className={`flex items-center gap-0 ${className}`}>
      <span className={`text-2xl font-extrabold tracking-tighter ${isDark ? 'text-[#6D28D9]' : 'text-white'}`}>DESK</span>
      <span className="text-2xl font-extrabold tracking-tighter text-[#EC4899]">&</span>
      <span className={`text-2xl font-extrabold tracking-tighter ${isDark ? 'text-[#6D28D9]' : 'text-white'}`}>NET</span>
    </div>
  );
};

export default Logo;
