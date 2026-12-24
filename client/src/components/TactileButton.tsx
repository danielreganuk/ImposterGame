import React from 'react';
import { motion } from 'framer-motion';
import { haptics } from '../lib/haptics';
import { sound } from '../lib/sound';

type Variant = 'gold' | 'coral' | 'emerald' | 'violet' | 'glass' | 'danger' | 'white';

interface TactileButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  silent?: boolean;
}

const VARIANT_STYLES: Record<Variant, string> = {
  gold: 'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-400 text-[#261400] shadow-[0_5px_0_#B45309,0_10px_24px_rgba(245,158,11,0.35)] border-t border-amber-100/80',
  coral:
    'bg-gradient-to-b from-rose-400 via-rose-500 to-pink-600 text-white shadow-[0_5px_0_#9F1239,0_10px_24px_rgba(244,63,94,0.35)] border-t border-rose-200/60',
  emerald:
    'bg-gradient-to-b from-emerald-300 via-emerald-400 to-teal-500 text-[#04261E] shadow-[0_5px_0_#0F766E,0_10px_24px_rgba(16,185,129,0.35)] border-t border-emerald-100/70',
  violet:
    'bg-gradient-to-b from-violet-400 via-purple-500 to-indigo-600 text-white shadow-[0_5px_0_#4C1D95,0_10px_24px_rgba(139,92,246,0.35)] border-t border-violet-200/60',
  danger:
    'bg-gradient-to-b from-red-500 to-rose-700 text-white shadow-[0_5px_0_#7F1D1D,0_10px_24px_rgba(225,29,72,0.35)] border-t border-red-300/40',
  white:
    'bg-gradient-to-b from-white to-slate-100 text-[#18153A] shadow-[0_5px_0_#94A3B8,0_10px_22px_rgba(0,0,0,0.22)] border-t border-white',
  glass:
    'bg-white/12 hover:bg-white/18 text-white border border-white/20 shadow-[0_4px_0_rgba(0,0,0,0.3)] backdrop-blur-md',
};

const SIZE_STYLES = {
  sm: 'py-2.5 px-4 text-sm rounded-xl gap-1.5',
  md: 'py-3.5 px-5 text-base rounded-2xl gap-2',
  lg: 'py-4 px-6 text-lg rounded-2xl gap-2.5',
};

export const TactileButton: React.FC<TactileButtonProps> = ({
  variant = 'gold',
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
      whileTap={disabled ? undefined : { y: 4, scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 550, damping: 28 }}
      disabled={disabled}
      onClick={handleClick}
      className={`font-display font-bold tracking-wide inline-flex items-center justify-center select-none cursor-pointer transition-opacity ${
        VARIANT_STYLES[variant]
      } ${SIZE_STYLES[size]} ${fullWidth ? 'w-full' : ''} ${
        disabled ? 'opacity-45 cursor-not-allowed saturate-50' : ''
      } ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{children}</span>
    </motion.button>
  );
};
