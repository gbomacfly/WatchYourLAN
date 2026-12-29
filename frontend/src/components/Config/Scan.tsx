import { rich, t } from "../../functions/i18n";
import { For, Show } from "solid-js"
import { appConfig } from "../../functions/exports"
import { apiPath } from "../../functions/api"
import { cardBodyClass, cardClass, cardHeaderClass, inputClass, labelClass, primaryBtnClass, selectClass } from "./formStyles"

function Scan() {

  return (
    <div class={cardClass}>
      <h2 class={cardHeaderClass}>{t("scanSettings")}</h2>
      <div class={cardBodyClass}>
        <form action={apiPath + '/api/config_settings/'} method="post" class="space-y-4">
          <div>
            <label class={labelClass} for="ifaces">{t("interfaces")}</label>
            <input id="ifaces" name="ifaces" type="text" class={inputClass} aria-describedby="ifaces-help" value={appConfig().Ifaces}></input>
            <p id="ifaces-help" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{rich("interfacesHint", { command: () => <code>ip route show default</code> })}</p>
          </div>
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
