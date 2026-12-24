import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, MessageCircle, ShieldAlert, Vote, X } from 'lucide-react';
import { TactileButton } from './TactileButton';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: Eye,
    bg: '#2F6F73',
    title: '1. Lift to Peek',
    body: 'Everyone receives the same Category and Secret Word — except the Imposter, who only sees the Category. Gently lift the bottom flap to peek, then let go to close it.',
  },
  {
    icon: MessageCircle,
    bg: '#D95334',
    title: '2. Give Short Clues',
    body: 'Take turns saying a short verbal clue out loud. Prove you know the word without making it so obvious that the Imposter can guess it.',
  },
  {
    icon: Vote,
    bg: '#6C5E96',
    title: '3. Debate & Vote',
    body: 'Discuss who sounded unsure, then vote secretly on your phones. Ties trigger a quick runoff vote between the tied suspects.',
  },
  {
    icon: ShieldAlert,
    bg: '#255C43',
    title: '4. Catch the Imposter',
    body: 'If you vote out the Imposter, they get one last shot to guess the secret word and steal the win. Otherwise, the players win!',
  },
];

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  open,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#1D1A16]/65 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[88dvh] bg-[#F7F2E8] text-[#1D1A16] border-t-2 sm:border-2 border-[#1D1A16] rounded-t-[1.75rem] sm:rounded-[1.75rem] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-5 pt-5 pb-3.5 flex items-center justify-between border-b border-[#1D1A16]/12">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#1D1A16]">
                  How to Play
                </h2>
                <p className="text-xs font-medium text-[#6B6153]">
                  Takes 30 seconds to learn • Best with 3–20 friends
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close how to play"
                className="w-9 h-9 rounded-full bg-[#1D1A16]/8 hover:bg-[#1D1A16]/14 flex items-center justify-center text-[#1D1A16] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 overflow-y-auto no-scrollbar">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#FFFDF9] border border-[#1D1A16]/12 shadow-xs"
                  >
                    <div
                      style={{ backgroundColor: step.bg }}
                      className="w-10 h-10 rounded-xl border-[1.5px] border-[#1D1A16] flex items-center justify-center shrink-0"
                    >
                      <Icon className="w-5 h-5 text-[#FFFDF9]" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-[#1D1A16]">
                        {step.title}
                      </h3>
                      <p className="text-xs text-[#544B3F] leading-relaxed mt-0.5">
                        {step.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 pb-safe border-t border-[#1D1A16]/12 bg-[#EFE8DA]">
              <TactileButton
                variant="ink"
                size="md"
                fullWidth
                onClick={onClose}
              >
                Got it, let’s play
              </TactileButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
