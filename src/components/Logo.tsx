import React from 'react';

const LogoIcon = () => {
  return (
    <svg width="36" height="36" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="48" height="48" rx="8" fill="url(#grad)" />
        <path d="M15 14L24 34L33 14" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
        <defs>
            <linearGradient id="grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop stop-color="#6D28D9" />
                <stop offset="1" stop-color="#4F46E5" />
            </linearGradient>
        </defs>
    </svg>
  );
};

export default LogoIcon; 