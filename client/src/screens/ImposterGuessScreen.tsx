import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, ShieldAlert, Sparkles } from 'lucide-react';
import type { ClientGameState } from '@shared/types';
import { CountdownRing } from '../components/CountdownRing';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TactileButton } from '../components/TactileButton';
import { haptics } from '../lib/haptics';
import { sound } from '../lib/sound';

interface ImposterGuessScreenProps {
  state: ClientGameState;
  serverOffsetMs: number;
  onSubmitGuess: (guess: string) => void;
  onSkipGuess: () => void;
}

export const ImposterGuessScreen: React.FC<ImposterGuessScreenProps> = ({
  state,
  serverOffsetMs,
  onSubmitGuess,
  onSkipGuess,
}) => {
  const [guess, setGuess] = useState('');

  const caughtImposter = state.players.find(
    (p) => p.id === state.caughtImposterId
  );
  const amICaughtImposter =
    state.youId === state.caughtImposterId || state.yourRole === 'imposter';
  const isHost = state.youId === state.hostId;

  useEffect(() => {
    haptics.dramatic();
    sound.imposterSting();
  }, [state.roundNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim()) return;
    onSubmitGuess(guess.trim());
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-4 pb-safe pt-2 overflow-y-auto no-scrollbar">
      {/* Dramatic Flip Reveal Card */}
      <motion.div
        initial={{ rotateY: 75, opacity: 0, scale: 0.92 }}
        animate={{ rotateY: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 22 }}
        className="rounded-[1.75rem] bg-[#461C20] border-2 border-[#E8B243]/60 p-5 text-center shadow-xl"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8B243] text-[#1D1A16] text-xs font-bold uppercase tracking-[0.14em] mb-3">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Imposter Caught</span>
        </div>

        {caughtImposter && (
          <div className="flex justify-center mb-3">
            <PlayerAvatar
              avatarId={caughtImposter.avatarId}
              colorIndex={caughtImposter.colorIndex}
              size="xl"
              ringHighlight
            />
          </div>
        )}

        <h1 className="font-display font-bold text-3xl text-[#FFFDF9] leading-tight">
          {caughtImposter?.name ?? 'They'} was the Imposter!
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#E9CFCB]">
          Not over yet — they get{' '}
          <span className="text-[#E8B243] font-bold">one final guess</span> at
          the secret word to steal the round.
        </p>

        <div className="mt-4 flex items-center justify-center gap-3">
          <div className="px-3.5 py-1.5 rounded-full bg-[#2B1013] border border-[#F5EFE4]/15 text-xs font-bold text-[#F5EFE4]">
            {state.category?.emoji} {state.category?.name}
          </div>
          {state.guessEndsAt && (
            <CountdownRing
              endsAt={state.guessEndsAt}
              totalSeconds={45}
              serverOffsetMs={serverOffsetMs}
              size={62}
              strokeWidth={5}
              accentColor="#E8B243"
              darkSurface
            />
          )}
        </div>
      </motion.div>

      {/* Imposter Guess Form OR Crew Suspense View */}
      {amICaughtImposter ? (
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          onSubmit={handleSubmit}
          className="mt-4 rounded-[1.5rem] bg-[#FFFDF9] text-[#1D1A16] border-2 border-[#1D1A16] shadow-[0_4px_0_#1D1A16] p-4 space-y-3"
        >
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#A82B2B] flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Your Last Chance to Win</span>
            </span>
            <p className="text-xs font-medium text-[#6B6153] mt-1">
              Type what you think the secret word was:
            </p>
          </div>

          <input
            type="text"
            autoFocus
            maxLength={60}
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Type your guess..."
            className="w-full text-center font-display font-bold text-2xl bg-[#F5EFE4] border-2 border-[#1D1A16]/25 focus:border-[#1D1A16] rounded-2xl px-4 py-3 text-[#1D1A16] placeholder:text-[#ABA08F] outline-none"
          />

          <TactileButton
            type="submit"
            variant="ochre"
            size="lg"
            fullWidth
            disabled={!guess.trim()}
            icon={<Send className="w-5 h-5" />}
          >
            Lock In Final Guess
          </TactileButton>

          <button
            type="button"
            onClick={onSkipGuess}
            className="w-full py-1.5 text-xs font-bold text-[#7A6F5E] hover:text-[#1D1A16] transition cursor-pointer"
          >
            I have no idea — Give Up
          </button>
        </motion.form>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-4 space-y-3"
        >
          <div className="rounded-[1.5rem] bg-[#260E11] border border-[#F5EFE4]/15 p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8B243] mb-1">
              Hold Your Breath
            </p>
            <p className="font-display font-bold text-xl text-[#FFFDF9]">
              Waiting for {caughtImposter?.name ?? 'the Imposter'} to guess...
            </p>
            {state.yourSecretWord && (
              <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#3E191E] border border-[#F5EFE4]/15 text-xs font-semibold text-[#F5EFE4]">
                <span>Secret Word:</span>
                <span className="text-[#E8B243] font-display font-bold text-sm">
                  {state.yourSecretWord}
                </span>
              </div>
            )}
            <p className="text-[11px] font-medium text-[#C9ABA7] mt-2">
              Shhh — don’t give it away while they’re typing!
            </p>
          </div>

          {isHost && (
            <TactileButton
              variant="subtleDark"
              size="sm"
              fullWidth
              onClick={onSkipGuess}
            >
              Skip Guess (No Answer)
            </TactileButton>
          )}
        </motion.div>
      )}
    </div>
  );
};
