import { createResource, createSignal, For, JSX, onCleanup, onMount, Show } from "solid-js";
import { apiGetConfig, apiGetIfaces, apiSetIfaces, basePath, Iface } from "../../functions/api";
import { getHosts } from "../../functions/atstart";
import { appConfig, setAppConfig } from "../../functions/exports";
import { docsUrl, lang, rich, t } from "../../functions/i18n";
import { cardBodyClass, cardClass, cardHeaderClass, primaryBtnClass, secondaryBtnClass } from "../Config/formStyles";

const code = (text: string) => () =>
  <code class="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{text}</code>;

// Shown instead of the empty host list: lets you choose the interface or, if a valid one is
// set, says that the first scan is running.
function NoHosts() {

  const [ifaces, { mutate }] = createResource(() => apiGetIfaces().catch(() => undefined));
  const [failed, setFailed] = createSignal(false);

  onMount(() => {
    const timer = setInterval(getHosts, 5000); // the first devices should show up right away
    onCleanup(() => clearInterval(timer));
  });

  const found = () => ifaces()?.Found ?? [];
  const missing = () => ifaces()?.Missing ?? [];
  const configured = () => appConfig().Ifaces.trim() !== "" || (appConfig().ArpStrs ?? []).some(s => s !== "");
  const scanning = () => configured() && missing().length === 0;

  const title = () =>
    scanning() ? t("noHostsYet")
      : missing().length > 0 ? t("ifaceMissing", { names: missing().join(", ") })
      : t("noIface");

  const choose = async (iface: Iface) => {
    setFailed(false);
    try {
      mutate(await apiSetIfaces(iface.Name));
      setAppConfig(await apiGetConfig());
    } catch {
      setFailed(true);
    }
  };

  const guide = (): JSX.Element =>
    <a
      href={docsUrl("INSTALLATION.html") + (lang() === "de" ? "#schnittstelle-einstellen" : "#set-the-interface")}
      target="_blank"
      rel="noreferrer"
      class="text-brand-700 dark:text-brand-400 underline"
    >{t("noHostsGuide")}</a>;

  const steps = (): JSX.Element =>
    <ol class="list-decimal pl-5 space-y-2">
      <li>{rich("noIfaceStep1", { command: code("ip route show default") })}</li>
      <li>{rich("noIfaceStep2", { dev: code("dev"), example: code("default via 192.168.1.1 dev enp3s0"), name: code("enp3s0") })}</li>
      <li>{t("noIfaceStep3")}</li>
    </ol>;

  return (
    <Show when={!ifaces.loading}>
      <section class={cardClass}>
        <h2 class={cardHeaderClass}><span role="status">{title()}</span></h2>
        <div class={cardBodyClass + " space-y-4 text-sm"}>
          <Show
            when={!scanning()}
            fallback={<p>{rich("noHostsYetText", { ifaces: code(appConfig().Ifaces || "ARP_STRS") })}</p>}
          >
            <p>{missing().length > 0 ? t("ifaceMissingText") : t("noIfaceText")}</p>
            <Show when={found().length > 0} fallback={steps()}>
              <p id="choose-iface">{t("chooseIface")}</p>
              <div role="group" aria-labelledby="choose-iface" class="flex flex-wrap gap-2">
                <For each={found()}>{iface =>
                  <button type="button" class={iface.Default ? primaryBtnClass : secondaryBtnClass} onClick={[choose, iface]}>
                    {iface.Name} ({iface.Address}){iface.Default ? " – " + t("ifaceRecommended") : ""}
                  </button>
                }</For>
              </div>
            </Show>
            <Show when={failed()}>
              <p role="alert" class="text-red-700 dark:text-red-400">{t("ifaceSaveFailed")}</p>
            </Show>
          </Show>
          <div class="flex flex-wrap items-center gap-4">
            <a href={basePath + "/config"} class={secondaryBtnClass + " inline-block"}>{t("noHostsSettings")}</a>
            {guide()}
          </div>
        </div>
      </section>
    </Show>
  )
}

export default NoHosts
