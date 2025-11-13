import React from 'react';

interface LogoProps {
    swooshColor?: string;
}

const Logo: React.FC<LogoProps> = ({ swooshColor = '#1E90FF' }) => (
    <svg 
        height="48" 
        viewBox="0 0 195 55"
        aria-label="Imagiblog logo"
        xmlns="http://www.w3.org/2000/svg"
    >
      <text x="0" y="32" fontFamily="Inter, sans-serif" fontSize="32" fontWeight="700" fill="white">
        Imagi<tspan fontWeight="800">Blog</tspan>
      </text>
      <path d="M130 12 C 145 7, 165 8, 178 15" stroke={swooshColor} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M177 8.5L180.5 15.5L188 15.5L182.5 20L184.5 27L177 22.5L169.5 27L171.5 20L166 15.5L173.5 15.5Z" fill="#F4A300" />
    </svg>
);

export default Logo;