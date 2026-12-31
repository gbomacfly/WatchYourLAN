import { rich, shoutrrrDocs, t } from "../../functions/i18n";
import { TextKey } from "../../functions/texts";
import { For, Show } from "solid-js";
import { apiPath, apiTestNotify } from "../../functions/api"
import { appConfig } from "../../functions/exports"
import { inputClass, labelClass, primaryBtnClass, secondaryBtnClass, selectClass } from "./formStyles"

function Basic() {

  const colors: [string, TextKey][] = [["dark", "optionDark"], ["light", "optionLight"], ["system", "optionSystem"]];

  const handleTestNotify = () => {
    apiTestNotify();
  };

  return (
    <div class="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
      <h2 class="px-4 py-3 border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-700 dark:text-slate-200">{t("basicConfig")}</h2>
      <div class="p-4">
        <form action={apiPath + '/api/config/'} method="post" class="space-y-4">
          <div>
            <label class={labelClass} for="host">{t("host")}</label>
            <input id="host" name="host" type="text" class={inputClass} value={appConfig().Host}></input>
          </div>
          <div>
            <label class={labelClass} for="port">{t("port")}</label>
            <input id="port" name="port" type="text" class={inputClass} value={appConfig().Port}></input>
          </div>
          <div>
            <label class={labelClass} for="language">{t("language")}</label>
            <select id="language" name="language" class={selectClass}>
              <option value="auto" selected={!["en", "de"].includes(appConfig().Language)}>{t("languageAuto")}</option>
              <option value="en" lang="en" selected={appConfig().Language === "en"}>English</option>
              <option value="de" lang="de" selected={appConfig().Language === "de"}>Deutsch</option>
            </select>
          </div>
          <div>
            <label class={labelClass} for="color">{t("colorMode")}</label>
            <select id="color" name="color" class={selectClass}>
            <For each={colors}>{([color, label]) =>
              <Show
                when={color == (appConfig().Color || "dark")}
                fallback={<option value={color}>{t(label)}</option>}
              >
                <option value={color} selected>{t(label)}</option>
              </Show>
            }</For>
            </select>
            <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">{t("colorHint")}</div>
          </div>
          <div>
            <label class={labelClass} for="shout">{t("shoutrrrUrl")}</label>
            <textarea id="shout" name="shout" class={inputClass + " w-full"} rows="3" wrap="soft" spellcheck={false} aria-describedby="shout-help" placeholder="ntfy://ntfy.sh/my-topic">{appConfig().ShoutURL}</textarea>
            <p id="shout-help" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{rich("shoutrrrHint", {
              example: () => <code>ntfy://ntfy.sh/my-topic</code>,
              link: () => <a href={shoutrrrDocs} target="_blank" class="text-brand-600 dark:text-brand-400 underline hover:no-underline">{t("shoutrrrHintLink")}</a>,
            })}</p>
          </div>
          <div>
            <label class={labelClass} for="guiurl">{t("guiUrl")}</label>
            <input id="guiurl" name="guiurl" type="text" class={inputClass} aria-describedby="guiurl-help" value={appConfig().GuiURL} placeholder="https://wyl.example.com"></input>
            <p id="guiurl-help" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{t("guiUrlHint")}</p>
          </div>
          <div class="flex items-center gap-2 pt-1">
            <button type="submit" class={primaryBtnClass}>{t("save")}</button>
            <button onClick={handleTestNotify} type="button" class={secondaryBtnClass}>{t("testNotification")}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Basic
