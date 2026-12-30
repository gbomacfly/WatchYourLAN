import { createSignal, onMount, Show } from "solid-js";
import { basePath } from "../../functions/api";
import { appConfig } from "../../functions/exports";
import { t } from "../../functions/i18n";

// Confirms that the settings were saved. The forms reload the page, and the server adds
// what was saved to the address.
function Saved() {

  const [saved, setSaved] = createSignal<string | null>(null);

  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    setSaved(params.get("saved"));
    if (params.has("saved")) {
      // Otherwise the message would come back when the page is reloaded
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  });

  // Without an interface, there is nothing to scan
  const scanning = () => saved() === "scan" &&
    (appConfig().Ifaces.trim() !== "" || (appConfig().ArpStrs ?? []).some(s => s !== ""));

  return (
    <div role="status" class="lg:col-span-2 empty:hidden">
      <Show when={saved()}>
        <div class="rounded-xl border border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 px-4 py-3 text-sm flex flex-wrap items-center gap-x-3 gap-y-1">
          <span><span class="font-medium">{t("saved")}</span> <Show when={scanning()}>{t("savedScan")}</Show></span>
          <Show when={scanning()}>
            <a href={basePath + "/"} class="underline font-medium">{t("savedOverview")}</a>
          </Show>
        </div>
      </Show>
    </div>
  )
}

export default Saved
