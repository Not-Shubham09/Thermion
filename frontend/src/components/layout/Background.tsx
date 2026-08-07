import React from 'react';

export const Background: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100">
      
      {/* Animated Light Radial Gradients */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-cyan-400/10 blur-3xl animate-pulse" />
      <div className="absolute top-1/3 -right-40 w-[30rem] h-[30rem] rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute -bottom-40 left-1/3 w-[35rem] h-[35rem] rounded-full bg-indigo-500/10 blur-3xl" />

      {/* Subtle Grid Accent */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30" />

    </div>
  );
};

export default Background;
