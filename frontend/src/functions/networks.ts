import { Iface } from "./api";
import { Host } from "./exports";
import { otherAddresses } from "./hosts";

export type AddressState = "free" | "online" | "offline" | "self";

export interface Network {
  cidr:   string;            // for example 192.168.1.0/24
  ifaces: string[];          // several interfaces can be in the same network
  first:  number;            // first and last address that a device can have
  last:   number;
  used:   Map<number, { state: AddressState, host?: Host }>;
  free:   [number, number][]; // ranges, both ends included
}

export const toNumber = (ip: string): number | undefined => {
  const parts = ip.split(".").map(Number);
  return parts.length === 4 && parts.every(p => Number.isInteger(p) && p >= 0 && p <= 255)
    ? parts.reduce((sum, p) => sum * 256 + p, 0)
    : undefined;
};

export const toAddress = (n: number) =>
  [2 ** 24, 2 ** 16, 256, 1].map(size => Math.floor(n / size) % 256).join(".");

const count = (ranges: [number, number][]) => ranges.reduce((sum, [from, to]) => sum + to - from + 1, 0);

export const summary = (network: Network) => {
  const states = [...network.used.values()].map(u => u.state);
  return {
    free: count(network.free),
    online: states.filter(s => s === "online" || s === "self").length,
    offline: states.filter(s => s === "offline").length,
  };
};

// Large networks are shown in parts of 256 addresses, numbered by everything before the last dot
export const partSize = 256;
export const partOf = (n: number) => Math.floor(n / partSize);

// The parts to choose from with the number of taken addresses. Networks with a huge number of
// parts only offer the ones with devices and the current one.
export const maxParts = 64;
export const partCount = (network: Network) => partOf(network.last) - partOf(network.first) + 1;

export function partsOf(network: Network, current: number): [number, number][] {
  const taken = new Map<number, number>([[current, 0]]);
  if (partCount(network) <= maxParts) {
    for (let part = partOf(network.first); part <= partOf(network.last); part++) {
      taken.set(part, 0);
    }
  }
  for (const n of network.used.keys()) {
    taken.set(partOf(n), (taken.get(partOf(n)) ?? 0) + 1);
  }
  return [...taken].sort(([a], [b]) => a - b);
}

// The networks of the given interfaces with the addresses that are taken and free. Devices
// that are offline still count as taken: they probably want their address back.
export function networksOf(ifaces: Iface[], hosts: Host[]): Network[] {
  const networks = new Map<string, Network>();

  for (const iface of ifaces) {
    const [ip, length] = iface.Address.split("/");
    const own = toNumber(ip);
    const bits = Number(length);
    if (own === undefined || !(bits >= 1 && bits <= 30)) {
      continue; // no room for other devices
    }

    const size = 2 ** (32 - bits);
    const base = Math.floor(own / size) * size;
    const cidr = toAddress(base) + "/" + bits;

    // The first address is the network itself, the last one is for broadcasts
    const network: Network = networks.get(cidr) ??
      { cidr, ifaces: [], first: base + 1, last: base + size - 2, used: new Map(), free: [] };
    network.ifaces.push(iface.Name);
    network.used.set(own, { state: "self" });
    networks.set(cidr, network);
  }

  for (const network of networks.values()) {
    for (const host of hosts) {
      for (const n of [host.IP, ...otherAddresses(host)].map(toNumber)) {
        if (n === undefined || n < network.first || n > network.last) {
          continue;
        }
        // Several devices can have had the same address, the one that is online counts
        const known = network.used.get(n);
        if (!known || (known.state === "offline" && host.Now === 1)) {
          network.used.set(n, { state: host.Now === 1 ? "online" : "offline", host });
        }
      }
    }

    let next = network.first;
    for (const n of [...network.used.keys()].sort((a, b) => a - b)) {
      if (n > next) {
        network.free.push([next, n - 1]);
      }
      next = n + 1;
    }
    if (next <= network.last) {
      network.free.push([next, network.last]);
    }
  }

  return [...networks.values()];
}
