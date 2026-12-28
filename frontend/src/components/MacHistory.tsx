import { t } from "../functions/i18n";
import { For, onCleanup, onMount, Show } from "solid-js";
import { getHistoryForMac } from "../functions/history";
import { Host, show } from "../functions/exports";
import { createStore } from "solid-js/store";

function MacHistory(_props: any) {

  const [hist, setHist] = createStore<Host[]>([]);
  const shown = () => hist.slice(0, show());
  let interval: number;

  onMount(async () => {
    const newHistory = await getHistoryForMac(_props.mac, _props.date);
    setHist(newHistory);
    interval = setInterval(async () => {
      // console.log("Upd Hist", new Date());
      const newHistory = await getHistoryForMac(_props.mac, _props.date);
      setHist(newHistory);
    }, 60000); // 60000 ms = 1 minute
  });

  onCleanup(() => {
    clearInterval(interval);
  });

  return (
    <div
      class="flex flex-wrap gap-0.5"
      role="img"
      aria-label={t("historySummary", { online: shown().filter(h => h.Now !== 0).length, total: shown().length })}
    >
      <For each={hist}>{(h, index) =>
        <Show
          when={index() < show()}
        >
          <span
            title={t("historyEntry", { date: h.Date, iface: h.Iface, ip: h.IP, known: t(h.Known === 1 ? "yes" : "no"), online: t(h.Now === 1 ? "yes" : "no") })}
            class={"inline-block w-2.5 h-4 rounded-sm " + (h.Now === 0 ? "border border-slate-500 dark:border-slate-400" : "bg-emerald-600 dark:bg-emerald-500")}
          ></span>
        </Show>
      }</For>
    </div>
  )
}

export default MacHistory
