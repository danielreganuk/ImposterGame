function safeVibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported platforms
  }
}

export const haptics = {
  tap: () => safeVibrate(12),
  light: () => safeVibrate(8),
  reveal: () => safeVibrate([16, 24, 28]),
  yourTurn: () => safeVibrate([25, 45, 35]),
  voteLock: () => safeVibrate([18, 30, 18]),
  dramatic: () => safeVibrate([35, 50, 35, 50, 70]),
  win: () => safeVibrate([25, 30, 25, 30, 60]),
  error: () => safeVibrate([40, 30, 40]),
};
