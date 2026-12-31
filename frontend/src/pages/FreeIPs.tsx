import { createMemo, createResource, For, onMount, Show } from "solid-js";
import { apiGetIfaces, basePath } from "../functions/api";
import { getHosts } from "../functions/atstart";
import { appConfig, bkpHosts, hostsLoaded } from "../functions/exports";
import { hardware } from "../functions/hosts";
import { t } from "../functions/i18n";
import { AddressState, Network, networksOf, summary, toAddress } from "../functions/networks";
import { cardBodyClass, cardClass, cardHeaderClass, secondaryBtnClass } from "../components/Config/formStyles";
import IfaceName from "../components/IfaceName";

const cellClass: Record<AddressState, string> = {
  free: "border-dashed border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300",
  online: "border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800",
  offline: "border-slate-500 bg-slate-500 text-white hover:bg-slate-600",
  self: "border-brand-600 bg-brand-600 text-white",
};

const maxCells = 1024; // larger networks only get the list of ranges

function NetworkCard(props: { network: Network }) {

  const sum = () => summary(props.network);
  const size = () => props.network.last - props.network.first + 1;
  const cells = () => size() > maxCells ? [] : Array.from({ length: size() }, (_, i) => props.network.first + i);

  // In a network with up to 256 addresses, the last part is enough
  const label = (n: number) => size() > 254 ? toAddress(n).split(".").slice(2).join(".") : String(n % 256);
  const legend: [AddressState, () => string][] =
    [["free", () => t("ipFree")], ["online", () => t("online")], ["offline", () => t("offline")], ["self", () => t("ipSelf")]];

  const range = ([from, to]: [number, number]) =>
    from === to ? toAddress(from) : toAddress(from) + " – " + toAddress(to);

  return (
    <section class={cardClass}>
      <h2 class={cardHeaderClass + " flex flex-wrap items-center gap-x-3 gap-y-1"}>
        <span class="font-mono">{props.network.cidr}</span>
        <span class="flex flex-wrap gap-x-3 text-sm font-normal text-slate-600 dark:text-slate-300">
          <For each={props.network.ifaces}>{name => <IfaceName name={name}></IfaceName>}</For>
        </span>
      </h2>
      <div class={cardBodyClass + " space-y-4 text-sm"}>
        <p>
          <span class="text-2xl font-semibold tabular-nums">{sum().free}</span> {t("ipSummary", { total: size(), online: sum().online, offline: sum().offline })}
        </p>

        <Show when={props.network.free.length > 0} fallback={<p>{t("ipNoneFree")}</p>}>
          <div>
            <h3 class="font-medium mb-2">{t("ipRanges")}</h3>
            <ul class="flex flex-wrap gap-2">
              <For each={props.network.free}>{r =>
                <li class="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-xs">
                  {range(r)} <Show when={r[0] !== r[1]}><span class="font-sans text-slate-500 dark:text-slate-400">({r[1] - r[0] + 1})</span></Show>
                </li>
              }</For>
            </ul>
          </div>
        </Show>

        <Show when={cells().length > 0} fallback={<p class="text-slate-500 dark:text-slate-400">{t("ipTooLarge")}</p>}>
          <div>
            <h3 class="font-medium mb-2">{t("ipMap")}</h3>
            <ul class="flex flex-wrap gap-x-4 gap-y-1 mb-3 text-xs">
              <For each={legend}>{([state, text]) =>
                <li class="flex items-center gap-1.5">
                  <span aria-hidden="true" class={"w-3.5 h-3.5 rounded border " + cellClass[state]}></span>{text()}
                </li>
              }</For>
            </ul>
            <div class={"grid gap-1 text-[11px] tabular-nums " + (size() > 254 ? "grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))]")}>
              <For each={cells()}>{n => {
                const used = () => props.network.used.get(n);
                const state = () => used()?.state ?? "free";
                const cell = () => "h-7 rounded border flex items-center justify-center " + cellClass[state()];
                const name = () => used()?.host?.Name || hardware(used()?.host) || t("noName");
                const title = () => toAddress(n) + ": " +
                  (used()?.host ? name() + ", " + t(state() === "online" ? "online" : "offline") : t(state() === "self" ? "ipSelf" : "ipFree"));
                return (
                  <Show when={used()?.host} fallback={<span class={cell()} title={title()}>{label(n)}</span>}>
                    <a class={cell()} href={basePath + "/host/" + used()!.host!.ID} title={title()} aria-label={title()}>{label(n)}</a>
                  </Show>
                )
              }}</For>
            </div>
          </div>
        </Show>
      </div>
    </section>
  )
}

function FreeIPs() {

  onMount(getHosts);

  const [ifaces] = createResource(() => apiGetIfaces().catch(() => undefined));

  const networks = createMemo(() => {
    const names = appConfig().Ifaces.split(/\s+/);
    return networksOf((ifaces()?.Found ?? []).filter(i => names.includes(i.Name)), bkpHosts());
  });

  const ready = () => !ifaces.loading && hostsLoaded() && appConfig().Port !== "";

  return (
    <div class="space-y-4">
      <h1 class="text-xl font-semibold">{t("freeIps")}</h1>
      <Show when={ready()}>
        <Show
          when={networks().length > 0 && bkpHosts().length > 0}
          fallback={
            <div class={cardClass + " p-4 space-y-4 text-sm"}>
              <p>{networks().length > 0 ? t("ipNoHosts") : t("ipNoNetwork")}</p>
              <a href={basePath + (networks().length > 0 ? "/" : "/config")} class={secondaryBtnClass + " inline-block"}>{networks().length > 0 ? t("overview") : t("noHostsSettings")}</a>
            </div>
          }
        >
          <p class="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">{t("ipNote")}</p>
          <For each={networks()}>{network => <NetworkCard network={network}></NetworkCard>}</For>
        </Show>
      </Show>
    </div>
  )
}

export default FreeIPs
