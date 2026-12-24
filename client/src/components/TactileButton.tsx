import React from 'react';
import { motion } from 'framer-motion';
import { haptics } from '../lib/haptics';
import { sound } from '../lib/sound';

type Variant =
  | 'primary'
  | 'ink'
  | 'forest'
  | 'ochre'
  | 'paper'
  | 'subtle'
  | 'subtleDark'
  | 'danger';

interface TactileButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  silent?: boolean;
}

const VARIANT_STYLES: Record<Variant, string> = {
  primary:
    'bg-[#D95334] hover:bg-[#CC4A2C] text-[#FFFDF9] border-2 border-[#1D1A16] shadow-[0_4px_0_#1D1A16]',
  ink:
    'bg-[#1D1A16] hover:bg-[#2C2822] text-[#FFFDF9] border-2 border-[#1D1A16] shadow-[0_4px_0_#0A0908]',
  forest:
    'bg-[#255C43] hover:bg-[#1E4D38] text-[#FFFDF9] border-2 border-[#1D1A16] shadow-[0_4px_0_#1D1A16]',
  ochre:
    'bg-[#E8B243] hover:bg-[#DFA735] text-[#1D1A16] border-2 border-[#1D1A16] shadow-[0_4px_0_#1D1A16]',
  paper:
    'bg-[#FFFDF9] hover:bg-[#FAF5EB] text-[#1D1A16] border-2 border-[#1D1A16] shadow-[0_4px_0_#1D1A16]',
  subtle:
    'bg-[#1D1A16]/7 hover:bg-[#1D1A16]/12 text-[#1D1A16] border-[1.5px] border-[#1D1A16]/18 shadow-[0_2px_0_rgba(29,26,22,0.12)]',
  subtleDark:
    'bg-[#FFFDF9]/10 hover:bg-[#FFFDF9]/16 text-[#F5EFE4] border-[1.5px] border-[#FFFDF9]/22 shadow-[0_2px_0_rgba(0,0,0,0.3)]',
  danger:
    'bg-[#A82B2B] hover:bg-[#932424] text-[#FFFDF9] border-2 border-[#1D1A16] shadow-[0_4px_0_#1D1A16]',
};

const SIZE_STYLES = {
  sm: 'py-2.5 px-3.5 text-sm rounded-xl gap-1.5',
  md: 'py-3.5 px-5 text-[15px] rounded-2xl gap-2',
  lg: 'py-4 px-6 text-base rounded-2xl gap-2.5',
};

export const TactileButton: React.FC<TactileButtonProps> = ({
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  icon,
  silent = false,
  disabled,
  onClick,
  children,
  className = '',
  type = 'button',
  ...rest
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!silent) {
      haptics.tap();
      sound.pop();
    }
    onClick?.(e);
  };

  return (
    <motion.button
      type={type}
      whileTap={disabled ? undefined : { y: 3 }}
      transition={{ type: 'spring', stiffness: 650, damping: 32 }}
      disabled={disabled}
      onClick={handleClick}
      className={`font-bold tracking-tight inline-flex items-center justify-center select-none cursor-pointer transition-colors ${
        VARIANT_STYLES[variant]
      } ${SIZE_STYLES[size]} ${fullWidth ? 'w-full' : ''} ${
        disabled ? 'opacity-40 cursor-not-allowed shadow-none translate-y-[2px]' : ''
      } ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{children}</span>
    </motion.button>
  );
};
