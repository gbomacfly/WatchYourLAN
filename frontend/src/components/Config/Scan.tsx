import { rich, t } from "../../functions/i18n";
import { createEffect, createResource, createSignal, For, Show } from "solid-js"
import { appConfig } from "../../functions/exports"
import { apiGetIfaces, apiPath } from "../../functions/api"
import IfaceColors from "./IfaceColors"
import { cardBodyClass, cardClass, cardHeaderClass, inputClass, labelClass, primaryBtnClass, selectClass } from "./formStyles"

function Scan() {

  const [found] = createResource(() => apiGetIfaces().catch(() => undefined));
  const [ifaces, setIfaces] = createSignal("");
  createEffect(() => setIfaces(appConfig().Ifaces)); // the config arrives later

  const names = () => ifaces().split(/\s+/).filter(Boolean);
  const toggle = (name: string) =>
    setIfaces((names().includes(name) ? names().filter(n => n !== name) : [...names(), name]).join(" "));

  return (
    <div class={cardClass}>
      <h2 class={cardHeaderClass}>{t("scanSettings")}</h2>
      <div class={cardBodyClass}>
        <form action={apiPath + '/api/config_settings/'} method="post" class="space-y-4">
          <div>
            <label class={labelClass} for="ifaces">{t("interfaces")}</label>
            <input id="ifaces" name="ifaces" type="text" class={inputClass} aria-describedby="ifaces-help" value={ifaces()} onInput={e => setIfaces(e.currentTarget.value)}></input>
            <p id="ifaces-help" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{t("interfacesHint")}</p>
            <Show when={(found()?.Missing ?? []).length > 0}>
              <p class="mt-1 text-xs text-red-700 dark:text-red-400">{t("ifaceMissing", { names: found()!.Missing.join(", ") })}</p>
            </Show>
            <Show when={(found()?.Found ?? []).length > 0}>
              <p id="ifaces-found" class="mt-2 text-xs text-slate-500 dark:text-slate-400">{t("interfacesFound")}</p>
              <div role="group" aria-labelledby="ifaces-found" class="mt-1 flex flex-wrap gap-2">
                <For each={found()?.Found}>{iface =>
                  <button
                    type="button"
                    aria-pressed={names().includes(iface.Name)}
                    onClick={() => toggle(iface.Name)}
                    class={"px-2.5 py-1 rounded-lg border text-xs font-medium " + (names().includes(iface.Name)
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800")}
                  >{iface.Name} ({iface.Address})</button>
                }</For>
              </div>
            </Show>
          </div>
          <IfaceColors configured={names()}></IfaceColors>
          <div>
            <label class={labelClass} for="timeout">{t("timeout")}</label>
            <input id="timeout" name="timeout" type="number" class={inputClass} value={appConfig().Timeout}></input>
          </div>
          <div>
            <label class={labelClass} for="arpargs">{t("arpArgs")}</label>
            <input id="arpargs" name="arpargs" type="text" class={inputClass} value={appConfig().ArpArgs}></input>
          </div>
          <div>
            <div class={labelClass}>{t("arpStrings")}</div>
            <div class="space-y-2">
              <For each={appConfig().ArpStrs}>{arpStr =>
                <input name="arpstrs" aria-label={t("arpStrings")} type="text" class={inputClass} value={arpStr}></input>
              }</For>
              <input name="arpstrs" aria-label={t("arpStrings")} type="text" class={inputClass}></input>
            </div>
          </div>
          <div>
            <label class={labelClass} for="macvendors">{t("macVendors")}</label>
            <textarea id="macvendors" name="macvendors" class={inputClass} rows="3" spellcheck={false} aria-describedby="macvendors-help" placeholder="BC:24:11=Proxmox VM">{appConfig().MacVendors}</textarea>
            <p id="macvendors-help" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{rich("macVendorsHint", { format: () => <code>PREFIX=Name</code> })}</p>
          </div>
          <div>
            <label class={labelClass} for="log">{t("logLevel")}</label>
            <select id="log" name="log" class={selectClass}>
            <For each={["debug","info","warn","error"]}>{level =>
              <Show
                when={level == appConfig().LogLevel}
                fallback={<option value={level}>{level}</option>}
              >
              <option value={level} selected>{level}</option>
              </Show>
            }</For>
            </select>
          </div>
          <div>
            <label class={labelClass} for="trim">{t("trimHistory")}</label>
            <input id="trim" name="trim" type="number" class={inputClass} value={appConfig().TrimHist}></input>
          </div>
          <div>
            <label class={labelClass} for="trimoffline">{t("trimOffline")}</label>
            <input id="trimoffline" name="trimoffline" type="number" min="0" class={inputClass} aria-describedby="trimoffline-help" value={appConfig().TrimOffline}></input>
            <p id="trimoffline-help" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{t("trimOfflineHint")}</p>
          </div>
          <div>
            <label class={labelClass} for="usedb">{t("useDb")}</label>
            <select id="usedb" name="usedb" class={selectClass}>
              <Show
                when={appConfig().UseDB == "sqlite"}
                fallback={<>
                  <option value="sqlite">sqlite</option>
                  <option value="postgres" selected>postgres</option>
                </>}
              >
                <option value="sqlite" selected>sqlite</option>
                <option value="postgres">postgres</option>
              </Show>
            </select>
          </div>
          <div>
            <label class={labelClass} for="pgconnect">{t("pgConnect")}</label>
            <textarea id="pgconnect" name="pgconnect" class={inputClass} rows="3" wrap="soft">{appConfig().PGConnect}</textarea>
          </div>
          <div class="flex items-center gap-3 pt-1">
            <button type="submit" class={primaryBtnClass}>{t("save")}</button>
            <span class="text-xs text-slate-500 dark:text-slate-400">{t("rescanHint")}</span>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Scan
