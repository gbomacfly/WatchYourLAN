// Shared tuning for detecting an unresponsive/offline host mid-scan. The backend's own
// TCP connect timeout is 3s (backend/internal/portscan/scan.go) - a "closed" result that
// took about that long almost certainly means nothing answered at all (host down, or
// packets silently dropped) rather than a fast RST for a merely-closed port. After this
// many such slow checks in a row for the same host, treat it as offline and stop scanning
// its remaining ports instead of grinding through each one at ~3s.
export const OFFLINE_TIMEOUT_MS = 2500;
export const OFFLINE_STREAK = 3;
