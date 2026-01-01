import React from 'react';

const ParallaxBackground = () => {
  // Generate clouds with varied positions
  const clouds = [
    { width: 100, height: 60, top: '10%', left: '5%' },
    { width: 150, height: 80, top: '5%', left: '25%' },
    { width: 80, height: 50, top: '15%', left: '45%' },
    { width: 120, height: 70, top: '8%', left: '65%' },
    { width: 90, height: 55, top: '12%', left: '85%' },
    // Duplicate set for seamless loop
    { width: 100, height: 60, top: '10%', left: '105%' },
    { width: 150, height: 80, top: '5%', left: '125%' },
    { width: 80, height: 50, top: '15%', left: '145%' },
    { width: 120, height: 70, top: '8%', left: '165%' },
    { width: 90, height: 55, top: '12%', left: '185%' },
  ];

  // Generate hills with varied sizes
  const hills = [
    { width: 400, height: 200, left: '0%' },
    { width: 300, height: 150, left: '15%' },
    { width: 500, height: 250, left: '30%' },
    { width: 350, height: 180, left: '50%' },
    { width: 450, height: 220, left: '70%' },
    { width: 380, height: 190, left: '90%' },
    // Duplicate set for seamless loop
    { width: 400, height: 200, left: '100%' },
    { width: 300, height: 150, left: '115%' },
    { width: 500, height: 250, left: '130%' },
    { width: 350, height: 180, left: '150%' },
    { width: 450, height: 220, left: '170%' },
    { width: 380, height: 190, left: '190%' },
  ];

  return (
    <div className="parallax-container" data-testid="parallax-background">
      {/* Sky Layer */}
      <div className="sky-layer" />
      
      {/* Clouds Layer */}
      <div className="clouds-layer">
        {clouds.map((cloud, index) => (
          <div
            key={index}
            className="cloud"
            style={{
              width: cloud.width,
              height: cloud.height,
              top: cloud.top,
              left: cloud.left,
            }}
          />
        ))}
      </div>
      
      {/* Hills Layer */}
      <div className="hills-layer">
        {hills.map((hill, index) => (
          <div
            key={index}
            className="hill"
            style={{
              width: hill.width,
              height: hill.height,
              left: hill.left,
            }}
          />
        ))}
      </div>
      
      {/* Ground Top Grass */}
      <div className="ground-top" />
      
      {/* Checkered Ground */}
      <div className="ground-layer" />
      
      {/* Decorative Rings floating in background */}
      <div className="absolute bottom-[30%] left-[10%] opacity-30">
        <div className="ring" style={{ animationDuration: '2s' }} />
      </div>
      <div className="absolute bottom-[35%] left-[80%] opacity-20">
        <div className="ring" style={{ animationDuration: '2.5s' }} />
      </div>
      <div className="absolute bottom-[40%] left-[50%] opacity-25">
        <div className="ring" style={{ animationDuration: '1.8s' }} />
      </div>
    </div>
  );
};

export default ParallaxBackground;
