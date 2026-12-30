import { t } from "../../functions/i18n";
import { createSignal, For, onCleanup, Show } from "solid-js";
import { Host } from "../../functions/exports";
import { cardBodyClass, cardClass, cardHeaderClass, inputClass, primaryBtnClass, secondaryBtnClass } from "../Config/formStyles";
import { getWellKnownPortName } from "../../functions/wellKnownPorts";
import { portRange, scanPorts } from "../../functions/portscan";

// Belongs to one host. HostPage creates it anew when another one is shown.
function Ping(_props: { host: Host }) {

  const [beginStr, setBegin] = createSignal("");
  const [endStr, setEnd] = createSignal("");

  // Starts with the results of the last scan
  const cached = _props.host.PortScan?.Ports ?? [];
  const [foundPorts, setFoundPorts] = createSignal<number[]>(cached.map(p => p.Port));
  // undefined = not fetched yet, "" = fetched but nothing came back
  const [banners, setBanners] = createSignal<Record<number, string | undefined>>(
    Object.fromEntries(cached.map(p => [p.Port, p.Banner ?? ""])));
  const [scannedAt, setScannedAt] = createSignal(_props.host.PortScan?.ScannedAt ?? ""); // empty = never

  const [curPort, setCurPort] = createSignal(0); // 0 = no scan
  const [rest, setRest] = createSignal<[number, number]>(); // what is left of a paused scan
  const [saving, setSaving] = createSignal(false);
  // Why the scan stopped early, unless the user stopped it
  const [endNote, setEndNote] = createSignal("");

  let stop = false;
  onCleanup(() => { stop = true; }); // what was checked so far is still saved

  const running = () => curPort() !== 0 && rest() === undefined;

  const scan = async (begin: number, end: number) => {
    stop = false;
    setRest(undefined);
    setEndNote("");
    setScannedAt("");
    setCurPort(begin);
    // Only clear the ports that are about to be (re)scanned, others stay displayed
    setFoundPorts(foundPorts().filter(p => p < begin || p > end));

    const { ended, last, saved } = await scanPorts(_props.host, begin, end, {
      onPort: setCurPort,
      onOpen: port => {
        setBanners(prev => ({ ...prev, [port]: undefined }));
        setFoundPorts([...foundPorts(), port].sort((a, b) => a - b));
      },
      onBanner: (port, banner) => setBanners(prev => ({ ...prev, [port]: banner })),
      onSave: () => setSaving(true),
      stopped: () => stop,
    });

    setSaving(false);
    setScannedAt(saved?.PortScan.ScannedAt ?? "");
    if (ended === "stopped" && last < end) {
      setRest([last + 1, end]);
      return;
    }
    setCurPort(0);
    if (ended === "unreachable") {
      setEndNote(t("stoppedUnreachable", { port: last }));
    } else if (ended === "error") {
      setEndNote(t("stoppedError"));
    }
  };

  const handleStop = () => {
    const range = rest();
    if (range) {
      scan(...range);
    } else {
      stop = true;
    }
  };

  return (
    <div class={cardClass}>
      <h2 class={cardHeaderClass}>{t("portScan")}</h2>
      <div class={cardBodyClass}>
        <div class="flex items-center gap-2">
          <input type="text" class={inputClass} placeholder="1" aria-label={t("firstPort")}
            onInput={e => setBegin(e.target.value)}></input>
          <input type="text" class={inputClass} placeholder="65535" aria-label={t("lastPort")}
            onInput={e => setEnd(e.target.value)}></input>
          <button type="button" onClick={() => scan(...portRange(beginStr(), endStr()))} disabled={running()} class={primaryBtnClass + " whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"}>{t("scan")}</button>
        </div>
        <Show when={curPort() !== 0}>
          <div class="flex items-center justify-between mt-3 text-sm text-slate-500 dark:text-slate-400">
            <button type="button" onClick={handleStop} class={secondaryBtnClass}>{t("stopContinue")}</button>
            <div>{t("scanningPort", { port: curPort() })}</div>
          </div>
        </Show>
        <div role="status">
        <Show when={curPort() === 0 && endNote()}>
          <div class="mt-3 text-xs text-amber-700 dark:text-amber-400 italic">
            {endNote()}
          </div>
        </Show>
        <Show when={(curPort() === 0 || rest()) && (scannedAt() || saving())}>
          <div class="mt-3 text-xs text-slate-500 dark:text-slate-400 italic">
            {saving() ? t("saving") : t("lastScan", { date: scannedAt() })}
          </div>
        </Show>
        </div>
        <div class="flex flex-col gap-1.5 mt-3">
        <For each={foundPorts()}>{(port) => {
          const serviceName = getWellKnownPortName(port);
          const banner = () => banners()[port];
          return (
            <div class="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5">
              <a
                href={"http://" + _props.host.IP + ":" + port}
                target="_blank"
                title={t("portTitle", { port }) + (serviceName ? " · " + serviceName : "")}
                class="text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-baseline gap-1.5"
              >
                <span>{port}</span>
                <Show when={serviceName}>
                  <span class="text-xs font-normal text-emerald-700 dark:text-emerald-400">{serviceName}</span>
                </Show>
              </a>
              <Show when={banner() === undefined}>
                <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 italic">{t("readingBanner")}</div>
              </Show>
              <Show when={banner()}>
                <div
                  class="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-full"
                  title={banner()}
                >
                  {banner()}
                </div>
              </Show>
            </div>
          );
        }}</For>
        </div>
      </div>
    </div>
  )
}

export default Ping
