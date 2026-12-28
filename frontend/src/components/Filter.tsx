import { t } from "../functions/i18n";
import { createSignal, For } from "solid-js";
import { Host, ifaces, setHistUpdOnFilter } from "../functions/exports";
import { filterFunc } from "../functions/filter";

const selectClass = "px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500";

function Filter() {
  type FilterEvent = Event & {
    currentTarget: HTMLSelectElement;
    target: HTMLSelectElement;
  };

  const [selectValue, setSelectValue] = createSignal("");

  const handleFilter = (field: keyof Host, event: FilterEvent) => {
    const value = event.target ? event.target.value : 0;
    filterFunc(field, value);
    setHistUpdOnFilter(true);
  };

  const handleReset = () => {
    filterFunc("ID", 0);
    setSelectValue("something");
    setSelectValue("");
    setHistUpdOnFilter(true);
  };

  return (
    <div class="flex flex-wrap items-center gap-2">
      <select onChange={(event)=>{handleFilter("Iface", event)}} class={selectClass} title={t("filterIface")} aria-label={t("filterIface")} value={selectValue()}>
        <option value="" selected disabled>{t("iface")}</option>
        <For each={ifaces()}>{(iface) =>
          <option value={iface}>{iface}</option>
        }</For>
      </select>
      <select onChange={(event)=>{handleFilter("Known", event)}} class={selectClass} title={t("filterKnown")} aria-label={t("filterKnown")} value={selectValue()}>
        <option value="" selected disabled>{t("known")}</option>
        <option value={1}>{t("known")}</option>
        <option value={0}>{t("unknown")}</option>
      </select>
      <select onChange={(event)=>{handleFilter("Now", event)}} class={selectClass} title={t("filterOnline")} aria-label={t("filterOnline")} value={selectValue()}>
        <option value="" selected disabled>{t("online")}</option>
        <option value={1}>{t("online")}</option>
        <option value={0}>{t("offline")}</option>
      </select>
      <button
        onClick={handleReset}
        title={t("resetFilter")}
        class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20"
      >
        {t("reset")}
      </button>
    </div>
  )
}

export default Filter
