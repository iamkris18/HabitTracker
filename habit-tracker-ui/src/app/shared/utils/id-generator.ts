/**
 * Generates a client-side unique id for locally-created records (habits,
 * entries) before a backend exists to assign real database ids.
 * <p>
 * Prefers the browser's built-in `crypto.randomUUID()` where available
 * (all modern evergreen browsers); falls back to a timestamp + random
 * suffix for older environments so this never throws.
 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
