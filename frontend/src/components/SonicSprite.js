import React from 'react';

const SonicSprite = ({ isRunning = false, className = '' }) => {
  return (
    <div className={`sonic-sprite ${className}`} data-testid="sonic-sprite">
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${isRunning ? 'animate-pulse' : ''}`}
      >
        {/* Sonic Body */}
        <ellipse cx="50" cy="60" rx="25" ry="30" fill="#0066FF" />
        
        {/* Belly */}
        <ellipse cx="50" cy="65" rx="15" ry="18" fill="#FFD4A3" />
        
        {/* Head */}
        <circle cx="50" cy="35" r="22" fill="#0066FF" />
        
        {/* Quills (back spikes) */}
        <path
          d="M72 35 L95 25 L75 40 L90 45 L70 50 L85 60 L65 55 Z"
          fill="#0066FF"
        />
        <path
          d="M28 35 L5 25 L25 40 L10 45 L30 50 L15 60 L35 55 Z"
          fill="#0044CC"
        />
        
        {/* Face/Muzzle */}
        <ellipse cx="55" cy="42" rx="12" ry="10" fill="#FFD4A3" />
        
        {/* Eyes */}
        <ellipse cx="45" cy="35" rx="8" ry="10" fill="white" />
        <ellipse cx="58" cy="35" rx="8" ry="10" fill="white" />
        
        {/* Pupils */}
        <ellipse cx="48" cy="36" rx="4" ry="5" fill="#228B22" />
        <ellipse cx="58" cy="36" rx="4" ry="5" fill="#228B22" />
        
        {/* Pupil highlights */}
        <circle cx="46" cy="34" r="2" fill="white" />
        <circle cx="56" cy="34" r="2" fill="white" />
        
        {/* Nose */}
        <ellipse cx="62" cy="42" rx="4" ry="3" fill="#111" />
        
        {/* Smile */}
        <path
          d="M52 48 Q58 52 64 48"
          stroke="#111"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        
        {/* Ears */}
        <ellipse cx="30" cy="25" rx="6" ry="8" fill="#0066FF" />
        <ellipse cx="70" cy="25" rx="6" ry="8" fill="#0066FF" />
        <ellipse cx="30" cy="25" rx="3" ry="5" fill="#FFD4A3" />
        <ellipse cx="70" cy="25" rx="3" ry="5" fill="#FFD4A3" />
        
        {/* Arms */}
        <ellipse cx="25" cy="60" rx="8" ry="5" fill="#0066FF" />
        <ellipse cx="75" cy="60" rx="8" ry="5" fill="#0066FF" />
        
        {/* Gloves */}
        <circle cx="18" cy="62" r="7" fill="white" />
        <circle cx="82" cy="62" r="7" fill="white" />
        
        {/* Legs */}
        <ellipse cx="40" cy="88" rx="8" ry="5" fill="#0066FF" />
        <ellipse cx="60" cy="88" rx="8" ry="5" fill="#0066FF" />
        
        {/* Shoes */}
        <ellipse cx="38" cy="93" rx="10" ry="6" fill="#FF0000" />
        <ellipse cx="62" cy="93" rx="10" ry="6" fill="#FF0000" />
        
        {/* Shoe stripes */}
        <rect x="32" y="91" width="12" height="3" fill="white" />
        <rect x="56" y="91" width="12" height="3" fill="white" />
        
        {/* Shoe buckle */}
        <rect x="36" y="90" width="4" height="5" fill="#FFD700" rx="1" />
        <rect x="60" y="90" width="4" height="5" fill="#FFD700" rx="1" />
      </svg>
    </div>
  );
};

export default SonicSprite;
