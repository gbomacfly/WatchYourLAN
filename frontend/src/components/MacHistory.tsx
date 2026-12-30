import { t } from "../functions/i18n";
import { createEffect, createSignal, For, onCleanup } from "solid-js";
import { getHistoryForMac } from "../functions/history";
import { Host, show } from "../functions/exports";

function MacHistory(_props: any) {

  const [hist, setHist] = createSignal<Host[]>([]);
  const shown = () => hist().slice(0, show());

  createEffect(() => {
    const { mac, date } = _props;
    let current = true; // false as soon as another device or date is shown

    const load = async () => {
      try {
        const history = await getHistoryForMac(mac, date);
        if (current) {
          setHist(history);
        }
      } catch (err) {
        console.error("Failed to load the history", err);
      }
    };

    setHist([]);
    load();
    const interval = setInterval(load, 60000); // 60000 ms = 1 minute

    onCleanup(() => {
      current = false;
      clearInterval(interval);
    });
  });

  return (
    <div
      class="flex flex-wrap gap-0.5"
      role="img"
      aria-label={t("historySummary", { online: shown().filter(h => h.Now !== 0).length, total: shown().length })}
    >
      <For each={shown()}>{h =>
        <span
          title={t("historyEntry", { date: h.Date, iface: h.Iface, ip: h.IP, known: t(h.Known === 1 ? "yes" : "no"), online: t(h.Now === 1 ? "yes" : "no") })}
          class={"inline-block w-2.5 h-4 rounded-sm " + (h.Now === 0 ? "border border-slate-500 dark:border-slate-400" : "bg-emerald-600 dark:bg-emerald-500")}
        ></span>
      }</For>
    </div>
  )
}

export default MacHistory
