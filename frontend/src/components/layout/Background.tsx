import React from 'react';

export const Background: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#040507]">
      
      {/* Animated Deep Electric Radial Gradients */}
      <div className="absolute -top-40 -left-40 w-[30rem] h-[30rem] rounded-full bg-cyan-600/15 blur-[120px] animate-pulse" />
      <div className="absolute top-1/3 -right-40 w-[35rem] h-[35rem] rounded-full bg-blue-600/15 blur-[140px]" />
      <div className="absolute -bottom-40 left-1/3 w-[40rem] h-[40rem] rounded-full bg-indigo-600/10 blur-[160px]" />

      {/* Deep Radial Mask Haze */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#040507_90%)] opacity-80" />

    </div>
  );
};

export default Background;
