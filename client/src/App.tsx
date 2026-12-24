import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type {
  ActionResult,
  ClientGameState,
  HostSettings,
  PublicPlayer,
} from '@shared/types';
import { GameShell, resolveVisualTheme } from './components/GameShell';
import { HowToPlayModal } from './components/HowToPlayModal';
import { PlayerMenuSheet } from './components/PlayerMenuSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { HomeScreen } from './screens/HomeScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { WordRevealScreen } from './screens/WordRevealScreen';
import { CluesScreen } from './screens/CluesScreen';
import { DiscussionScreen } from './screens/DiscussionScreen';
import { VotingScreen } from './screens/VotingScreen';
import { VoteRevealScreen } from './screens/VoteRevealScreen';
import { ImposterGuessScreen } from './screens/ImposterGuessScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import {
  clearSession,
  getSocket,
  loadProfile,
  loadSession,
  saveProfile,
  saveSession,
} from './lib/socket';
import { haptics } from './lib/haptics';
import { sound } from './lib/sound';
import { AVATAR_COUNT, COLOR_COUNT } from './lib/avatars';

interface ToastItem {
  id: number;
  message: string;
  tone: 'info' | 'warning' | 'success';
}

function getInitialJoinCodeFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code')?.trim().toUpperCase() ?? '';
    return /^[A-Z0-9]{6}$/.test(code) ? code : '';
  } catch {
    return '';
  }
}

export default function App() {
  const [gameState, setGameState] = useState<ClientGameState | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [busy, setBusy] = useState<boolean>(false);
  const [homeError, setHomeError] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());
  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [menuPlayer, setMenuPlayer] = useState<PublicPlayer | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);

  const toastIdRef = useRef(0);

  const savedProfile = useMemo(() => {
    const loaded = loadProfile();
    if (loaded) return loaded;
    return {
      name: '',
      avatarId: Math.floor(Math.random() * AVATAR_COUNT),
      colorIndex: Math.floor(Math.random() * COLOR_COUNT),
    };
  }, []);

  const initialJoinCode = useMemo(() => getInitialJoinCodeFromUrl(), []);

  const pushToast = useCallback(
    (message: string, tone: 'info' | 'warning' | 'success' = 'info') => {
      const id = ++toastIdRef.current;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  useEffect(() => {
    const socket = getSocket();

    const attemptRejoin = () => {
      const saved = loadSession();
      if (!saved) return;
      socket.emit(
        'rejoin_room',
        { roomCode: saved.roomCode, sessionToken: saved.sessionToken },
        (res) => {
          if (!res.ok) {
            clearSession();
            setGameState(null);
          }
        }
      );
    };

    const onConnect = () => {
      setIsConnected(true);
      attemptRejoin();
    };

    const onDisconnect = () => {
      setIsConnected(false);
    };

    const onGameState = (next: ClientGameState) => {
      setServerOffsetMs(next.serverNow - Date.now());
      setGameState(next);
      setBusy(false);
      setHomeError(null);
    };

    const onKicked = ({ reason }: { reason: string }) => {
      clearSession();
      setGameState(null);
      setSettingsOpen(false);
      setMenuPlayer(null);
      haptics.error();
      pushToast(reason, 'warning');
    };

    const onToast = ({
      message,
      tone,
    }: {
      message: string;
      tone?: 'info' | 'warning' | 'success';
    }) => {
      pushToast(message, tone ?? 'info');
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('game_state', onGameState);
    socket.on('kicked', onKicked);
    socket.on('toast', onToast);

    if (socket.connected) {
      setIsConnected(true);
      attemptRejoin();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('game_state', onGameState);
      socket.off('kicked', onKicked);
      socket.off('toast', onToast);
    };
  }, [pushToast]);

  const handleActionError = useCallback(
    (res?: ActionResult<unknown>) => {
      if (res && !res.ok && res.error) {
        haptics.error();
        pushToast(res.error, 'warning');
      }
    },
    [pushToast]
  );

  const handleCreateRoom = (
    playerName: string,
    avatarId: number,
    colorIndex: number
  ) => {
    setBusy(true);
    setHomeError(null);
    saveProfile({ name: playerName, avatarId, colorIndex });
    getSocket().emit(
      'create_room',
      { playerName, avatarId, colorIndex },
      (res) => {
        setBusy(false);
        if (!res.ok || !res.data) {
          haptics.error();
          setHomeError(res.error ?? 'Could not create lobby.');
          return;
        }
        saveSession(res.data);
      }
    );
  };

  const handleJoinRoom = (
    roomCode: string,
    playerName: string,
    avatarId: number,
    colorIndex: number
  ) => {
    setBusy(true);
    setHomeError(null);
    saveProfile({ name: playerName, avatarId, colorIndex });
    getSocket().emit(
      'join_room',
      { roomCode, playerName, avatarId, colorIndex },
      (res) => {
        setBusy(false);
        if (!res.ok || !res.data) {
          haptics.error();
          setHomeError(res.error ?? 'Could not join lobby.');
          return;
        }
        saveSession(res.data);
        // Clean ?code= from URL after successful join
        if (window.location.search.includes('code=')) {
          window.history.replaceState({}, '', window.location.pathname);
        }
      }
    );
  };

  const handleLeaveRoom = () => {
    haptics.tap();
    getSocket().emit('leave_room', () => {});
    clearSession();
    setGameState(null);
    setSettingsOpen(false);
    setMenuPlayer(null);
  };

  const toggleMute = () => {
    const next = !muted;
    sound.setMuted(next);
    setMuted(next);
    if (!next) {
      haptics.light();
      sound.pop();
    }
  };

  const socket = getSocket();

  const handleUpdateSettings = (patch: Partial<HostSettings>) => {
    socket.emit('update_settings', patch, handleActionError);
  };

  const theme = resolveVisualTheme(
    gameState?.phase ?? null,
    gameState?.roundSummary?.outcome ?? null
  );

  const roundLabel =
    gameState && gameState.phase !== 'lobby'
      ? gameState.settings.totalRounds > 0
        ? `R${gameState.roundNumber}/${gameState.settings.totalRounds}`
        : `Round ${gameState.roundNumber}`
      : null;

  return (
    <>
      <GameShell
        theme={theme}
        roomCode={gameState?.roomCode ?? null}
        roundLabel={roundLabel}
        isConnected={isConnected}
        muted={muted}
        onToggleMute={toggleMute}
        onOpenHelp={() => setHelpOpen(true)}
        onLeave={gameState ? handleLeaveRoom : undefined}
      >
        {/* Floating Toast Stack */}
        <div className="pointer-events-none absolute top-1 left-4 right-4 z-50 flex flex-col items-center gap-1.5">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: -14, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.94 }}
                className={`px-3.5 py-2 rounded-full text-xs font-extrabold shadow-xl border backdrop-blur-md text-center ${
                  t.tone === 'warning'
                    ? 'bg-rose-600/92 border-rose-300/50 text-white'
                    : t.tone === 'success'
                    ? 'bg-emerald-500/92 border-emerald-200/50 text-[#04261E]'
                    : 'bg-[#1C1740]/92 border-white/25 text-white'
                }`}
              >
                {t.message}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Phase-Switched Screen Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={gameState ? `${gameState.phase}-${gameState.isTieBreaker}` : 'home'}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col min-h-0"
          >
            {!gameState && (
              <HomeScreen
                initialName={savedProfile.name}
                initialAvatarId={savedProfile.avatarId}
                initialColorIndex={savedProfile.colorIndex}
                initialJoinCode={initialJoinCode}
                busy={busy}
                error={homeError}
                onCreateRoom={handleCreateRoom}
                onJoinRoom={handleJoinRoom}
                onOpenHelp={() => setHelpOpen(true)}
              />
            )}

            {gameState?.phase === 'lobby' && (
              <LobbyScreen
                state={gameState}
                onStartGame={() => socket.emit('start_game', handleActionError)}
                onOpenSettings={() => setSettingsOpen(true)}
                onSelectPlayerForMenu={(p) => setMenuPlayer(p)}
              />
            )}

            {gameState?.phase === 'word_reveal' && (
              <WordRevealScreen
                state={gameState}
                onCardViewed={() => socket.emit('mark_card_viewed')}
                onStartClues={() =>
                  socket.emit('start_clues', handleActionError)
                }
              />
            )}

            {gameState?.phase === 'clues' && (
              <CluesScreen
                state={gameState}
                serverOffsetMs={serverOffsetMs}
                onFinishTurn={() =>
                  socket.emit('finish_turn', handleActionError)
                }
                onSkipTurn={() => socket.emit('skip_turn', handleActionError)}
                onAnotherClueRound={() =>
                  socket.emit('start_another_clue_round', handleActionError)
                }
                onGoToDiscussion={() =>
                  socket.emit('go_to_discussion', handleActionError)
                }
                onCardViewed={() => socket.emit('mark_card_viewed')}
              />
            )}

            {gameState?.phase === 'discussion' && (
              <DiscussionScreen
                state={gameState}
                serverOffsetMs={serverOffsetMs}
                onStartVoting={() =>
                  socket.emit('start_voting', handleActionError)
                }
                onAnotherClueRound={() =>
                  socket.emit('start_another_clue_round', handleActionError)
                }
                onCardViewed={() => socket.emit('mark_card_viewed')}
              />
            )}

            {gameState?.phase === 'voting' && (
              <VotingScreen
                state={gameState}
                onCastVote={(targetPlayerId) =>
                  socket.emit(
                    'cast_vote',
                    { targetPlayerId },
                    handleActionError
                  )
                }
                onForceRevealVotes={() =>
                  socket.emit('force_reveal_votes', handleActionError)
                }
              />
            )}

            {gameState?.phase === 'vote_reveal' && (
              <VoteRevealScreen
                state={gameState}
                onProceed={() =>
                  socket.emit('proceed_from_vote_reveal', handleActionError)
                }
              />
            )}

            {gameState?.phase === 'imposter_guess' && (
              <ImposterGuessScreen
                state={gameState}
                serverOffsetMs={serverOffsetMs}
                onSubmitGuess={(guess) =>
                  socket.emit(
                    'submit_imposter_guess',
                    { guess },
                    handleActionError
                  )
                }
                onSkipGuess={() =>
                  socket.emit('skip_imposter_guess', handleActionError)
                }
              />
            )}

            {gameState?.phase === 'round_results' && (
              <ResultsScreen
                state={gameState}
                onNextRound={() => socket.emit('next_round', handleActionError)}
                onNewMatch={() => socket.emit('new_match', handleActionError)}
                onReturnToLobby={() =>
                  socket.emit('return_to_lobby', handleActionError)
                }
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </GameShell>

      {/* Modals & Bottom Sheets */}
      <HowToPlayModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      {gameState && (
        <SettingsSheet
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          settings={gameState.settings}
          categories={gameState.categories}
          playerCount={gameState.players.length}
          onUpdate={handleUpdateSettings}
        />
      )}

      <PlayerMenuSheet
        player={menuPlayer}
        onClose={() => setMenuPlayer(null)}
        onTransferHost={(targetPlayerId) =>
          socket.emit('transfer_host', { targetPlayerId }, handleActionError)
        }
        onKick={(targetPlayerId) =>
          socket.emit('kick_player', { targetPlayerId }, handleActionError)
        }
      />
    </>
  );
}
