import { t } from "../functions/i18n";
import { For, JSX } from "solid-js";
import { ifaces } from "../functions/exports";
import { filterBy, FilterField, filters, resetFilters } from "../functions/view";

const selectClass = "px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500";

function FilterSelect(props: { field: FilterField, label: string, title: string, children: JSX.Element }) {
  return (
    <select
      onChange={e => filterBy(props.field, e.currentTarget.value)}
      class={selectClass}
      title={props.title}
      aria-label={props.title}
    >
      <option value="" disabled selected={filters()[props.field] === undefined}>{props.label}</option>
      {props.children}
    </select>
  )
}

function Filter() {

  const option = (field: FilterField, value: string, label: string) =>
    <option value={value} selected={filters()[field] === value}>{label}</option>;

  return (
    <div class="flex flex-wrap items-center gap-2">
      <FilterSelect field="Iface" label={t("iface")} title={t("filterIface")}>
        <For each={ifaces()}>{iface => option("Iface", iface, iface)}</For>
      </FilterSelect>
      <FilterSelect field="Known" label={t("known")} title={t("filterKnown")}>
        {option("Known", "1", t("known"))}
        {option("Known", "0", t("unknown"))}
      </FilterSelect>
      <FilterSelect field="Now" label={t("online")} title={t("filterOnline")}>
        {option("Now", "1", t("online"))}
        {option("Now", "0", t("offline"))}
      </FilterSelect>
      <button
        onClick={resetFilters}
        title={t("resetFilter")}
        class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20"
      >
        {t("reset")}
      </button>
    </div>
  )
}

export default Filter
