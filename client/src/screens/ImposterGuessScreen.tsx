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
    <div className="flex-1 flex flex-col justify-between px-5 pb-safe pt-2 overflow-y-auto no-scrollbar">
      {/* Dramatic Flip Reveal Hero */}
      <motion.div
        initial={{ rotateY: 90, opacity: 0, scale: 0.85 }}
        animate={{ rotateY: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 20 }}
        className="rounded-[2rem] bg-gradient-to-b from-rose-500/35 via-red-600/25 to-black/45 border-2 border-rose-400/75 p-5 text-center shadow-[0_0_60px_rgba(244,63,94,0.4)]"
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-500 text-white text-xs font-extrabold uppercase tracking-widest mb-3 shadow-lg">
          <ShieldAlert className="w-4 h-4" />
          <span>Imposter Caught!</span>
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

        <h1 className="font-display font-bold text-3xl text-white leading-tight">
          {caughtImposter?.name ?? 'They'} WAS THE IMPOSTER!
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm font-semibold text-rose-100/85">
          Not over yet! They get{' '}
          <span className="text-amber-300 font-extrabold">one final guess</span>{' '}
          at the secret word to steal the win!
        </p>

        <div className="mt-3 flex items-center justify-center gap-3">
          <div className="px-3 py-1 rounded-full bg-black/35 border border-white/15 text-xs font-bold text-amber-200">
            {state.category?.emoji} {state.category?.name}
          </div>
          {state.guessEndsAt && (
            <CountdownRing
              endsAt={state.guessEndsAt}
              totalSeconds={45}
              serverOffsetMs={serverOffsetMs}
              size={64}
              strokeWidth={5}
              accentColor="#FBBF24"
            />
          )}
        </div>
      </motion.div>

      {/* Imposter Guess Form OR Crew Suspense View */}
      {amICaughtImposter ? (
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          onSubmit={handleSubmit}
          className="mt-4 rounded-[1.75rem] bg-black/35 border border-amber-300/40 p-4 space-y-3"
        >
          <div className="text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-300 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Your Last Chance to Win!</span>
            </span>
            <p className="text-xs text-white/75 mt-1">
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
            className="w-full text-center font-display font-bold text-2xl bg-white/12 border-2 border-amber-300/60 focus:border-amber-300 rounded-2xl px-4 py-3.5 text-white placeholder:text-white/30 outline-none"
          />

          <TactileButton
            type="submit"
            variant="gold"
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
            className="w-full py-2 text-xs font-bold text-white/55 hover:text-white/85 transition cursor-pointer"
          >
            I have no idea — Give Up
          </button>
        </motion.form>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-4 space-y-3"
        >
          <div className="rounded-[1.75rem] bg-black/35 border border-white/15 p-5 text-center">
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-300 mb-1">
              Hold Your Breath!
            </p>
            <p className="font-display font-bold text-xl text-white">
              Waiting for {caughtImposter?.name ?? 'the Imposter'} to guess...
            </p>
            {state.yourSecretWord && (
              <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-white/85">
                <span>Secret Word:</span>
                <span className="text-amber-300 font-display text-sm">
                  {state.yourSecretWord}
                </span>
              </div>
            )}
            <p className="text-[11px] font-semibold text-white/55 mt-2">
              Shhh! Don’t blurt it out while they’re typing!
            </p>
          </div>

          {isHost && (
            <TactileButton
              variant="glass"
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
