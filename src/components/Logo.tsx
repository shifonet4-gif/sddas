import React from 'react';

interface LogoProps {
  className?: string;
  isDark?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = "" }) => {
  return (
    <div className={`flex items-center gap-0 ${className}`}>
      <img 
        src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-gSsCwqDpzHyNfaHb1zDAnNh9zPFiDX.png" 
        alt="DESK&NET Logo" 
        className="h-12 object-contain"
      />
    </div>
  );
};

export default Logo;
