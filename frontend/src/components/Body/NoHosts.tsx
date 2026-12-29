import { JSX, Show } from "solid-js";
import { appConfig } from "../../functions/exports";
import { docsUrl, lang, rich, t } from "../../functions/i18n";
import { cardBodyClass, cardClass, cardHeaderClass, primaryBtnClass } from "../Config/formStyles";

const code = (text: string) => () =>
  <code class="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{text}</code>;

// Shown instead of the empty host list: how to set the interface or, if there is one,
// what to check when no devices show up.
function NoHosts() {

  const configured = () => appConfig().Ifaces.trim() !== "" || (appConfig().ArpStrs ?? []).some(s => s !== "");

  const guide = (): JSX.Element =>
    <a
      href={docsUrl("INSTALLATION.html") + (lang() === "de" ? "#schnittstelle-einstellen" : "#set-the-interface")}
      target="_blank"
      rel="noreferrer"
      class="text-brand-700 dark:text-brand-400 underline"
    >{t("noHostsGuide")}</a>;

  const settings = () => <a href="/config/" class={primaryBtnClass + " inline-block"}>{t("noHostsSettings")}</a>;

  return (
    <section class={cardClass}>
      <h2 class={cardHeaderClass}>{configured() ? t("noHostsYet") : t("noIface")}</h2>
      <div class={cardBodyClass + " space-y-4 text-sm"}>
        <Show
          when={!configured()}
          fallback={<p>{rich("noHostsYetText", { ifaces: code(appConfig().Ifaces || "ARP_STRS") })}</p>}
        >
          <p>{t("noIfaceText")}</p>
          <ol class="list-decimal pl-5 space-y-2">
            <li>{rich("noIfaceStep1", { command: code("ip route show default") })}</li>
            <li>{rich("noIfaceStep2", { dev: code("dev"), example: code("default via 192.168.1.1 dev enp3s0"), name: code("enp3s0") })}</li>
            <li>{t("noIfaceStep3")}</li>
          </ol>
        </Show>
        <div class="flex flex-wrap items-center gap-4">
          {settings()}
          {guide()}
        </div>
      </div>
    </section>
  )
}

export default NoHosts
