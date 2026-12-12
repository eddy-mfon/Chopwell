import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface StepTransitionProps {
  stepKey: string | number;
  direction?: number;
  children: React.ReactNode;
}

const variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 24 : -24,
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -24 : 24,
    scale: 0.985,
  }),
};

export const StepTransition: React.FC<StepTransitionProps> = ({
  stepKey,
  direction = 1,
  children,
}) => {
  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.div
        key={stepKey}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};
