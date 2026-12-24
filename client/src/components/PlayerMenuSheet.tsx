import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crown, UserMinus, X } from 'lucide-react';
import type { PublicPlayer } from '@shared/types';
import { PlayerAvatar } from './PlayerAvatar';
import { TactileButton } from './TactileButton';

interface PlayerMenuSheetProps {
  player: PublicPlayer | null;
  onClose: () => void;
  onTransferHost: (playerId: string) => void;
  onKick: (playerId: string) => void;
}

export const PlayerMenuSheet: React.FC<PlayerMenuSheetProps> = ({
  player,
  onClose,
  onTransferHost,
  onKick,
}) => {
  return (
    <AnimatePresence>
      {player && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] bg-gradient-to-b from-[#1E2459] to-[#11153A] border-t sm:border border-white/20 rounded-t-[2rem] sm:rounded-[2rem] p-5 pb-safe shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <PlayerAvatar
                  avatarId={player.avatarId}
                  colorIndex={player.colorIndex}
                  size="md"
                  connected={player.connected}
                />
                <div>
                  <h3 className="font-display font-bold text-xl text-white">
                    {player.name}
                  </h3>
                  <p className="text-xs font-semibold text-white/55">
                    {player.connected ? 'Connected' : 'Reconnecting...'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <TactileButton
                variant="gold"
                size="md"
                fullWidth
                disabled={!player.connected}
                icon={<Crown className="w-5 h-5" />}
                onClick={() => {
                  onTransferHost(player.id);
                  onClose();
                }}
              >
                Make Host
              </TactileButton>

              <TactileButton
                variant="danger"
                size="md"
                fullWidth
                icon={<UserMinus className="w-5 h-5" />}
                onClick={() => {
                  onKick(player.id);
                  onClose();
                }}
              >
                Remove from Lobby
              </TactileButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
