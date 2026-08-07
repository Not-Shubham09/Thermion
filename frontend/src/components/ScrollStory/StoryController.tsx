import React from 'react';
import { useScrollStory } from '../../hooks/useScrollStory';

interface StoryControllerProps {
  children: (scrollProgress: number) => React.ReactNode;
}

export const StoryController: React.FC<StoryControllerProps> = ({ children }) => {
  const scrollProgress = useScrollStory();
  return <>{children(scrollProgress)}</>;
};

export default StoryController;
