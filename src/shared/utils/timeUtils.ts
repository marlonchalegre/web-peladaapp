/**
 * Formats a duration in milliseconds to HH:MM:SS or MM:SS format.
 * Returns '--:--' if ms is null or undefined.
 */
export function formatMs(ms?: number | null): string {
  if (ms === undefined || ms === null) return "--:--";
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor(ms / (1000 * 60 * 60));

  const pad = (n: number) => n.toString().padStart(2, "0");
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  return `${pad(minutes)}:${pad(seconds)}`;
}

/** Parses "mm:ss" or "hh:mm:ss" into milliseconds, or null if invalid. */
export function parseTimestampToMs(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parts = trimmed.split(":").map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 2) {
    const [mins, secs] = parts;
    return (mins * 60 + secs) * 1000;
  }
  if (parts.length === 3) {
    const [hrs, mins, secs] = parts;
    return (hrs * 3600 + mins * 60 + secs) * 1000;
  }
  return null;
}

/** Builds a YouTube watch URL, optionally seeking to a start offset in seconds. */
export function buildYoutubeWatchUrl(
  videoId: string,
  startSeconds?: number,
): string {
  const base = `https://www.youtube.com/watch?v=${videoId}`;
  if (startSeconds === undefined) return base;
  return `${base}&t=${Math.max(0, Math.floor(startSeconds))}s`;
}

let serverTimeOffsetMs = 0;
let hasSyncedServerTime = false;

export function setServerTimeOffset(offsetMs: number): void {
  serverTimeOffsetMs = offsetMs;
  hasSyncedServerTime = true;
}

export function getServerTimeOffset(): number {
  return serverTimeOffsetMs;
}

export function isServerTimeSynced(): boolean {
  return hasSyncedServerTime;
}

export function resetServerTimeOffsetForTesting(): void {
  serverTimeOffsetMs = 0;
  hasSyncedServerTime = false;
}

export function getSynchronizedNow(): number {
  return Date.now() + serverTimeOffsetMs;
}

export function getSynchronizedNowIso(): string {
  return new Date(getSynchronizedNow()).toISOString();
}

/**
 * Synchronize server clock offset from an ISO timestamp, HTTP Date header, or epoch ms.
 * Round-trip latency is halved to compensate for network transit time.
 */
export function syncServerTime(
  serverTimeInput: string | number | null | undefined,
  requestDurationMs = 0,
): void {
  if (!serverTimeInput) return;
  const serverTime =
    typeof serverTimeInput === "number"
      ? serverTimeInput
      : new Date(serverTimeInput).getTime();
  if (isNaN(serverTime)) return;

  const estimatedServerNow = serverTime + Math.round(requestDurationMs / 2);
  const offset = estimatedServerNow - Date.now();
  setServerTimeOffset(offset);
}

export const syncServerTimeFromDateHeader = syncServerTime;
export const syncServerTimeFromTimestamp = syncServerTime;
