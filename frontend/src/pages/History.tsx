import { basePath } from "../functions/api";
import { t } from "../functions/i18n";
import { For } from "solid-js"
import Filter from "../components/Filter"
import { allHosts, setShow } from "../functions/exports"
import { stripeClass, stripeColor } from "../functions/ifaceColors"
import MacHistory from "../components/MacHistory"
import HistShow from "../components/HistShow"
import { search } from "../functions/view"

function History() {

  search(""); // there is no search field on this page

  const saved = Number(localStorage.getItem("histShow"));
  setShow(saved >= 1 ? saved : 200);

  return (
    <div class="relative rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
      <h1 class="sr-only">{t("history")}</h1>
      <div class="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3">
        <Filter></Filter>
        <div class="sm:ml-auto">
          <HistShow name="histShow"></HistShow>
        </div>
      </div>
      <div class="relative overflow-x-auto">
        <table class="block sm:table min-w-full text-sm">
          <tbody class="block sm:table-row-group">
          <For each={allHosts}>{(host, index) =>
            <tr style={stripeColor(host.Iface)} class={stripeClass() + "block sm:table-row py-1 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"}>
              <td class="hidden sm:table-cell px-3.5 py-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">{index()+1}.</td>
              <td class="block sm:table-cell px-3.5 py-1 sm:py-2 whitespace-nowrap">
                <div class="flex flex-col items-start leading-6">
                  <a href={basePath + "/host/"+host.ID} class="font-medium hover:text-brand-600 dark:hover:text-brand-400">{host.Name || t("noName")}</a>
                  <a href={"http://"+host.IP} target="_blank" class="font-mono text-xs leading-6 text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400">{host.IP}</a>
                </div>
              </td>
              <td class="block sm:table-cell px-3.5 py-1 sm:py-2 w-full">
                <MacHistory mac={host.Mac} date=""></MacHistory>
              </td>
            </tr>
            }</For>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default History
