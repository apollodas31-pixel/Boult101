import React from 'react';

const LogoIcon = ({ className, textColor = "text-gray-800" }: { className?: string, textColor?: string }) => {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <svg 
        height="36" 
        viewBox="0 0 80 36"
      >
        <defs>
          <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <path 
          d="M73 0 H30 L6 36 H73 C76.314 36 79 33.3137 79 30 V6 C79 2.68629 76.314 0 73 0Z" 
          fill="url(#logo-gradient)"
        />
        <text 
          x="52" 
          y="25" 
          fontFamily="Arial, sans-serif" 
          fontSize="24" 
          fontWeight="bold" 
          fill="white" 
          textAnchor="middle"
          letterSpacing="1.5"
        >
          Veo
        </text>
        </svg>
      <span className={`text-3xl font-medium ${textColor} tracking-tight`}>Resume</span>
    </div>
  );
};

export default LogoIcon; 