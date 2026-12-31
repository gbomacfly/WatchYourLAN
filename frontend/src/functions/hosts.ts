import { apiUpdateHost } from "./api";
import { bkpHosts, Host, setAllHosts, setBkpHosts } from "./exports";
import { t } from "./i18n";

// Saves changes to a host and shows them everywhere (host list, tiles, filters) right away,
// instead of only after the next refresh. Returns the updated host.
export async function updateHost(id: number, changes: { Name?: string, Known?: number }): Promise<Host> {
  const updated: Host = await apiUpdateHost(id, changes);
  const shown = { Name: updated.Name, Known: updated.Known };

  setBkpHosts(bkpHosts().map(h => h.ID === id ? { ...h, ...shown } : h));
  setAllHosts(h => h.ID === id, shown);

  return updated;
}

// Addresses of a device besides its main one. Older entries don't have the list yet.
export const otherAddresses = (host: Host) => (host.Addresses ?? []).filter(ip => ip !== host.IP);

// What arp-scan prints for an address that is not from a vendor
export const isLocalAddress = (host: Host) => host.Hw === "(Unknown: locally administered)";

// The vendor as people should read it. The backend saves these two in English, see
// backend/internal/macvendor/fritz.go
export function hardware(host?: Host): string {
  if (!host) return "";
  if (isLocalAddress(host)) return t("hwLocal");
  return host.Hw === "FRITZ! (probably)" ? t("hwFritz") : host.Hw;
}
