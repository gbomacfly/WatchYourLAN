import { t } from "../../functions/i18n";
import { createSignal, For, Show } from "solid-js";
import { allHosts, bkpHosts, editNames, tags, selectedIDs, setEditNames, setSelectedIDs } from "../../functions/exports";
import Filter from "../Filter";
import Search from "../Search";
import { getHosts } from "../../functions/atstart";
import { apiCleanup, apiDelHost, apiGetBanner, apiPortScan, apiSavePortScan, apiSetTags, basePath } from "../../functions/api";
import { OFFLINE_STREAK, OFFLINE_TIMEOUT_MS } from "../../functions/portscan";

function CardHead() {

  const [tagsInput, setTagsInput] = createSignal("");

  const handleEditNames = (toggle: boolean) => {
    if (!toggle) {
      setTagsInput("");
      setSelectedIDs([]);
      getHosts();
    }
    setEditNames(toggle);
  };

  const allSelected = () => allHosts.length > 0 && selectedIDs().length === allHosts.length;

  const handleToggleSelectAll = () => {
    if (allSelected()) {
      setSelectedIDs([]);
    } else {
      setSelectedIDs(allHosts.map(h => h.ID));
    }
  };

  const handleDel = async () => {
    const ids = selectedIDs();

    for (let id of ids) {
      await apiDelHost(id);
    }

    window.location.href = basePath + '/';
  };

  // Same rule as the backend (internal/cleanup). Independent of the current filter.
  const removable = () => bkpHosts().filter(h => h.Now === 0 && h.Known === 0 && (h.Tags ?? []).length === 0 && h.Date !== "").length;

  const [confirmCleanup, setConfirmCleanup] = createSignal(false);
  const [cleanupFailed, setCleanupFailed] = createSignal(false);
  let cleanupButton: HTMLButtonElement | undefined;
  let cancelButton: HTMLButtonElement | undefined;

  const handleAskCleanup = () => {
    setCleanupFailed(false);
    setConfirmCleanup(true);
    cancelButton?.focus(); // not on the button that removes
  };

  const handleCancelCleanup = () => {
    setConfirmCleanup(false);
    cleanupButton?.focus();
  };

  const handleCleanup = async () => {
    try {
      await apiCleanup();
      window.location.href = basePath + '/';
    } catch {
      setCleanupFailed(true);
    }
  };

  const parsedTags = () => tagsInput().split(',').map(t => t.trim()).filter(t => t !== "");

  const handleSetTags = async () => {
    const ids = selectedIDs();
    const newTags = parsedTags();

    if (ids.length === 0) {
      return;
    }

    for (let id of ids) {
      await apiSetTags(id, newTags);
    }

    setTagsInput("");
    setSelectedIDs([]);
    await getHosts();
  };

  // Bulk port scan across all currently selected hosts. Runs one host at a time (each
  // host still scans its own port range sequentially, same as the single-host scan on
  // the detail page) and saves results per host via the same /api/portscan endpoint, so
  // reopening a host's detail page afterwards shows the freshly scanned ports as cached.
  const [scanBegin, setScanBegin] = createSignal("");
  const [scanEnd, setScanEnd] = createSignal("");
  const [scanning, setScanning] = createSignal(false);
  const [scanStatus, setScanStatus] = createSignal("");
  let stopScan = false;

  const handlePortScan = async () => {
    const ids = selectedIDs();
    if (ids.length === 0) {
      return;
    }

    let begin = Number(scanBegin());
    if (Number.isNaN(begin) || begin < 1 || begin > 65535) {
      begin = 1;
    }
    let end = Number(scanEnd());
    if (Number.isNaN(end) || end < 1 || end > 65535) {
      end = 65535;
    }

    stopScan = false;
    setScanning(true);

    // Wrapped so scanning() and scanStatus() always get reset when this finishes - even
    // if something unexpected throws - rather than leaving the toolbar stuck in "scanning"
    // forever with the button disabled and no way to recover short of reloading the page.
    try {
      for (let hi = 0; hi < ids.length; hi++) {
        if (stopScan) {
          break;
        }
        const id = ids[hi];
        const host = allHosts.find(h => h.ID === id);
        if (!host) {
          continue;
        }

        // Skip hosts already known to be offline - no point spending ~3s per port
        // finding out what a single check would already tell us. Now reflects each
        // host's last ARP scan result (refreshed every minute, see atstart.ts), so this
        // can occasionally be stale for a few seconds, but that's the same status the
        // rest of the UI (online dot, filters, ...) already relies on everywhere else.
        if (host.Now !== 1) {
          setScanStatus(t("bulkOffline", { n: hi + 1, total: ids.length, name: host.Name || host.IP }));
          continue;
        }

        const found: number[] = [];
        const bannersMap: Record<number, string> = {};
        const bannerFetches: Promise<void>[] = [];

        // Counts consecutive checks that took about as long as the backend's own connect
        // timeout without finding the port open - a strong sign this host stopped
        // answering at all (e.g. it was switched off mid-scan), rather than genuinely
        // having lots of closed ports (those come back fast). Once seen a few times in a
        // row, stop wasting time on this host's remaining ports and move on to the next.
        let slowStreak = 0;
        let lastPort = begin - 1;
        let wentOffline = false;

        try {
          for (let port = begin; port <= end; port++) {
            if (stopScan) {
              break;
            }
            setScanStatus(t("bulkPort", { n: hi + 1, total: ids.length, name: host.Name || host.IP, port }));

            const startedAt = performance.now();
            const open = await apiPortScan(host.IP, port);
            const elapsed = performance.now() - startedAt;
            lastPort = port;

            if (open) {
              slowStreak = 0;
              found.push(port);
              bannerFetches.push(
                apiGetBanner(host.IP, port)
                  .then(banner => { bannersMap[port] = banner || ""; })
                  .catch(() => { bannersMap[port] = ""; })
              );
            } else if (elapsed >= OFFLINE_TIMEOUT_MS) {
              slowStreak++;
              if (slowStreak >= OFFLINE_STREAK) {
                wentOffline = true;
                setScanStatus(t("bulkUnreachable", { n: hi + 1, total: ids.length, name: host.Name || host.IP }));
                break;
              }
            } else {
              slowStreak = 0;
            }
          }

          // Only persist a host's results once its own range finished or it was skipped
          // for going offline (mirrors the single-host scan's rule) - if the user hit
          // Stop mid-host, leave its previously saved results untouched rather than
          // saving a partial scan as if complete. When it went offline, only the range
          // actually checked (begin..lastPort) is persisted - the backend only replaces
          // results within the range it's told was scanned, so ports never looked at
          // (beyond lastPort) aren't wrongly marked as scanned-and-closed.
          if (!stopScan) {
            await Promise.all(bannerFetches);
            const ports = found.map(port => ({ Port: port, Banner: bannersMap[port] ?? "" }));
            await apiSavePortScan(id, begin, wentOffline ? lastPort : end, ports);
          }
        } catch (err) {
          // A single host's scan/save failing outright shouldn't abort the whole batch -
          // log it and move on to the next selected host.
          console.error("Bulk port scan failed for host " + id, err);
        }
      }
    } finally {
      setScanning(false);
      setScanStatus("");
    }
  };

  const handleStopScan = () => {
    stopScan = true;
  };

  return (
    <div class="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
      <Filter></Filter>
      <div class="flex flex-wrap items-center gap-2 sm:ml-auto">
        <Search></Search>
        <Show
          when={editNames()}
          fallback={<>
            <Show when={removable() > 0}>
              <button
                ref={cleanupButton}
                type="button"
                title={t("cleanupTitle")}
                aria-expanded={confirmCleanup()}
                onClick={handleAskCleanup}
                class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {t("cleanup")}
              </button>
            </Show>
            <button
              title={t("editTitle")}
              onClick={[handleEditNames, true]}
              class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {t("edit")}
            </button>
          </>}
        >
          <button
            type="button"
            onClick={handleToggleSelectAll}
            title={allSelected() ? t("selectNone") : t("selectAll")}
            class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {allSelected() ? t("none") : t("all")}
          </button>
          <input
            type="text"
            list="tag-suggestions"
            value={tagsInput()}
            onInput={e => setTagsInput((e.target as HTMLInputElement).value)}
            placeholder={t("tagsPlaceholder")}
            title={t("bulkTagsHint")}
            aria-label={t("bulkTagsHint")}
            class="px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm w-40"
          />
          <datalist id="tag-suggestions">
            <For each={tags()}>{(tag) => <option value={tag} />}</For>
          </datalist>
          <button
            type="button"
            onClick={handleSetTags}
            disabled={selectedIDs().length === 0}
            title={parsedTags().length === 0 ? t("removeTagsTitle") : t("setTagsTitle")}
            class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {parsedTags().length === 0 ? t("removeTags") : t("setTags")}
          </button>
          <button
            type="button"
            onClick={handleDel}
            title={t("deleteSelected")}
            class="px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/50 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap"
          >
            {t("delete")}
          </button>
          <input
            type="text"
            value={scanBegin()}
            onInput={e => setScanBegin((e.target as HTMLInputElement).value)}
            placeholder="1"
            title={t("firstPort")}
            aria-label={t("firstPort")}
            class="px-2 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm w-14"
          />
          <input
            type="text"
            value={scanEnd()}
            onInput={e => setScanEnd((e.target as HTMLInputElement).value)}
            placeholder="65535"
            title={t("lastPort")}
            aria-label={t("lastPort")}
            class="px-2 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm w-16"
          />
          <button
            type="button"
            onClick={handlePortScan}
            disabled={selectedIDs().length === 0 || scanning()}
            title={t("portScanTitle")}
            class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t("portScan")}
          </button>
          <Show when={scanning()}>
            <button
              type="button"
              onClick={handleStopScan}
              title={t("stopTitle")}
              class="px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/50 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap"
            >
              {t("stop")}
            </button>
          </Show>
          <button
            onClick={[handleEditNames, false]}
            title={t("doneTitle")}
            class="px-3 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 whitespace-nowrap"
          >
            {t("done")}
          </button>
        </Show>
      </div>
      <Show when={confirmCleanup() && !editNames() && removable() > 0}>
        <div
          role="group"
          aria-labelledby="cleanup-question"
          aria-describedby="cleanup-text"
          class="w-full rounded-lg border border-slate-200 dark:border-slate-700 p-3 text-sm space-y-2"
        >
          <p id="cleanup-question" class="font-medium">
            {removable() === 1 ? t("cleanupQuestionOne") : t("cleanupQuestion", { n: removable() })}
          </p>
          <p id="cleanup-text" class="text-slate-600 dark:text-slate-300">{t("cleanupText")}</p>
          <Show when={cleanupFailed()}>
            <p role="alert" class="text-red-700 dark:text-red-400">{t("cleanupFailed")}</p>
          </Show>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCleanup}
              class="px-3 py-2 rounded-lg bg-red-700 text-white font-medium hover:bg-red-800"
            >
              {t("cleanupConfirm")}
            </button>
            <button
              ref={cancelButton}
              type="button"
              onClick={handleCancelCleanup}
              class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      </Show>
      <Show when={editNames() && scanning()}>
        <div class="text-xs text-slate-500 dark:text-slate-400 italic sm:ml-auto">
          {t("bulkRunning", { status: scanStatus() })}
        </div>
      </Show>
    </div>
  )
}

export default CardHead
