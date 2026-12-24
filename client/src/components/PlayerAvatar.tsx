import React from 'react';
import { Crown } from 'lucide-react';
import { AVATAR_PALETTES } from '../lib/avatars';

interface PlayerAvatarProps {
  avatarId: number;
  colorIndex: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isHost?: boolean;
  connected?: boolean;
  ringHighlight?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

function AvatarGlyph({ id }: { id: number }) {
  const idx = ((id % 12) + 12) % 12;
  switch (idx) {
    case 0: // Fox
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <path d="M14 14L25 24L13 30Z" fill="#FFF7ED" />
          <path d="M50 14L39 24L51 30Z" fill="#FFF7ED" />
          <ellipse cx="32" cy="36" rx="18" ry="15" fill="#FFF7ED" />
          <path d="M16 34C22 39 27 42 32 48C37 42 42 39 48 34C48 44 41 51 32 51C23 51 16 44 16 34Z" fill="#FFFFFF" />
          <circle cx="24.5" cy="33" r="3" fill="#1E1B4B" />
          <circle cx="39.5" cy="33" r="3" fill="#1E1B4B" />
          <circle cx="25.5" cy="32" r="1" fill="#FFFFFF" />
          <circle cx="40.5" cy="32" r="1" fill="#FFFFFF" />
          <ellipse cx="32" cy="40" rx="3.2" ry="2.2" fill="#1E1B4B" />
        </svg>
      );
    case 1: // Cat
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <path d="M15 16L27 25H15Z" fill="#FFFBEB" />
          <path d="M49 16L37 25H49Z" fill="#FFFBEB" />
          <circle cx="32" cy="36" r="17" fill="#FFFBEB" />
          <circle cx="25" cy="34" r="3" fill="#1E1B4B" />
          <circle cx="39" cy="34" r="3" fill="#1E1B4B" />
          <circle cx="26" cy="33" r="1" fill="#FFF" />
          <circle cx="40" cy="33" r="1" fill="#FFF" />
          <path d="M29 40L32 42.5L35 40" stroke="#F43F5E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 37H20M44 37H52M13 42H20M44 42H51" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 2: // Panda
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <circle cx="18" cy="21" r="7" fill="#1E1B4B" />
          <circle cx="46" cy="21" r="7" fill="#1E1B4B" />
          <circle cx="32" cy="36" r="17" fill="#FFFFFF" />
          <ellipse cx="24" cy="35" rx="5" ry="6" transform="rotate(-15 24 35)" fill="#1E1B4B" />
          <ellipse cx="40" cy="35" rx="5" ry="6" transform="rotate(15 40 35)" fill="#1E1B4B" />
          <circle cx="24.5" cy="34" r="2" fill="#FFFFFF" />
          <circle cx="39.5" cy="34" r="2" fill="#FFFFFF" />
          <ellipse cx="32" cy="42" rx="3" ry="2" fill="#1E1B4B" />
        </svg>
      );
    case 3: // Alien
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <path d="M23 19L19 11M41 19L45 11" stroke="#ECFDF5" strokeWidth="3" strokeLinecap="round" />
          <circle cx="19" cy="11" r="3.5" fill="#FDE047" />
          <circle cx="45" cy="11" r="3.5" fill="#FDE047" />
          <ellipse cx="32" cy="36" rx="17" ry="15" fill="#ECFDF5" />
          <circle cx="23" cy="34" r="3.5" fill="#1E1B4B" />
          <circle cx="32" cy="31" r="3.8" fill="#1E1B4B" />
          <circle cx="41" cy="34" r="3.5" fill="#1E1B4B" />
          <circle cx="33" cy="30" r="1.2" fill="#FFF" />
          <path d="M25 43C28 46.5 36 46.5 39 43" stroke="#1E1B4B" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 4: // Ghost
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <path d="M16 34C16 23 23 15 32 15C41 15 48 23 48 34V50L42 45L37 50L32 45L27 50L22 45L16 50V34Z" fill="#FFFFFF" />
          <circle cx="26" cy="32" r="3.3" fill="#1E1B4B" />
          <circle cx="38" cy="32" r="3.3" fill="#1E1B4B" />
          <ellipse cx="32" cy="39" rx="3" ry="3.6" fill="#F43F5E" />
        </svg>
      );
    case 5: // Frog
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <circle cx="22" cy="23" r="7.5" fill="#ECFCCB" />
          <circle cx="42" cy="23" r="7.5" fill="#ECFCCB" />
          <ellipse cx="32" cy="38" rx="19" ry="14" fill="#ECFCCB" />
          <circle cx="22" cy="23" r="3.3" fill="#1E1B4B" />
          <circle cx="42" cy="23" r="3.3" fill="#1E1B4B" />
          <circle cx="23" cy="22" r="1.2" fill="#FFF" />
          <circle cx="43" cy="22" r="1.2" fill="#FFF" />
          <path d="M21 40C25 46 39 46 43 40" stroke="#1E1B4B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="19" cy="38" r="2.5" fill="#FDA4AF" />
          <circle cx="45" cy="38" r="2.5" fill="#FDA4AF" />
        </svg>
      );
    case 6: // Bear
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <circle cx="18" cy="21" r="7" fill="#FEF3C7" />
          <circle cx="46" cy="21" r="7" fill="#FEF3C7" />
          <circle cx="18" cy="21" r="3.5" fill="#F59E0B" />
          <circle cx="46" cy="21" r="3.5" fill="#F59E0B" />
          <circle cx="32" cy="36" r="17" fill="#FEF3C7" />
          <ellipse cx="32" cy="41" rx="7.5" ry="6" fill="#FFFFFF" />
          <circle cx="24.5" cy="33" r="2.8" fill="#1E1B4B" />
          <circle cx="39.5" cy="33" r="2.8" fill="#1E1B4B" />
          <ellipse cx="32" cy="39" rx="3.2" ry="2.2" fill="#1E1B4B" />
        </svg>
      );
    case 7: // Robot
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <line x1="32" y1="12" x2="32" y2="21" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="11" r="3.5" fill="#FACC15" />
          <rect x="15" y="21" width="34" height="28" rx="9" fill="#F8FAFC" />
          <rect x="20" y="27" width="24" height="10" rx="5" fill="#1E1B4B" />
          <circle cx="26.5" cy="32" r="2.8" fill="#38BDF8" />
          <circle cx="37.5" cy="32" r="2.8" fill="#38BDF8" />
          <rect x="25" y="42" width="14" height="3.2" rx="1.6" fill="#94A3B8" />
        </svg>
      );
    case 8: // Duck
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <path d="M29 14C31 11 35 12 34 17" stroke="#FEF9C3" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="35" r="17" fill="#FEF08A" />
          <circle cx="25" cy="32" r="3" fill="#1E1B4B" />
          <circle cx="39" cy="32" r="3" fill="#1E1B4B" />
          <circle cx="26" cy="31" r="1" fill="#FFF" />
          <circle cx="40" cy="31" r="1" fill="#FFF" />
          <ellipse cx="32" cy="40" rx="8" ry="4.5" fill="#F97316" />
        </svg>
      );
    case 9: // Octopus
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <circle cx="32" cy="31" r="16" fill="#FDF2F8" />
          <path d="M18 44C16 49 21 52 24 47M27 46C27 52 32 52 32 46M37 46C37 52 42 52 42 46M46 44C48 49 43 52 40 47" stroke="#FDF2F8" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="26" cy="31" r="3.2" fill="#1E1B4B" />
          <circle cx="38" cy="31" r="3.2" fill="#1E1B4B" />
          <circle cx="27" cy="30" r="1.1" fill="#FFF" />
          <circle cx="39" cy="30" r="1.1" fill="#FFF" />
          <path d="M29 37C31 39 33 39 35 37" stroke="#EC4899" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 10: // Bunny
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <ellipse cx="24" cy="18" rx="4.5" ry="11" fill="#FFFFFF" />
          <ellipse cx="40" cy="18" rx="4.5" ry="11" fill="#FFFFFF" />
          <ellipse cx="24" cy="18" rx="2.2" ry="7" fill="#FDA4AF" />
          <ellipse cx="40" cy="18" rx="2.2" ry="7" fill="#FDA4AF" />
          <circle cx="32" cy="38" r="15.5" fill="#FFFFFF" />
          <circle cx="26" cy="36" r="2.8" fill="#1E1B4B" />
          <circle cx="38" cy="36" r="2.8" fill="#1E1B4B" />
          <ellipse cx="32" cy="40.5" rx="2.5" ry="1.8" fill="#FB7185" />
        </svg>
      );
    default: // Secret Agent / Mask
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <circle cx="32" cy="35" r="17" fill="#FEF2F2" />
          <path d="M16 30C21 26 27 27 32 30C37 27 43 26 48 30L46 39C41 41 36 39 32 36C28 39 23 41 18 39L16 30Z" fill="#1E1B4B" />
          <ellipse cx="24.5" cy="33.5" rx="3.4" ry="2.3" fill="#FFFFFF" />
          <ellipse cx="39.5" cy="33.5" rx="3.4" ry="2.3" fill="#FFFFFF" />
          <path d="M27 44C30 46 34 46 37 44" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  avatarId,
  colorIndex,
  size = 'md',
  isHost = false,
  connected = true,
  ringHighlight = false,
  className = '',
}) => {
  const palette =
    AVATAR_PALETTES[((colorIndex % AVATAR_PALETTES.length) + AVATAR_PALETTES.length) % AVATAR_PALETTES.length];

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      <div
        className={`${SIZE_CLASSES[size]} rounded-2xl bg-gradient-to-br ${palette.bg} flex items-center justify-center shadow-lg border-2 border-white/30 relative overflow-hidden transition-transform ${
          !connected ? 'opacity-50 grayscale' : ''
        } ${ringHighlight ? 'ring-3 ring-amber-300 ring-offset-2 ring-offset-black/30' : ''}`}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-white/25 pointer-events-none" />
        <AvatarGlyph id={avatarId} />
      </div>

      {isHost && (
        <div
          title="Host"
          className="absolute -top-2 -right-1.5 w-5 h-5 rounded-full bg-amber-400 border-2 border-[#161233] flex items-center justify-center shadow-md"
        >
          <Crown className="w-3 h-3 text-[#2B1900] fill-amber-900/30" />
        </div>
      )}

      {!connected && (
        <div
          title="Reconnecting..."
          className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-[#161233]"
        />
      )}
    </div>
  );
};
