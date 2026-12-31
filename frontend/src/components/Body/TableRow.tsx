import { basePath } from "../../functions/api";
import { t } from "../../functions/i18n";
import { createSignal, Show } from "solid-js";
import { editNames, selectedIDs, setSelectedIDs } from "../../functions/exports";
import { columnClass } from "./columns";
import { hardware, otherAddresses, updateHost } from "../../functions/hosts";
import { stripeClass, stripeColor } from "../../functions/ifaceColors";
import IfaceName from "../IfaceName";

import { saveLater } from "../../functions/saveLater";

function TableRow(_props: any) {

  // What is being typed, until it is saved. The answer to an earlier save must not replace it.
  const [typed, setTyped] = createSignal<string>();
  const name = () => typed() ?? _props.host.Name;

  const online = () => _props.host.Now === 1;
  const known = () => _props.host.Known === 1;

  const saveName = saveLater(async (id: number, val: string) => {
    try {
      await updateHost(id, { Name: val });
      if (typed() === val) {
        setTyped(undefined);
      }
    } catch (err) {
      console.error("Failed to save name", err);
    }
  }, 300);

  const handleInput = (n: string) => {
    setTyped(n);
    saveName(_props.host.ID, n);
  };

  const handleToggle = async () => {
    try {
      await updateHost(_props.host.ID, { Known: known() ? 0 : 1 });
    } catch (err) {
      console.error("Failed to change known state", err);
    }
  };

  const handleCheck = (checked: boolean) => {
    const id = _props.host.ID;
    setSelectedIDs(prev => {
      if (checked) {
        return prev.includes(id) ? prev : [...prev, id];
      } else {
        return prev.filter(item => item !== id);
      }
    });
  };

  return (
    <tr id={"host-" + _props.host.ID} style={stripeColor(_props.host.Iface)} class={stripeClass() + "border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"}>
      <td class={columnClass.index + " px-3.5 py-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums"}>{_props.index}.</td>
      <td class="px-2 sm:px-3.5 py-2 whitespace-nowrap">
        <div class="flex items-center gap-2.5">
          <Show when={editNames()}>
            <input
              type="checkbox"
              aria-label={t("selectDevice", { name: _props.host.Name || _props.host.IP })}
              checked={selectedIDs().includes(_props.host.ID)}
              onChange={e => handleCheck((e.target as HTMLInputElement).checked)}
              class="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-500 shrink-0"
            />
          </Show>
          <span role="img" aria-label={online() ? t("online") : t("offline")} class={"w-2 h-2 rounded-full shrink-0 " + (online() ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600")} title={online() ? t("online") : t("offline")}></span>
          <Show
            when={editNames()}
            fallback={
              <a
                href={basePath + "/host/" + _props.host.ID}
                class="font-medium hover:text-brand-600 dark:hover:text-brand-400"
                title={t("openDetails")}
              >
                {name() || t("noName")}
              </a>
            }
          >
            <input type="text" aria-label={t("nameOf", { name: _props.host.Name || _props.host.IP })} class="px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm w-full min-w-[7rem] max-w-[12rem]" value={name()}
              onInput={e => handleInput(e.target.value)}></input>
          </Show>
        </div>
      </td>
      <td class={columnClass.iface + " px-3.5 py-2 text-slate-500 dark:text-slate-400"}><IfaceName name={_props.host.Iface}></IfaceName></td>
      <td class="px-2 sm:px-3.5 py-2 font-mono text-slate-500 dark:text-slate-400">
        <a href={"http://" + _props.host.IP} target="_blank" class="hover:text-brand-600 dark:hover:text-brand-400">{_props.host.IP}</a>
        <Show when={otherAddresses(_props.host).length > 0}>
          <span class="ml-1 text-xs" title={t("otherIps") + ": " + otherAddresses(_props.host).slice(0, 20).join(", ")}>+{otherAddresses(_props.host).length}</span>
        </Show>
      </td>
      <td class={columnClass.mac + " px-3.5 py-2 font-mono text-slate-500 dark:text-slate-400"}>{_props.host.Mac}</td>
      <td class={columnClass.hardware + " px-3.5 py-2 text-slate-500 dark:text-slate-400 max-w-[13rem] truncate"} title={hardware(_props.host)}>{hardware(_props.host)}</td>
      <td class={columnClass.date + " px-3.5 py-2 text-slate-500 dark:text-slate-400"}>{_props.host.Date}</td>
      <td class="px-2 sm:px-3.5 py-2">
        <button
          type="button"
          role="switch"
          aria-checked={known()}
          onClick={handleToggle}
          title={known() ? t("markedKnown") : t("markedUnknown")}
          class={"relative inline-flex h-5 w-9 items-center rounded-full transition-colors " + (known() ? "bg-brand-600" : "bg-slate-300 dark:bg-slate-700")}
        >
          <span class={"inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform " + (known() ? "translate-x-[18px]" : "translate-x-1")}></span>
        </button>
      </td>
      <td class={columnClass.online + " px-3.5 py-2"}>
        <Show
          when={online()}
          fallback={<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">{t("offline")}</span>}
        >
          <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">{t("online")}</span>
        </Show>
      </td>
      <td class={columnClass.details + " px-3.5 py-2 text-right"}>
        <Show
          when={!editNames()}
        >
          <a href={basePath + "/host/" + _props.host.ID} title={t("details")} aria-label={t("detailsOf", { name: _props.host.Name || _props.host.IP })} class="inline-flex w-7 h-7 rounded-lg items-center justify-center text-slate-500 dark:text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v.01M12 12v.01M12 18v.01"/></svg>
          </a>
        </Show>
      </td>
    </tr>
  )
}

export default TableRow
