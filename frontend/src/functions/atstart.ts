import { apiGetAllHosts } from "./api";
import { bkpHosts, Host, setBkpHosts, setHostsLoaded, setIfaces, setTags } from "./exports";
import { updateView } from "./view";

export function runAtStart() {
  getHosts();
  setInterval(getHosts, 60000); // 60000 ms = 1 minute
}

export async function getHosts() {
  let hosts: Host[];
  try {
    hosts = await apiGetAllHosts() ?? [];
  } catch (err) {
    console.error("Failed to load the hosts", err);
    return; // keep showing the last known state
  }

  setBkpHosts(hosts);
  listIfaces();
  listTags();
  updateView();
  setHostsLoaded(true);
}

function listIfaces() {
  // Hosts that were added by hand have no interface
  setIfaces([...new Set(bkpHosts().map(h => h.Iface))].filter(Boolean).sort((a, b) => a.localeCompare(b)));
}

function listTags() {
  setTags([...new Set(bkpHosts().flatMap(h => h.Tags ?? []))].sort((a, b) => a.localeCompare(b)));
}
