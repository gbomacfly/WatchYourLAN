import { t } from "../functions/i18n";
import { For, onMount, createEffect, createMemo, lazy, Show } from "solid-js";

import { allHosts, appConfig, bkpHosts, hostsLoaded, lastHostID, setLastHostID } from "../functions/exports";

import TableRow from "../components/Body/TableRow";
import TableHead from "../components/Body/TableHead";
import CardHead from "../components/Body/CardHead";
import { getHosts } from "../functions/atstart";
import { filterBy, filters, resetFilters } from "../functions/view";

// Only needed until the first devices are found
const NoHosts = lazy(() => import("../components/Body/NoHosts"));

function Body() {

  onMount(() => {
    getHosts();
  });

  // Coming from the page of a device: back to its place in the list, not to the start
  createEffect(() => {
    const id = lastHostID();
    if (id === 0 || allHosts.length === 0) {
      return;
    }
    setLastHostID(0);
    // After the router has scrolled to the top
    setTimeout(() => {
      const row = document.getElementById("host-" + id);
      row?.scrollIntoView({ block: "center" });
      row?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    });
  });

  // Port is only empty until the config has arrived
  const noHosts = () => hostsLoaded() && bkpHosts().length === 0 && appConfig().Port !== "";

  const stats = createMemo(() => {
    const hosts = bkpHosts();
    const total = hosts.length;
    const online = hosts.filter(h => h.Now === 1).length;
    const offline = total - online;
    const known = hosts.filter(h => h.Known === 1).length;
    const unknown = total - known;
    return { total, online, offline, known, unknown };
  });

  const tiles = () => [
    { label: t("total"), value: stats().total, color: "text-slate-800 dark:text-slate-100", field: null, filterValue: 0 },
    { label: t("online"), value: stats().online, color: "text-emerald-600 dark:text-emerald-400", field: "Now" as const, filterValue: 1 },
    { label: t("offline"), value: stats().offline, color: "text-slate-500 dark:text-slate-400", field: "Now" as const, filterValue: 0 },
    { label: t("known"), value: stats().known, color: "text-brand-600 dark:text-brand-400", field: "Known" as const, filterValue: 1 },
    { label: t("unknown"), value: stats().unknown, color: "text-amber-600 dark:text-amber-400", field: "Known" as const, filterValue: 0 },
  ];

  const isActive = (tile: ReturnType<typeof tiles>[number]) =>
    tile.field === null ? Object.keys(filters()).length === 0 : filters()[tile.field] === String(tile.filterValue);

  const handleTileClick = (tile: ReturnType<typeof tiles>[number]) => {
    if (tile.field === null) {
      resetFilters();
    } else {
      filterBy(tile.field, tile.filterValue);
    }
  };

  return (
    <div class="relative flex flex-col gap-6">
      <h1 class="sr-only">{t("overview")}</h1>
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <For each={tiles()}>{(tile) =>
          <button
            type="button"
            onClick={[handleTileClick, tile]}
            title={t("showOnly", { label: tile.label })}
            class={
              "text-left rounded-xl bg-white dark:bg-slate-900 border px-4 py-2.5 transition " +
              (isActive(tile)
                ? "border-brand-400 dark:border-brand-500 ring-1 ring-brand-400 dark:ring-brand-500"
                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700")
            }
          >
            <div class={"text-2xl font-semibold tabular-nums " + tile.color}>{tile.value}</div>
            <div class="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{tile.label}</div>
          </button>
        }</For>
      </div>

      <Show when={!noHosts()} fallback={<NoHosts></NoHosts>}>
      <div class="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div class="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <CardHead></CardHead>
        </div>
        <div class="relative overflow-x-auto">
          <table class="min-w-full text-sm">
            <TableHead></TableHead>
            <tbody>
              <For each={allHosts}>{(host, index) =>
              <TableRow host={host} index={index() + 1}></TableRow>
              }</For>
            </tbody>
          </table>
        </div>
      </div>
      </Show>
    </div>
  )
}

export default Body
