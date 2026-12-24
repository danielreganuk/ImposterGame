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
    color: 'from-emerald-400 to-teal-500',
    title: '1. Peek Privately',
    body: 'Everyone gets the same Category & Secret Word — except the Imposter, who only sees the Category! Slide up the card at the bottom to peek, then let go to hide it.',
  },
  {
    icon: MessageCircle,
    color: 'from-amber-400 to-orange-500',
    title: '2. Give Short Clues',
    body: 'Take turns saying a short verbal clue out loud. Be specific enough to prove you know the word, but vague enough so the Imposter cannot guess it!',
  },
  {
    icon: Vote,
    color: 'from-rose-400 to-pink-600',
    title: '3. Debate & Vote',
    body: 'Discuss who sounded suspicious, then secretly vote on your phones. Ties trigger an instant runoff vote between the tied suspects!',
  },
  {
    icon: ShieldAlert,
    color: 'from-violet-400 to-indigo-600',
    title: '4. Catch the Imposter',
    body: 'If the group votes out the Imposter, they get ONE last shot to guess the secret word and steal the win. Otherwise, the players win!',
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
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[88dvh] bg-gradient-to-b from-[#1B1642] to-[#110D2B] border-t sm:border border-white/20 rounded-t-[2rem] sm:rounded-[2rem] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-white/10">
              <div>
                <h2 className="font-display font-bold text-2xl text-white">
                  How to Play
                </h2>
                <p className="text-xs font-semibold text-white/60">
                  Takes 30 seconds to learn • Best with 3–20 friends
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close how to play"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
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
                    className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/7 border border-white/10"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center shrink-0 shadow-md`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-white">
                        {step.title}
                      </h3>
                      <p className="text-xs text-white/75 leading-relaxed mt-0.5">
                        {step.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 pb-safe border-t border-white/10 bg-black/20">
              <TactileButton
                variant="gold"
                size="md"
                fullWidth
                onClick={onClose}
              >
                Got it, let’s play!
              </TactileButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
