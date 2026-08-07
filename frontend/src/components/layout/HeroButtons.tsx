import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { Zap, ArrowRight } from 'lucide-react';
import { fadeUpVariants } from '../../styles/animations';

interface HeroButtonsProps {
  onLaunch?: () => void;
  onExplore?: () => void;
}

export const HeroButtons: React.FC<HeroButtonsProps> = ({ onLaunch, onExplore }) => {
  return (
    <motion.div variants={fadeUpVariants} className="flex flex-wrap items-center gap-4 pt-2">
      {/* Button 1: Launch Thermion */}
      <Button
        size="lg"
        variant="primary"
        icon={Zap}
        iconPosition="right"
        onClick={onLaunch}
      >
        Launch Thermion
      </Button>

      {/* Button 2: Explore Technology */}
      <Button
        size="lg"
        variant="secondary"
        icon={ArrowRight}
        iconPosition="right"
        onClick={onExplore}
      >
        Explore Technology
      </Button>
    </motion.div>
  );
};

export default HeroButtons;
