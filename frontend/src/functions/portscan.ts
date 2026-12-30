import { apiGetBanner, apiPortScan, apiSavePortScan } from "./api";
import { Host } from "./exports";

// Detecting an unresponsive/offline host mid-scan. The backend's own TCP connect timeout is
// 3s (backend/internal/portscan/scan.go) - a "closed" result that took about that long almost
// certainly means nothing answered at all (host down, or packets silently dropped) rather
// than a fast RST for a merely-closed port. After this many such slow checks in a row, stop
// scanning the remaining ports instead of grinding through each one at ~3s.
const OFFLINE_TIMEOUT_MS = 2500;
const OFFLINE_STREAK = 3;

export type ScanEnd = "done" | "stopped" | "unreachable" | "error";

export interface ScanProgress {
  onPort:   (port: number) => void;                  // about to be checked
  onOpen:   (port: number) => void;
  onBanner: (port: number, banner: string) => void;  // some time after onOpen, "" if there is none
  onSave?:  () => void;                              // no more ports are checked
  stopped:  () => boolean;                           // asked before every port
}

// Range from two text fields. Empty or invalid means from the first or to the last port.
export function portRange(begin: string, end: string): [number, number] {
  const port = (text: string, fallback: number) => {
    const n = Math.trunc(Number(text));
    return n >= 1 && n <= 65535 ? n : fallback;
  };
  const from = port(begin, 1);
  const to = port(end, 65535);

  return from <= to ? [from, to] : [to, from];
}

// Checks one port after the other and saves the result. Also if the scan ends early, but then
// only for the ports that were really checked, the backend leaves all others as they are.
export async function scanPorts(host: { ID: number, IP: string }, begin: number, end: number, progress: ScanProgress) {
  const { ID: id, IP: ip } = host; // the host may change while this is running
  const banners = new Map<number, string>();
  const fetches: Promise<void>[] = [];
  let slow = 0;
  let last = begin - 1;
  let ended: ScanEnd = "done";
  let saved: Host | undefined;

  // Best-effort and can take a couple of seconds, so it runs next to the scan
  const fetchBanner = async (port: number) => {
    banners.set(port, "");
    try {
      banners.set(port, await apiGetBanner(ip, port) || "");
    } catch (err) {
      console.error("Failed to fetch banner for port " + port, err);
    }
    progress.onBanner(port, banners.get(port)!);
  };

  try {
    for (let port = begin; port <= end; port++) {
      if (progress.stopped()) {
        ended = "stopped";
        break;
      }
      progress.onPort(port);

      const startedAt = performance.now();
      const open = await apiPortScan(ip, port);
      const elapsed = performance.now() - startedAt;
      last = port;

      if (open) {
        progress.onOpen(port);
        fetches.push(fetchBanner(port));
      }
      slow = !open && elapsed >= OFFLINE_TIMEOUT_MS ? slow + 1 : 0;
      if (slow >= OFFLINE_STREAK) {
        ended = "unreachable";
        break;
      }
    }
  } catch (err) {
    console.error("Port scan failed", err);
    ended = "error";
  }

  if (last >= begin) {
    progress.onSave?.();
    try {
      await Promise.all(fetches);
      saved = await apiSavePortScan(id, begin, last, [...banners].map(([Port, Banner]) => ({ Port, Banner })));
    } catch (err) {
      console.error("Failed to save port scan results", err);
      ended = "error";
    }
  }

  return { ended, last, saved };
}
