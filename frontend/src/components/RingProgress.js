import React from 'react';

const RingProgress = ({ progress = 0, totalRings = 10 }) => {
  const filledRings = Math.floor((progress / 100) * totalRings);
  
  return (
    <div className="ring-progress" data-testid="ring-progress">
      {Array.from({ length: totalRings }).map((_, index) => (
        <div
          key={index}
          className={`ring ${index < filledRings ? 'filled' : 'empty'}`}
          style={{
            animationDelay: `${index * 0.1}s`,
            animationDuration: index < filledRings ? '0.5s' : '1s',
          }}
          data-testid={`ring-${index}`}
        />
      ))}
    </div>
  );
};

// Single Ring Component for decorative use
export const Ring = ({ size = 40, className = '', spinning = true }) => {
  return (
    <div
      className={`${className}`}
      style={{
        width: size,
        height: size,
        border: `${Math.max(3, size / 10)}px solid #FFD700`,
        borderRadius: '50%',
        boxShadow: '0 0 10px #FFD700, inset 0 0 10px rgba(255, 215, 0, 0.3)',
        animation: spinning ? 'ring-spin 1s linear infinite' : 'none',
      }}
    />
  );
};

// Ring Counter Display
export const RingCounter = ({ count = 0, className = '' }) => {
  return (
    <div className={`flex items-center gap-2 ${className}`} data-testid="ring-counter">
      <Ring size={24} spinning={false} />
      <span className="font-press-start text-[#FFD700] text-lg drop-shadow-[0_0_5px_#FFD700]">
        {count.toString().padStart(3, '0')}
      </span>
    </div>
  );
};

export default RingProgress;
