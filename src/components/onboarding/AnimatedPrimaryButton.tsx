import React from 'react';
import { motion } from 'motion/react';

interface AnimatedPrimaryButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  variant?: 'yellow' | 'green';
}

export const AnimatedPrimaryButton: React.FC<AnimatedPrimaryButtonProps> = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'yellow',
}) => {
  const styles =
    variant === 'yellow'
      ? 'bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] shadow-lg shadow-[#FACC15]/25'
      : 'bg-[#144D36] hover:bg-[#0D3827] text-white shadow-lg shadow-[#144D36]/20';

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.975 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full min-h-[54px] px-6 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-colors disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144D36] ${styles}`}
    >
      {children}
    </motion.button>
  );
};
