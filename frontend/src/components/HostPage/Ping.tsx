import { t } from "../../functions/i18n";
import { createEffect, createSignal, For, Show } from "solid-js";
import { apiGetBanner, apiPortScan, apiSavePortScan } from "../../functions/api";
import { cardBodyClass, cardClass, cardHeaderClass, inputClass, primaryBtnClass, secondaryBtnClass } from "../Config/formStyles";
import { getWellKnownPortName } from "../../functions/wellKnownPorts";
import { OFFLINE_STREAK, OFFLINE_TIMEOUT_MS } from "../../functions/portscan";

function Ping(_props: any) {

  let stop = false;
  let lastLoadedHostId: number | undefined;

  const [beginStr, setBegin] = createSignal("");
  const [endStr, setEnd] = createSignal("");
  const [curPort, setCurPort] = createSignal("");
  const [foundPorts, setFoundPorts] = createSignal<number[]>([]);
  // Banner grabbing is best-effort and can take a couple seconds per port (protocols that
  // don't greet first need a timeout before we fall back to an HTTP request) - so it runs
  // in the background per found port instead of blocking the scan loop. undefined = not
  // fetched yet, "" = fetched but nothing came back, non-empty = the banner text.
  const [banners, setBanners] = createSignal<Record<number, string | undefined>>({});
  // When this scan's results were last saved (either loaded from a previous scan, or just
  // persisted after finishing a fresh one) - empty means this host has never been scanned.
  const [scannedAt, setScannedAt] = createSignal("");
  const [saving, setSaving] = createSignal(false);
  // Set when the scan stopped early because the host stopped answering (rather than
  // because the user hit Stop, or because it ran to completion) - see handleScan.
  const [offlineNote, setOfflineNote] = createSignal("");

  // Load a host's previously saved scan results whenever the host prop (re)loads or changes -
  // e.g. arriving fresh on the page, or navigating from one host's detail page to another's.
  // Skipped while a scan of this host is actively running, so it doesn't clobber live progress.
  createEffect(() => {
    const host = _props.host;
    if (!host?.ID || host.ID === lastLoadedHostId || curPort() !== "") {
      return;
    }
    lastLoadedHostId = host.ID;

    const cachedPorts = host.PortScan?.Ports ?? [];
    setFoundPorts(cachedPorts.map((p: any) => p.Port));
    const cachedBanners: Record<number, string | undefined> = {};
    for (const p of cachedPorts) {
      cachedBanners[p.Port] = p.Banner ?? "";
    }
    setBanners(cachedBanners);
    setScannedAt(host.PortScan?.ScannedAt ?? "");
  });

  const fetchBanner = async (port: number) => {
    try {
      const banner = await apiGetBanner(_props.IP, port);
      setBanners(prev => ({ ...prev, [port]: banner || "" }));
      return banner;
    } catch (err) {
      console.error("Failed to fetch banner for port " + port, err);
      setBanners(prev => ({ ...prev, [port]: "" }));
      return "";
    }
  };

  // Sends only the ports found within [begin, end] - the backend merges those into any
  // previously saved results, replacing just that range and leaving ports outside it
  // (found by an earlier, wider or differently-ranged scan) untouched.
  const persistResults = async (begin: number, end: number) => {
    if (!_props.host?.ID) {
      return;
    }
    setSaving(true);
    try {
      const ports = foundPorts()
        .filter(p => p >= begin && p <= end)
        .map(port => ({ Port: port, Banner: banners()[port] ?? "" }));
      const updated = await apiSavePortScan(_props.host.ID, begin, end, ports);
      setScannedAt(updated?.PortScan?.ScannedAt ?? "");
    } catch (err) {
      console.error("Failed to save port scan results", err);
    } finally {
      setSaving(false);
    }
  };

  const handleScan = async () => {
    stop = false;

    let begin = Number(beginStr());
    if (Number.isNaN(begin) || begin < 1 || begin > 65535) {
      begin = 1;
    }
    let end = Number(endStr());
    if (Number.isNaN(end) || end < 1 || end > 65535) {
      end = 65535;
    }

    // Only clear the ports within the range about to be (re)scanned - ports already
    // found outside it (from an earlier scan of a different range) stay displayed.
    const keptPorts = foundPorts().filter(p => p < begin || p > end);
    const keptBanners = banners();
    setFoundPorts(keptPorts);
    setBanners(Object.fromEntries(keptPorts.map(p => [p, keptBanners[p]])));
    setScannedAt("");
    setOfflineNote("");

    const bannerFetches: Promise<string>[] = [];

    // Counts consecutive checks that took about as long as the backend's own connect
    // timeout without finding the port open - a strong sign the host stopped answering
    // at all, rather than genuinely having lots of closed ports (those come back fast).
    let slowStreak = 0;
    let lastPort = begin - 1;
    let wentOffline = false;
    let scanError = false;

    try {
      for (let i = begin; i <= end; i++) {

        if (stop) {
            break;
        }
        setCurPort(i.toString());

        const startedAt = performance.now();
        const portOpened = await apiPortScan(_props.IP, i);
        const elapsed = performance.now() - startedAt;
        lastPort = i;

        if (portOpened) {
          slowStreak = 0;
          setFoundPorts([...foundPorts(), i].sort((a, b) => a - b));
          bannerFetches.push(fetchBanner(i)); // fire-and-forget, doesn't block the scan
        } else if (elapsed >= OFFLINE_TIMEOUT_MS) {
          slowStreak++;
          if (slowStreak >= OFFLINE_STREAK) {
            wentOffline = true;
            break;
          }
        } else {
          slowStreak = 0;
        }
      }
    } catch (err) {
      // A request failing outright (rather than just resolving to "closed") shouldn't
      // leave the UI stuck showing "Scanning port ..." forever - fall through to the
      // same cleanup as a normal finish, just flagged so nothing gets silently saved
      // as if the range had actually been fully scanned.
      console.error("Port scan failed", err);
      scanError = true;
    }

    // Only persist/finish a scan that ran to completion or stopped itself (offline
    // detection, or an error) - not one that's merely paused by the user. curPort is
    // only cleared here too, so a paused scan still shows the Stop/Continue control
    // with the port it left off at, exactly as before this feature was added.
    if (!stop) {
      setCurPort("");
      await Promise.all(bannerFetches).catch(() => { /* individual fetches already handle their own errors */ });

      if (wentOffline) {
        setOfflineNote(t("stoppedUnreachable", { port: lastPort }));
      } else if (scanError) {
        setOfflineNote(t("stoppedError"));
      }

      if (!scanError) {
        // If the host went offline partway through, only the range actually checked
        // (begin..lastPort) gets persisted - the backend only replaces results within
        // the range it's told was scanned, so anything beyond lastPort (never looked
        // at) is left alone rather than being wrongly marked as scanned-and-closed.
        await persistResults(begin, wentOffline ? lastPort : end);
      }
    }
  };

  const handleStop = () => {
    if (stop) {
      setBegin(curPort());
      handleScan();
    } else {
      stop = true;
    }
  }

  return (
    <div class={cardClass}>
      <h2 class={cardHeaderClass}>{t("portScan")}</h2>
      <div class={cardBodyClass}>
        <div class="flex items-center gap-2">
          <input type="text" class={inputClass} placeholder="1" aria-label={t("firstPort")}
            onInput={e => setBegin(e.target.value)}></input>
          <input type="text" class={inputClass} placeholder="65535" aria-label={t("lastPort")}
            onInput={e => setEnd(e.target.value)}></input>
          <button type="button" onClick={handleScan} class={primaryBtnClass + " whitespace-nowrap"}>{t("scan")}</button>
        </div>
        <Show when={curPort() != ""}>
          <div class="flex items-center justify-between mt-3 text-sm text-slate-500 dark:text-slate-400">
            <button type="button" onClick={handleStop} class={secondaryBtnClass}>{t("stopContinue")}</button>
            <div>{t("scanningPort", { port: curPort() })}</div>
          </div>
        </Show>
        <div role="status">
        <Show when={curPort() == "" && offlineNote()}>
          <div class="mt-3 text-xs text-amber-700 dark:text-amber-400 italic">
            {offlineNote()}
          </div>
        </Show>
        <Show when={curPort() == "" && (scannedAt() || saving())}>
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
                href={"http://" + _props.IP + ":" + port}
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
