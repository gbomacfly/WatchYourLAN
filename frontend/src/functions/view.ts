import { createSignal } from "solid-js";
import { reconcile } from "solid-js/store";
import { bkpHosts, Host, setAllHosts } from "./exports";
import { hardware, otherAddresses } from "./hosts";

// Which hosts the lists show, and in which order. bkpHosts always holds all hosts, allHosts
// only what is left after applying the filters, the search and the sorting below. This is
// the only place that decides it, so they can be combined and survive the next refresh.

export type FilterField = "Iface" | "Known" | "Now" | "Tags";
export type SortField = "Name" | "Iface" | "IP" | "Mac" | "Hw" | "Date" | "Known" | "Now";

export const [filters, setFilters] = createSignal<Partial<Record<FilterField, string>>>({});
export const [searchText, setSearchText] = createSignal("");
export const [sorting, setSorting] = createSignal(savedSorting());

function savedSorting(): { field: SortField | null, ascending: boolean } {
  const field = localStorage.getItem("sortField");
  const known = ["Name", "Iface", "IP", "Mac", "Hw", "Date", "Known", "Now"].includes(field ?? "");
  return { field: known ? field as SortField : null, ascending: localStorage.getItem("sortDown") !== "false" };
}

export function filterBy(field: FilterField, value: string | number) {
  setFilters({ ...filters(), [field]: String(value) });
  updateView();
}

export function resetFilters() {
  setFilters({});
  updateView();
}

export function search(text: string) {
  setSearchText(text);
  updateView();
}

// Sorting by the same column again reverses the order.
export function sortBy(field: SortField) {
  const ascending = sorting().field === field ? !sorting().ascending : true;
  setSorting({ field, ascending });
  localStorage.setItem("sortField", field);
  localStorage.setItem("sortDown", String(ascending));
  updateView();
}

// Has to be called after bkpHosts has changed. Hosts that stay in the list keep their table
// row, so a refresh doesn't interrupt someone who is editing a name.
export function updateView() {
  const { field, ascending } = sorting();
  const hosts = bkpHosts().filter(h => matchesFilters(h) && matchesSearch(h));

  if (field !== null) {
    hosts.sort((a, b) => (compare(a, b, field) || addressNumber(a.IP) - addressNumber(b.IP)) * (ascending ? 1 : -1));
  }
  setAllHosts(reconcile(hosts, { key: "ID" }));
}

function matchesFilters(host: Host) {
  return Object.entries(filters()).every(([field, value]) =>
    field === "Tags" ? (host.Tags ?? []).includes(value) : String(host[field as FilterField]) === value);
}

function matchesSearch(host: Host) {
  const text = searchText().trim().toLowerCase();
  return text === "" ||
    [host.Name, host.Iface, host.IP, ...otherAddresses(host), host.Mac, host.Hw, hardware(host), host.Date].some(value => value.toLowerCase().includes(text));
}

function compare(a: Host, b: Host, field: SortField): number {
  if (field === "IP") {
    return addressNumber(a.IP) - addressNumber(b.IP);
  }
  const x = a[field], y = b[field];
  return typeof x === "number" ? x - (y as number) : x.localeCompare(y as string, undefined, { numeric: true });
}

// Hosts without an address, for example ones added by hand, come first.
function addressNumber(ip: string) {
  return ip.split(".").reduce((sum, part) => sum * 256 + (Number(part) || 0), 0);
}
