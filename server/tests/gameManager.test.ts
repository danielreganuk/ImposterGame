import { describe, it, expect, vi } from 'vitest';
import { GameManager } from '../src/gameManager.js';

function createTestManager() {
  const kicked: Array<{ socketId: string; reason: string }> = [];
  const toasts: string[] = [];
  const manager = new GameManager({
    onRoomUpdated: () => {},
    onPlayerKicked: (socketId, reason) => kicked.push({ socketId, reason }),
    onRoomToast: (_room, msg) => toasts.push(msg),
  });
  return { manager, kicked, toasts };
}

describe('GameManager authoritative state & security', () => {
  it('runs a full multiplayer round without leaking secrets or roles', () => {
    const { manager } = createTestManager();

    const p1 = manager.createRoom('s1', 'Alice');
    expect(p1.ok).toBe(true);
    const code = p1.data!.roomCode;

    const p2 = manager.joinRoom('s2', code, 'Bob');
    const p3 = manager.joinRoom('s3', code, 'Charlie');
    const p4 = manager.joinRoom('s4', code, 'Dana');
    expect(p2.ok && p3.ok && p4.ok).toBe(true);

    // Non-host cannot start game
    expect(manager.startGame('s2').ok).toBe(false);

    // Host starts game
    expect(manager.startGame('s1').ok).toBe(true);
    const room = manager.getRoom(code)!;
    expect(room.phase).toBe('word_reveal');
    expect(room.imposterIds.size).toBe(1);

    const imposterId = Array.from(room.imposterIds)[0];
    const civilianIds = Array.from(room.players.keys()).filter(
      (id) => id !== imposterId
    );

    // Verify zero secret leakage to Imposter
    const imposterState = manager.buildClientState(room, imposterId);
    expect(imposterState.yourRole).toBe('imposter');
    expect(imposterState.yourSecretWord).toBeNull();
    expect(imposterState.revealedImposterIds).toEqual([]);

    // Verify civilian sees secret word but never other players' roles
    const civState = manager.buildClientState(room, civilianIds[0]);
    expect(civState.yourRole).toBe('civilian');
    expect(civState.yourSecretWord).toBe(room.secretWord);
    expect(civState.revealedImposterIds).toEqual([]);

    // Card view tracking visible without leaking roles
    manager.markCardViewed('s2');
    const hostView = manager.buildClientState(room, p1.data!.playerId);
    const bobPublic = hostView.players.find((p) => p.name === 'Bob')!;
    expect(bobPublic.hasViewedCard).toBe(true);
    expect('role' in bobPublic).toBe(false);

    // Start clues
    expect(manager.startClues('s1').ok).toBe(true);
    expect(room.phase).toBe('clues');
    expect(room.turnOrder).toHaveLength(4);

    // Wrong player cannot finish turn
    const activeId = room.turnOrder[0];
    const inactivePlayer = Array.from(room.players.values()).find(
      (p) => p.id !== activeId && p.id !== room.hostId
    )!;
    expect(manager.finishTurn(inactivePlayer.socketId!).ok).toBe(false);

    // Finish all 4 turns -> auto-enters discussion
    for (let i = 0; i < 4; i++) {
      const currId = room.turnOrder[room.currentTurnIndex];
      const currSocket = room.players.get(currId)!.socketId!;
      expect(manager.finishTurn(currSocket).ok).toBe(true);
    }
    expect(room.phase).toBe('discussion');

    // Host can start another clue round from discussion
    expect(manager.startAnotherClueRound('s1').ok).toBe(true);
    expect(room.phase).toBe('clues');
    expect(room.clueRoundNumber).toBe(2);

    // Host jumps to voting
    expect(manager.startVoting('s1').ok).toBe(true);
    expect(room.phase).toBe('voting');

    // Self-vote rejected
    const p1Id = p1.data!.playerId;
    expect(manager.castVote('s1', p1Id).ok).toBe(false);

    // Everyone votes for the Imposter (except imposter votes for a civilian)
    for (const p of room.players.values()) {
      const target = p.id === imposterId ? civilianIds[0] : imposterId;
      expect(manager.castVote(p.socketId!, target).ok).toBe(true);
      // Duplicate vote rejected
      if (room.phase === 'voting') {
        expect(manager.castVote(p.socketId!, target).ok).toBe(false);
      }
    }

    // All voted -> simultaneous vote_reveal
    expect(room.phase).toBe('vote_reveal');
    expect(room.voteReveal!.eliminatedPlayerId).toBe(imposterId);

    // Host proceeds -> Imposter caught -> imposter_guess phase
    expect(manager.proceedFromVoteReveal('s1').ok).toBe(true);
    expect(room.phase).toBe('imposter_guess');

    // CRITICAL SECURITY CHECK: Imposter STILL cannot see secretWord during imposter_guess!
    const imposterGuessState = manager.buildClientState(room, imposterId);
    expect(imposterGuessState.yourSecretWord).toBeNull();

    // Non-imposter cannot submit guess
    const civSocket = room.players.get(civilianIds[0])!.socketId!;
    expect(manager.submitImposterGuess(civSocket, room.secretWord!).ok).toBe(
      false
    );

    // Imposter guesses correctly -> Imposter wins!
    const impSocket = room.players.get(imposterId)!.socketId!;
    expect(manager.submitImposterGuess(impSocket, room.secretWord!).ok).toBe(
      true
    );
    expect(room.phase).toBe('round_results');
    expect(room.roundSummary!.outcome).toBe('imposter_guessed_word');
    expect(room.players.get(imposterId)!.score).toBe(2);

    // Host starts next round without players rejoining
    const prevWord = room.secretWord;
    expect(manager.nextRound('s1').ok).toBe(true);
    expect(room.phase).toBe('word_reveal');
    expect(room.roundNumber).toBe(2);
    expect(room.secretWord).not.toBe(prevWord);
  });

  it('handles tie votes with a runoff vote between tied players', () => {
    const { manager } = createTestManager();
    const p1 = manager.createRoom('s1', 'A');
    const code = p1.data!.roomCode;
    const p2 = manager.joinRoom('s2', code, 'B');
    const p3 = manager.joinRoom('s3', code, 'C');
    const p4 = manager.joinRoom('s4', code, 'D');

    manager.startGame('s1');
    manager.startClues('s1');
    manager.goToDiscussion('s1');
    manager.startVoting('s1');

    const [id1, id2, id3, id4] = [
      p1.data!.playerId,
      p2.data!.playerId,
      p3.data!.playerId,
      p4.data!.playerId,
    ];

    // 2 votes for id1, 2 votes for id2 -> tie!
    manager.castVote('s1', id2);
    manager.castVote('s2', id1);
    manager.castVote('s3', id1);
    manager.castVote('s4', id2);

    const room = manager.getRoom(code)!;
    expect(room.phase).toBe('vote_reveal');
    expect(room.voteReveal!.isTie).toBe(true);
    expect(room.voteReveal!.topVotedIds.sort()).toEqual([id1, id2].sort());

    // Proceeding starts tie-breaker strictly between id1 and id2
    manager.proceedFromVoteReveal('s1');
    expect(room.phase).toBe('voting');
    expect(room.isTieBreaker).toBe(true);
    expect(room.voteCandidates.sort()).toEqual([id1, id2].sort());

    // Voting for non-tied player id3 is rejected
    expect(manager.castVote('s4', id3).ok).toBe(false);

    // Resolve tie-breaker in favour of eliminating id1
    manager.castVote('s1', id2);
    manager.castVote('s2', id1);
    manager.castVote('s3', id1);
    manager.castVote('s4', id1);

    expect(room.phase).toBe('vote_reveal');
    expect(room.voteReveal!.isTie).toBe(false);
    expect(room.voteReveal!.eliminatedPlayerId).toBe(id1);
  });

  it('supports reconnection, host transfer, kick, and disconnect host migration', () => {
    vi.useFakeTimers();
    const { manager, kicked } = createTestManager();

    const p1 = manager.createRoom('s1', 'Host');
    const code = p1.data!.roomCode;
    const p2 = manager.joinRoom('s2', code, 'Player2');
    const p3 = manager.joinRoom('s3', code, 'Player3');

    // Reconnection preserves player identity
    manager.handleDisconnect('s2');
    const room = manager.getRoom(code)!;
    expect(room.players.get(p2.data!.playerId)!.connected).toBe(false);

    const rejoined = manager.rejoinRoom('s2-new', code, p2.data!.sessionToken);
    expect(rejoined.ok).toBe(true);
    expect(room.players.get(p2.data!.playerId)!.connected).toBe(true);

    // Kick removes player and invalidates rejoin
    expect(manager.kickPlayer('s1', p3.data!.playerId).ok).toBe(true);
    expect(kicked).toHaveLength(1);
    expect(manager.rejoinRoom('s3-new', code, p3.data!.sessionToken).ok).toBe(
      false
    );

    // Disconnect host -> auto-migrates after grace period
    manager.handleDisconnect('s1');
    expect(room.hostId).toBe(p1.data!.playerId);
    vi.advanceTimersByTime(31_000);
    expect(room.hostId).toBe(p2.data!.playerId);

    // Manual transfer back once Host reconnects
    manager.rejoinRoom('s1-new', code, p1.data!.sessionToken);
    expect(manager.transferHost('s2-new', p1.data!.playerId).ok).toBe(true);
    expect(room.hostId).toBe(p1.data!.playerId);

    vi.useRealTimers();
  });
});
