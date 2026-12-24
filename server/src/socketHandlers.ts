import type { Server, Socket } from 'socket.io';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from '../../shared/types.js';
import { GameManager, type InternalRoom } from './gameManager.js';

export type TypedIO = Server<ClientToServerEvents, ServerToClientEvents>;
export type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export function createSocketController(io: TypedIO): GameManager {
  const manager = new GameManager({
    onRoomUpdated: (room: InternalRoom) => {
      for (const player of room.players.values()) {
        if (!player.socketId || !player.connected) continue;
        const state = manager.buildClientState(room, player.id);
        io.to(player.socketId).emit('game_state', state);
      }
    },
    onPlayerKicked: (socketId: string, reason: string) => {
      io.to(socketId).emit('kicked', { reason });
    },
    onRoomToast: (room, message, tone = 'info') => {
      for (const player of room.players.values()) {
        if (!player.socketId || !player.connected) continue;
        io.to(player.socketId).emit('toast', { message, tone });
      }
    },
  });

  manager.startCleanupLoop();

  io.on('connection', (socket: TypedSocket) => {
    socket.on('create_room', (payload, cb) => {
      const res = manager.createRoom(
        socket.id,
        payload?.playerName ?? '',
        payload?.avatarId,
        payload?.colorIndex
      );
      cb?.(res);
    });

    socket.on('join_room', (payload, cb) => {
      const res = manager.joinRoom(
        socket.id,
        payload?.roomCode ?? '',
        payload?.playerName ?? '',
        payload?.avatarId,
        payload?.colorIndex
      );
      cb?.(res);
    });

    socket.on('rejoin_room', (payload, cb) => {
      const res = manager.rejoinRoom(
        socket.id,
        payload?.roomCode ?? '',
        payload?.sessionToken ?? ''
      );
      cb?.(res);
    });

    socket.on('leave_room', (cb) => {
      const res = manager.leaveRoom(socket.id);
      cb?.(res);
    });

    socket.on('update_settings', (payload, cb) => {
      const res = manager.updateSettings(socket.id, payload ?? {});
      cb?.(res);
    });

    socket.on('kick_player', (payload, cb) => {
      const res = manager.kickPlayer(socket.id, payload?.targetPlayerId ?? '');
      cb?.(res);
    });

    socket.on('transfer_host', (payload, cb) => {
      const res = manager.transferHost(
        socket.id,
        payload?.targetPlayerId ?? ''
      );
      cb?.(res);
    });

    socket.on('start_game', (cb) => {
      const res = manager.startGame(socket.id);
      cb?.(res);
    });

    socket.on('mark_card_viewed', (cb) => {
      const res = manager.markCardViewed(socket.id);
      cb?.(res);
    });

    socket.on('start_clues', (cb) => {
      const res = manager.startClues(socket.id);
      cb?.(res);
    });

    socket.on('finish_turn', (cb) => {
      const res = manager.finishTurn(socket.id);
      cb?.(res);
    });

    socket.on('skip_turn', (cb) => {
      const res = manager.skipTurn(socket.id);
      cb?.(res);
    });

    socket.on('start_another_clue_round', (cb) => {
      const res = manager.startAnotherClueRound(socket.id);
      cb?.(res);
    });

    socket.on('go_to_discussion', (cb) => {
      const res = manager.goToDiscussion(socket.id);
      cb?.(res);
    });

    socket.on('start_voting', (cb) => {
      const res = manager.startVoting(socket.id);
      cb?.(res);
    });

    socket.on('cast_vote', (payload, cb) => {
      const res = manager.castVote(socket.id, payload?.targetPlayerId ?? '');
      cb?.(res);
    });

    socket.on('force_reveal_votes', (cb) => {
      const res = manager.forceRevealVotes(socket.id);
      cb?.(res);
    });

    socket.on('proceed_from_vote_reveal', (cb) => {
      const res = manager.proceedFromVoteReveal(socket.id);
      cb?.(res);
    });

    socket.on('submit_imposter_guess', (payload, cb) => {
      const res = manager.submitImposterGuess(socket.id, payload?.guess ?? '');
      cb?.(res);
    });

    socket.on('skip_imposter_guess', (cb) => {
      const res = manager.skipImposterGuess(socket.id);
      cb?.(res);
    });

    socket.on('next_round', (cb) => {
      const res = manager.nextRound(socket.id);
      cb?.(res);
    });

    socket.on('new_match', (cb) => {
      const res = manager.newMatch(socket.id);
      cb?.(res);
    });

    socket.on('return_to_lobby', (cb) => {
      const res = manager.returnToLobby(socket.id);
      cb?.(res);
    });

    socket.on('disconnect', () => {
      manager.handleDisconnect(socket.id);
    });
  });

  return manager;
}
