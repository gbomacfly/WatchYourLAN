import { createEffect, createSignal, For, Show } from "solid-js";
import { appConfig, ifaces } from "../../functions/exports";
import { t } from "../../functions/i18n";
import { formatColors, IfaceColors as Colors, parseColors } from "../../functions/ifaceColors";
import { checkboxClass, labelClass } from "./formStyles";

// Suggestions, easy to tell apart in light and dark mode
const palette = ["#2563eb", "#16a34a", "#d97706", "#db2777", "#7c3aed", "#0891b2", "#dc2626", "#64748b"];

// A color for each interface, off by default. Part of the form for the scan settings.
function IfaceColors(props: { configured: string[] }) {

  const [colors, setColors] = createSignal<Colors>({});
  createEffect(() => setColors(parseColors(appConfig().IfaceColors))); // the config arrives later

  // Also interfaces that are no longer scanned, as long as they have devices or a color
  const names = () => [...new Set([...props.configured, ...ifaces(), ...Object.keys(colors())])].filter(Boolean);

  const toggle = (name: string, on: boolean) => {
    const { [name]: _, ...rest } = colors();
    const unused = palette.find(color => !Object.values(rest).includes(color)) ?? palette[0];
    setColors(on ? { ...rest, [name]: unused } : rest);
  };

  return (
    <Show when={names().length > 0}>
      <fieldset aria-describedby="ifacecolors-help">
        <legend class={labelClass}>{t("ifaceColors")}</legend>
        <input type="hidden" name="ifacecolors" value={formatColors(colors())}></input>
        <div class="space-y-1">
          <For each={names()}>{name =>
            <div class="flex items-center gap-3 h-8">
              <label class="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" class={checkboxClass} checked={name in colors()} onChange={e => toggle(name, e.currentTarget.checked)}></input>
                {name}
              </label>
              <Show when={name in colors()}>
                <input
                  type="color"
                  aria-label={t("ifaceColorOf", { name })}
                  title={t("ifaceColorOf", { name })}
                  class="w-10 h-7 p-0.5 rounded border border-slate-300 dark:border-slate-600 bg-transparent cursor-pointer"
                  value={colors()[name]}
                  onInput={e => setColors({ ...colors(), [name]: e.currentTarget.value })}
                ></input>
              </Show>
            </div>
          }</For>
        </div>
        <p id="ifacecolors-help" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{t("ifaceColorsHint")}</p>
      </fieldset>
    </Show>
  )
}

export default IfaceColors
