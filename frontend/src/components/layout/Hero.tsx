import React from 'react';
import { HeroContent } from './HeroContent';
import { HeroButtons } from './HeroButtons';
import { ScrollIndicator } from './ScrollIndicator';
import { HeroTransition } from '../ScrollStory/HeroTransition';

interface HeroProps {
  scrollProgress?: number;
  onLaunch?: () => void;
  onExplore?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ scrollProgress = 0, onLaunch, onExplore }) => {
  return (
    <section id="home" className="relative w-full min-h-screen flex flex-col justify-between pt-28 pb-10 px-6 lg:px-12 z-10 overflow-hidden pointer-events-none">
      
      {/* Main Fullscreen Split Grid */}
      <div className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 my-auto">
        
        {/* Left Side Content & Buttons wrapped in HeroTransition */}
        <div className="lg:col-span-6 xl:col-span-7 space-y-8 pointer-events-auto">
          <HeroTransition scrollProgress={scrollProgress}>
            <HeroContent />
            <div className="mt-8">
              <HeroButtons onLaunch={onLaunch} onExplore={onExplore} />
            </div>
          </HeroTransition>
        </div>

        {/* Right Side Empty Spacer (3D Canvas is hosted globally in background/viewport) */}
        <div className="lg:col-span-6 xl:col-span-5 pointer-events-none hidden lg:block" />

      </div>

      {/* Bottom Animated Scroll Indicator */}
      <div className="w-full flex justify-center pt-6 pointer-events-auto">
        <ScrollIndicator />
      </div>

    </section>
  );
};

export default Hero;
