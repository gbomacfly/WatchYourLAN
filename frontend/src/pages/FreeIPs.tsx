import { createMemo, createResource, createSignal, createUniqueId, For, Index, onMount, Show } from "solid-js";
import { apiGetIfaces, basePath } from "../functions/api";
import { getHosts } from "../functions/atstart";
import { appConfig, bkpHosts, hostsLoaded } from "../functions/exports";
import { hardware } from "../functions/hosts";
import { t } from "../functions/i18n";
import { AddressState, maxParts, Network, networksOf, partCount, partOf, partSize, partsOf, summary, toAddress, toNumber } from "../functions/networks";
import { cardBodyClass, cardClass, cardHeaderClass, inputClass, labelClass, secondaryBtnClass, selectClass } from "../components/Config/formStyles";
import IfaceName from "../components/IfaceName";

const cellClass: Record<AddressState, string> = {
  free: "border-dashed border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300",
  online: "border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800",
  offline: "border-slate-500 bg-slate-500 text-white hover:bg-slate-600",
  self: "border-brand-600 bg-brand-600 text-white",
};

const maxCells = 1024; // larger networks are shown in parts

const range = (from: number, to: number) =>
  from === to ? toAddress(from) : toAddress(from) + " – " + toAddress(to);

// Chooses which part of a large network the map shows
function PartPicker(props: { network: Network, part: number, onChange: (part: number) => void }) {

  const id = createUniqueId();
  const [wrong, setWrong] = createSignal(false);

  const parts = createMemo(() => partsOf(props.network, props.part));

  const show = (part: number) => {
    setWrong(false);
    props.onChange(part);
  };

  const goTo = (e: SubmitEvent) => {
    e.preventDefault();
    const input = (e.currentTarget as HTMLFormElement).elements.namedItem("address") as HTMLInputElement;
    const n = toNumber(input.value.trim());
    if (n === undefined || n < props.network.first || n > props.network.last) {
      setWrong(true);
      return;
    }
    show(partOf(n));
  };

  const arrow = (step: number, sign: string, text: () => string) =>
    <button
      type="button"
      class={secondaryBtnClass + " disabled:opacity-40 disabled:pointer-events-none"}
      title={text()}
      aria-label={text()}
      disabled={props.part + step < partOf(props.network.first) || props.part + step > partOf(props.network.last)}
      onClick={() => show(props.part + step)}
    ><span aria-hidden="true">{sign}</span></button>;

  return (
    <div class="flex flex-wrap items-end gap-x-6 gap-y-3 mb-4">
      <div class="max-w-full">
        <label class={labelClass} for={id + "part"}>{t("ipPart")}</label>
        <div class="flex gap-2">
          {arrow(-1, "‹", () => t("ipPartPrevious"))}
          <select id={id + "part"} class={selectClass + " min-w-0"} onChange={e => show(Number(e.currentTarget.value))}>
            <For each={parts()}>{([part, taken]) =>
              <option value={part} selected={part === props.part}>
                {t("ipPartOption", { range: range(part * partSize, part * partSize + partSize - 1), taken })}
              </option>
            }</For>
          </select>
          {arrow(1, "›", () => t("ipPartNext"))}
        </div>
      </div>
      <Show when={partCount(props.network) > maxParts}>
        <form onSubmit={goTo}>
          <label class={labelClass} for={id + "address"}>{t("ipGoTo")}</label>
          <div class="flex gap-2">
            <input
              id={id + "address"}
              name="address"
              class={inputClass}
              placeholder={toAddress(props.network.first)}
              autocomplete="off"
              aria-invalid={wrong()}
              aria-describedby={id + "wrong"}
              onInput={() => setWrong(false)}
            />
            <button type="submit" class={secondaryBtnClass}>{t("ipShow")}</button>
          </div>
        </form>
      </Show>
      <p id={id + "wrong"} role="alert" class="w-full text-red-700 dark:text-red-400 empty:hidden">{wrong() ? t("ipNotInNetwork", { network: props.network.cidr }) : ""}</p>
    </div>
  )
}

function NetworkCard(props: { network: Network }) {

  const sum = () => summary(props.network);
  const size = () => props.network.last - props.network.first + 1;
  const large = () => size() > maxCells;

  // At first, a large network shows the part with the address of this device
  const own = () => [...props.network.used].find(([, u]) => u.state === "self")?.[0] ?? props.network.first;
  const [chosen, setChosen] = createSignal<number>();
  const part = () => chosen() ?? partOf(own());

  const cells = createMemo(() => {
    const from = large() ? Math.max(props.network.first, part() * partSize) : props.network.first;
    const to = large() ? Math.min(props.network.last, part() * partSize + partSize - 1) : props.network.last;
    return Array.from({ length: to - from + 1 }, (_, i) => from + i);
  });

  // The last number is enough if it is the only one that differs
  const long = () => size() > 254 && !large();
  const label = (n: number) => long() ? toAddress(n).split(".").slice(2).join(".") : String(n % 256);
  const legend: [AddressState, () => string][] =
    [["free", () => t("ipFree")], ["online", () => t("online")], ["offline", () => t("offline")], ["self", () => t("ipSelf")]];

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
                  {range(r[0], r[1])} <Show when={r[0] !== r[1]}><span class="font-sans text-slate-500 dark:text-slate-400">({r[1] - r[0] + 1})</span></Show>
                </li>
              }</For>
            </ul>
          </div>
        </Show>

        <div>
          <h3 class="font-medium mb-2">{t("ipMap")}</h3>
          <Show when={large()}>
            <PartPicker network={props.network} part={part()} onChange={setChosen}></PartPicker>
          </Show>
          <ul class="flex flex-wrap gap-x-4 gap-y-1 mb-3 text-xs">
            <For each={legend}>{([state, text]) =>
              <li class="flex items-center gap-1.5">
                <span aria-hidden="true" class={"w-3.5 h-3.5 rounded border " + cellClass[state]}></span>{text()}
              </li>
            }</For>
          </ul>
          <div class={"grid gap-1 text-[11px] tabular-nums " + (long() ? "grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))]")}>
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
          {/* Index keeps the cards, and with them the chosen part, when the devices are reloaded */}
          <Index each={networks()}>{network => <NetworkCard network={network()}></NetworkCard>}</Index>
        </Show>
      </Show>
    </div>
  )
}

export default FreeIPs
