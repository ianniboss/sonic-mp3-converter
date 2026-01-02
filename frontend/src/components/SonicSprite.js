import React from 'react';

const SONIC_IMAGE_URL = "https://customer-assets.emergentagent.com/job_08bf89dc-463d-4873-a9e6-365184e8828c/artifacts/0shjfx8n_image.png";

const SonicSprite = ({ isRunning = false, className = '' }) => {
  return (
    <div className={`sonic-sprite ${className}`} data-testid="sonic-sprite">
      <img
        src={SONIC_IMAGE_URL}
        alt="Sonic the Hedgehog"
        className={`w-full h-full object-contain ${isRunning ? 'animate-pulse' : ''}`}
        style={{
          filter: 'drop-shadow(0 0 10px rgba(0, 102, 255, 0.5))',
        }}
      />
    </div>
  );
};

export default SonicSprite;
