import { createEffect, createSignal, JSX } from "solid-js";
import { appConfig } from "./exports";
import { en, de, TextKey } from "./texts";

export type Lang = "en" | "de";

const texts: Record<Lang, Record<TextKey, string>> = { en, de };

const browserLang = (): Lang => {
  for (const l of navigator.languages ?? [navigator.language]) {
    const short = l.toLowerCase().split("-")[0];
    if (short === "de" || short === "en") {
      return short;
    }
  }
  return "en";
};

const resolve = (setting: string | null): Lang =>
  setting === "en" || setting === "de" ? setting : browserLang();

// The configured language only arrives with the async /api/config request. Start with the
// last known setting, so the page doesn't show the wrong language for a moment.
const [langSetting, setLangSetting] = createSignal(localStorage.getItem("language"));

export const lang = (): Lang => resolve(langSetting());

// Follows the setting from the config and keeps the page's lang attribute correct, so
// screen readers use the right pronunciation. Called once, from App.
export function syncLanguage() {
  createEffect(() => {
    const setting = appConfig().Language;
    if (setting) {
      localStorage.setItem("language", setting);
      setLangSetting(setting);
    }
  });
  createEffect(() => {
    document.documentElement.lang = lang();
  });
}

// t returns the text for key in the active language and fills in {placeholders}.
export function t(key: TextKey, params: Record<string, string | number> = {}): string {
  return texts[lang()][key].replace(/\{(\w+)\}/g, (match, name) => String(params[name] ?? match));
}

// rich is like t, but for placeholders that are elements, such as links in a sentence.
export function rich(key: TextKey, parts: Record<string, () => JSX.Element>): JSX.Element {
  return texts[lang()][key].split(/\{(\w+)\}/).map((part, i) => i % 2 === 1 ? parts[part]() : part);
}

export const shoutrrrDocs = "https://shoutrrr.nickfedor.com/latest/services/overview/";

export const docsUrl = (page: string) =>
  "https://gbomacfly.github.io/WatchYourLAN/" + (lang() === "de" ? "de/" : "") + page;
