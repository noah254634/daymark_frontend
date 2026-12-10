export const ACTIVE_IDLE_TIMEOUT_MS = 30_000;

export function getActiveMilliseconds(from, to, lastActivityAt, isVisible) {
  if (!isVisible) return 0;
  return Math.max(0, Math.min(to, lastActivityAt + ACTIVE_IDLE_TIMEOUT_MS) - from);
}
