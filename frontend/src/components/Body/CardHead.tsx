import { t } from "../../functions/i18n";
import { createSignal, For, onCleanup, Show } from "solid-js";
import { allHosts, bkpHosts, editNames, tags, selectedIDs, setEditNames, setSelectedIDs } from "../../functions/exports";
import Filter from "../Filter";
import Search from "../Search";
import { getHosts } from "../../functions/atstart";
import { apiCleanup, apiDelHost, apiSetTags, basePath } from "../../functions/api";
import { portRange, scanPorts } from "../../functions/portscan";

function CardHead() {

  const [tagsInput, setTagsInput] = createSignal("");

  const handleEditNames = (toggle: boolean) => {
    if (!toggle) {
      stopScan = true; // its progress and the stop button disappear
      setTagsInput("");
      setSelectedIDs([]);
      getHosts();
    }
    setEditNames(toggle);
  };

  // Only what is on the screen. A filter or the search may have hidden selected hosts, and
  // those must not be deleted or changed without being seen.
  const selected = () => allHosts.filter(h => selectedIDs().includes(h.ID));
  const allSelected = () => allHosts.length > 0 && selected().length === allHosts.length;

  const handleToggleSelectAll = () => {
    if (allSelected()) {
      setSelectedIDs([]);
    } else {
      setSelectedIDs(allHosts.map(h => h.ID));
    }
  };

  const handleDel = async () => {
    for (const id of selected().map(h => h.ID)) {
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
    const newTags = parsedTags();

    for (const id of selected().map(h => h.ID)) {
      await apiSetTags(id, newTags);
    }

    setTagsInput("");
    setSelectedIDs([]);
    await getHosts();
  };

  // Bulk port scan across all selected hosts, one after the other. The results are saved per
  // host, so its detail page shows them afterwards.
  const [scanBegin, setScanBegin] = createSignal("");
  const [scanEnd, setScanEnd] = createSignal("");
  const [scanning, setScanning] = createSignal(false);
  const [scanStatus, setScanStatus] = createSignal("");
  let stopScan = false;
  onCleanup(() => { stopScan = true; });

  const handlePortScan = async () => {
    // Copies, because the list changes while this is running
    const hosts = selected().map(h => ({ ...h }));

    const [begin, end] = portRange(scanBegin(), scanEnd());

    stopScan = false;
    setScanning(true);

    for (const [i, host] of hosts.entries()) {
      if (stopScan) {
        break;
      }
      const place = { n: i + 1, total: hosts.length, name: host.Name || host.IP };

      // Skip hosts that were offline in the last ARP scan - no point spending ~3s per port
      // finding out what we already know.
      if (host.Now !== 1) {
        setScanStatus(t("bulkOffline", place));
        continue;
      }

      const { ended } = await scanPorts(host, begin, end, {
        onPort: port => setScanStatus(t("bulkPort", { ...place, port })),
        onOpen: () => {},
        onBanner: () => {},
        stopped: () => stopScan,
      });
      if (ended === "unreachable") {
        setScanStatus(t("bulkUnreachable", place));
      }
    }

    setScanning(false);
    setScanStatus("");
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
            disabled={selected().length === 0}
            title={parsedTags().length === 0 ? t("removeTagsTitle") : t("setTagsTitle")}
            class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {parsedTags().length === 0 ? t("removeTags") : t("setTags")}
          </button>
          <button
            type="button"
            onClick={handleDel}
            disabled={selected().length === 0}
            title={t("deleteSelected")}
            class="px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/50 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t("delete")}{selected().length > 0 ? " (" + selected().length + ")" : ""}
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
            disabled={selected().length === 0 || scanning()}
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
