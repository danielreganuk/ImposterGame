import React, { useEffect, useState } from 'react';

interface CountdownRingProps {
  endsAt: number | null;
  totalSeconds: number;
  serverOffsetMs: number;
  size?: number;
  strokeWidth?: number;
  accentColor?: string;
  darkSurface?: boolean;
}

export const CountdownRing: React.FC<CountdownRingProps> = ({
  endsAt,
  totalSeconds,
  serverOffsetMs,
  size = 86,
  strokeWidth = 6,
  accentColor = '#D95334',
  darkSurface = false,
}) => {
  const [remainingMs, setRemainingMs] = useState<number>(() => {
    if (!endsAt) return 0;
    return Math.max(0, endsAt - (Date.now() + serverOffsetMs));
  });

  useEffect(() => {
    if (!endsAt) {
      setRemainingMs(0);
      return;
    }
    const tick = () => {
      setRemainingMs(Math.max(0, endsAt - (Date.now() + serverOffsetMs)));
    };
    tick();
    const id = setInterval(tick, 150);
    return () => clearInterval(id);
  }, [endsAt, serverOffsetMs]);

  if (!endsAt || totalSeconds <= 0) return null;

  const remainingSec = Math.ceil(remainingMs / 1000);
  const progress = Math.max(
    0,
    Math.min(1, remainingMs / (totalSeconds * 1000))
  );
  const isUrgent = remainingSec <= 10 && remainingSec > 0;
  const isExpired = remainingSec === 0;

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const display =
    mins > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${secs}s`;

  const strokeColor = isExpired || isUrgent ? '#A82B2B' : accentColor;
  const trackColor = darkSurface
    ? 'rgba(245,239,228,0.16)'
    : 'rgba(29,26,22,0.12)';
  const fillColor = darkSurface ? 'rgba(0,0,0,0.22)' : '#FFFDF9';

  return (
    <div
      className={`relative inline-flex items-center justify-center ${
        isUrgent ? 'animate-pulse' : ''
      }`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill={fillColor}
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 150ms linear, stroke 300ms' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`font-mono-code font-bold leading-none ${
            size >= 90 ? 'text-xl' : 'text-sm'
          } ${
            isExpired || isUrgent
              ? darkSurface
                ? 'text-[#F29D8C]'
                : 'text-[#A82B2B]'
              : darkSurface
              ? 'text-[#F5EFE4]'
              : 'text-[#1D1A16]'
          }`}
        >
          {isExpired ? 'TIME' : display}
        </span>
      </div>
    </div>
  );
};
