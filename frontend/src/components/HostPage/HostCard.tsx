import IfaceName from "../IfaceName";
import { t } from "../../functions/i18n";
import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import { apiDelHost, apiSetTags, apiWOL, basePath } from "../../functions/api";
import { cardBodyClass, cardClass, cardHeaderClass, inputClass } from "../Config/formStyles";
import { hardware, isLocalAddress, otherAddresses, updateHost } from "../../functions/hosts";
import { tags as allTags } from "../../functions/exports";

import { saveLater } from "../../functions/saveLater";

function Row(_props: any) {
  return (
    <div class="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <span class="text-sm text-slate-500 dark:text-slate-400 shrink-0">{_props.label}</span>
      <span class="text-sm font-medium text-slate-800 dark:text-slate-100 text-right min-w-0">{_props.children}</span>
    </div>
  )
}

function TagsEditor(_props: any) {

  const [hostTags, setHostTags] = createSignal<string[]>([]);
  const [newTag, setNewTag] = createSignal("");
  const [dropdownOpen, setDropdownOpen] = createSignal(false);
  // -1 = nothing highlighted (Enter then adds whatever's typed as a new tag);
  // 0..n-1 indexes into availableTags() (Enter then picks that suggestion instead).
  const [highlightedIndex, setHighlightedIndex] = createSignal(-1);

  let containerRef: HTMLDivElement | undefined;
  let dropdownRef: HTMLDivElement | undefined;

  // Keep the local, editable tag list in sync whenever the host prop
  // (re)loads - e.g. once HostPage's async apiGetHost() call resolves.
  createEffect(() => {
    setHostTags([..._props.host.Tags ?? []]);
  });

  // Filters out tags already on this host, and - while the user is typing -
  // further narrows the list down to tags matching what's been typed so far,
  // so the dropdown doubles as an autocomplete suggestion list.
  const availableTags = () => {
    const query = newTag().trim().toLowerCase();
    return allTags().filter(t =>
      !hostTags().includes(t) && (query === "" || t.toLowerCase().includes(query))
    );
  };

  const persist = async (next: string[]) => {
    if (!_props.host?.ID) {
      return;
    }
    setHostTags(next);
    try {
      await apiSetTags(_props.host.ID, next);
    } catch (err) {
      console.error("Failed to save tags", err);
    }
  };

  const addTag = (tag: string) => {
    tag = tag.trim();
    if (tag === "" || hostTags().includes(tag)) {
      return;
    }
    persist([...hostTags(), tag]);
  };

  const removeTag = (tag: string) => {
    persist(hostTags().filter(t => t !== tag));
  };

  const handleAddCustom = () => {
    addTag(newTag());
    setNewTag("");
    setDropdownOpen(false);
  };

  // Highlights the first suggestion (if any) so Enter can accept it right away -
  // without first pressing Down - the same way a browser address bar autocompletes.
  const preselectFirst = () => {
    setHighlightedIndex(availableTags().length > 0 ? 0 : -1);
  };

  const handleTagInput = (value: string) => {
    setNewTag(value);
    // Show the autocomplete suggestions as soon as there's something to
    // match against; an empty field falls back to the full tag list, so
    // leave the dropdown as-is rather than forcing it shut mid-edit.
    if (value.trim() !== "") {
      setDropdownOpen(true);
    }
    // The suggestion list just changed (different filter query) - re-highlight
    // the new first match rather than keeping a now-meaningless old index.
    preselectFirst();
  };

  // Scroll the highlighted suggestion into view as Up/Down moves past the
  // currently visible part of the (possibly scrollable) dropdown.
  createEffect(() => {
    const idx = highlightedIndex();
    if (idx < 0 || !dropdownRef) {
      return;
    }
    dropdownRef.querySelector(`[data-idx="${idx}"]`)?.scrollIntoView({ block: "nearest" });
  });

  const handleKeyDown = (e: KeyboardEvent) => {
    const items = availableTags();

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!dropdownOpen()) {
        setDropdownOpen(true);
        preselectFirst();
        return;
      }
      if (items.length > 0) {
        setHighlightedIndex(i => (i + 1) % items.length);
      }
    } else if (e.key === "ArrowUp") {
      if (!dropdownOpen() || items.length === 0) {
        return;
      }
      e.preventDefault();
      setHighlightedIndex(i => (i - 1 + items.length) % items.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const idx = highlightedIndex();
      if (dropdownOpen() && idx >= 0 && idx < items.length) {
        addTag(items[idx]);
        setNewTag("");
        setDropdownOpen(false);
        setHighlightedIndex(-1);
      } else {
        handleAddCustom();
      }
    } else if (e.key === "Escape") {
      setDropdownOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const handleDocClick = (e: MouseEvent) => {
    if (dropdownOpen() && containerRef && !containerRef.contains(e.target as Node)) {
      setDropdownOpen(false);
    }
  };

  document.addEventListener("click", handleDocClick);
  onCleanup(() => document.removeEventListener("click", handleDocClick));

  return (
    <div class="flex flex-col items-end gap-2 w-full">
      <div class="flex flex-wrap justify-end gap-1.5">
        <For each={hostTags()}>
          {(tag) => (
            <span class="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-medium">
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                title={t("removeTag", { tag })}
                aria-label={t("removeTag", { tag })}
                class="w-3.5 h-3.5 flex items-center justify-center rounded-full leading-none hover:bg-brand-200 dark:hover:bg-brand-800"
              >
                ×
              </button>
            </span>
          )}
        </For>
        <Show when={hostTags().length === 0}>
          <span class="text-xs text-slate-500 dark:text-slate-400 italic">{t("noTags")}</span>
        </Show>
      </div>

      <div class="relative flex items-center gap-1.5" ref={containerRef}>
        <input
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={dropdownOpen()}
          aria-controls="tag-options"
          aria-activedescendant={dropdownOpen() && highlightedIndex() >= 0 ? "tag-option-" + highlightedIndex() : undefined}
          class={inputClass + " text-right w-32"}
          value={newTag()}
          placeholder={t("addTag")}
          title={t("addTagTitle")}
          aria-label={t("addTagTitle")}
          onInput={e => handleTagInput((e.target as HTMLInputElement).value)}
          onFocus={() => { if (newTag().trim() !== "") { setDropdownOpen(true); preselectFirst(); } }}
          onKeyDown={handleKeyDown}
        ></input>
        <button
          type="button"
          onClick={() => {
            const opening = !dropdownOpen();
            setDropdownOpen(opening);
            if (opening) {
              preselectFirst();
            } else {
              setHighlightedIndex(-1);
            }
          }}
          title={t("chooseTag")}
          aria-expanded={dropdownOpen()}
          class="w-8 h-8 shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
        </button>

        <Show when={dropdownOpen()}>
          <div ref={dropdownRef} id="tag-options" role="listbox" aria-label={t("chooseTag")} class="absolute right-0 top-full mt-1 z-10 w-48 max-h-56 overflow-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1">
            <Show when={availableTags().length > 0} fallback={
              <div role="option" aria-disabled="true" aria-selected="false" class="px-3 py-1.5 text-xs text-slate-500 dark:text-slate-400 italic">
                {newTag().trim() !== "" ? t("noMatchingTags") : t("noMoreTags")}
              </div>
            }>
              <For each={availableTags()}>
                {(tag, index) => (
                  <button
                    type="button"
                    role="option"
                    id={"tag-option-" + index()}
                    aria-selected={highlightedIndex() === index()}
                    tabIndex={-1}
                    data-idx={index()}
                    onClick={() => { addTag(tag); setNewTag(""); setDropdownOpen(false); setHighlightedIndex(-1); }}
                    onMouseEnter={() => setHighlightedIndex(index())}
                    class={"block w-full text-left px-3 py-1.5 text-sm " + (
                      highlightedIndex() === index()
                        ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300"
                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    {tag}
                  </button>
                )}
              </For>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  )
}

function HostCard(_props: any) {

  const [known, setKnown] = createSignal(false);

  createEffect(() => {
    setKnown(_props.host.Known === 1);
  });

  // The ID is passed along, so a name is still saved to the right device if the user moves
  // on to the next one within the delay.
  const saveName = saveLater((id: number, val: string) => {
    updateHost(id, { Name: val }).catch(err => console.error("Failed to save name", err));
  }, 300);

  const handleToggle = async () => {
    const id = _props.host.ID;
    try {
      const updated = await updateHost(id, { Known: known() ? 0 : 1 });
      if (_props.host.ID === id) {
        setKnown(updated.Known === 1);
      }
    } catch (err) {
      console.error("Failed to change known state", err);
    }
  };

  const handleDel = async () => {

    await apiDelHost(_props.host.ID);
    window.location.href = basePath + '/';
  };

  const handleWOL = async () => {

    await apiWOL(_props.host.Mac);
  };

  const online = () => _props.host.Now == 1;

  return (
    <div class={cardClass}>
      <h2 class={cardHeaderClass}>{t("device")}</h2>
      <div class={cardBodyClass}>
        <Row label="ID">{_props.host.ID}</Row>
        <Row label={t("name")}>
          <input
            type="text"
            aria-label={t("name")}
            class={inputClass + " text-right"}
            value={_props.host.Name}
            onInput={e => saveName(_props.host.ID, e.target.value)}
          ></input>
        </Row>
        <Row label={t("dnsName")}>{_props.host.DNS}</Row>
        <Row label={t("iface")}><IfaceName name={_props.host.Iface}></IfaceName></Row>
        <Row label={t("ip")}>
          <a href={"http://" + _props.host.IP} target="_blank" class="font-mono text-brand-600 dark:text-brand-400 hover:underline">{_props.host.IP}</a>
        </Row>
        <Show when={otherAddresses(_props.host).length > 0}>
          <Row label={t("otherIps")}>
            <span class="flex flex-wrap justify-end gap-x-3 max-h-40 overflow-y-auto">
              <For each={otherAddresses(_props.host)}>{ip =>
                <a href={"http://" + ip} target="_blank" class="font-mono text-brand-600 dark:text-brand-400 hover:underline">{ip}</a>
              }</For>
            </span>
          </Row>
        </Show>
        <Row label={t("mac")}>
          <span class="font-mono">{_props.host.Mac}</span>
        </Row>
        <Row label={t("hardware")}>{hardware(_props.host)}</Row>
        <Show when={isLocalAddress(_props.host)}>
          <p class="py-2 text-xs text-slate-500 dark:text-slate-400">{t("hwLocalHint")}</p>
        </Show>
        <Row label={t("date")}>{_props.host.Date}</Row>
        <Row label={t("tags")}>
          <TagsEditor host={_props.host}></TagsEditor>
        </Row>
        <Row label={t("known")}>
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
        </Row>
        <Row label={t("online")}>
          <div class="flex items-center justify-end gap-2.5">
            <span role="img" aria-label={online() ? t("online") : t("offline")} title={online() ? t("online") : t("offline")} class={"w-2 h-2 rounded-full shrink-0 " + (online() ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600")}></span>
            <button
              type="button"
              onClick={handleWOL}
              class="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/50 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 whitespace-nowrap"
            >
              {t("wol")}
            </button>
          </div>
        </Row>
        <div class="pt-4">
          <button
            type="button"
            onClick={handleDel}
            class="px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/50 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            {t("deleteDevice")}
          </button>
        </div>
      </div>
    </div>
  )
}

export default HostCard
