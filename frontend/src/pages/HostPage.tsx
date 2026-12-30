import { t } from "../functions/i18n";
import { useNavigate, useParams } from "@solidjs/router";
import { createEffect, createResource, onCleanup, onMount, Show } from "solid-js";

import { apiGetHost, basePath } from "../functions/api";
import { allHosts, Host, setLastHostID } from "../functions/exports";
import { secondaryBtnClass } from "../components/Config/formStyles";

import HostCard from "../components/HostPage/HostCard";
import Ping from "../components/HostPage/Ping";
import HistCard from "../components/HostPage/HistCard";

function HostPage() {

  const params = useParams();
  const navigate = useNavigate();

  // Steps to the previous/next host in whatever order the Übersicht table is
  // currently showing (allHosts already reflects the active sort and filter) -
  // so the arrows follow the same list the user navigated in from, not some
  // fixed ID order. Undefined at either end of the list, or before allHosts
  // has loaded yet, which disables the corresponding arrow.
  const currentIndex = (id: number) => allHosts.findIndex(h => h.ID === id);

  const prevHost = (current: Host): Host | undefined => {
    const i = currentIndex(current.ID);
    return i > 0 ? allHosts[i - 1] : undefined;
  };

  const nextHost = (current: Host): Host | undefined => {
    const i = currentIndex(current.ID);
    return i >= 0 && i < allHosts.length - 1 ? allHosts[i + 1] : undefined;
  };

  // params.id can momentarily be undefined on first render in this app's
  // router setup, even though the browser URL already has the correct id -
  // that produced real GET /api/host/undefined requests. Fall back to
  // parsing the id straight out of the URL so the source function never
  // hands createResource a falsy-but-truthy-looking value by accident.
  const hostId = () => params.id || window.location.pathname.split("/").filter(Boolean).pop() || "";

  // createResource (instead of a one-shot onMount) re-fetches whenever
  // hostId() changes, and its accessor is undefined until the fetch
  // resolves - the <Show> below relies on that to guarantee HostCard/Ping/
  // HistCard never render with an undefined host. The fetcher itself is
  // guarded so an empty id never turns into a doomed /api/host/ request.
  const [currentHost] = createResource(hostId, (id) => {
    if (!id) {
      return undefined;
    }
    return apiGetHost(id).catch(() => undefined);
  });

  createEffect(() => {
    const host = currentHost();
    if (host) {
      setLastHostID(host.ID);
    }
  });

  // Left/Right arrow keys step to the previous/next device, same as the buttons - but
  // only when focus isn't in a text field, so typing a device name, a tag, a port
  // range, or picking a history date doesn't accidentally navigate away.
  onMount(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return;
      }

      const host = currentHost();
      if (!host) {
        return;
      }

      if (e.key === "ArrowLeft") {
        const h = prevHost(host);
        if (h) {
          e.preventDefault();
          navigate("/host/" + h.ID);
        }
      } else if (e.key === "ArrowRight") {
        const h = nextHost(host);
        if (h) {
          e.preventDefault();
          navigate("/host/" + h.ID);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    onCleanup(() => document.removeEventListener("keydown", handleKeyDown));
  });

  return (
    <>
    <a href={basePath + "/"} class="inline-block mb-3 text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline">{t("backToOverview")}</a>
    <Show when={currentHost()} fallback={
      <p role="status" class="text-sm text-slate-500 dark:text-slate-400">{currentHost.loading ? t("loading") : t("hostNotFound")}</p>
    }>
      {(host) => (
        <div class="relative flex flex-col gap-4">
          <h1 class="sr-only">{host().Name || host().IP}</h1>
          <div class="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={!prevHost(host())}
              onClick={() => { const h = prevHost(host()); if (h) navigate("/host/" + h.ID); }}
              title={(t("previousDevice") + (prevHost(host())?.Name ? ": " + prevHost(host())!.Name : "")) + " (←)"}
              class={secondaryBtnClass + " disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"}
            >
              ← {t("previous")}
            </button>
            <Show when={currentIndex(host().ID) >= 0}>
              <div class="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {currentIndex(host().ID) + 1} / {allHosts.length}
              </div>
            </Show>
            <button
              type="button"
              disabled={!nextHost(host())}
              onClick={() => { const h = nextHost(host()); if (h) navigate("/host/" + h.ID); }}
              title={(t("nextDevice") + (nextHost(host())?.Name ? ": " + nextHost(host())!.Name : "")) + " (→)"}
              class={secondaryBtnClass + " disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"}
            >
              {t("next")} →
            </button>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <HostCard host={host()}></HostCard>
            {/* Starts over for every device, a running scan belongs to the device it was started on */}
            <Show when={host().ID} keyed>
              <Ping host={host()}></Ping>
            </Show>
          </div>
          <HistCard mac={host().Mac}></HistCard>
        </div>
      )}
    </Show>
    </>
  )
}

export default HostPage
