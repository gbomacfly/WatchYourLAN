import { basePath } from "../functions/api";
import { menuOpen, setMenuOpen } from "../functions/menu";
import { t } from "../functions/i18n";

// Only shown on narrow windows, where the sidebar is a menu that opens over the page.
function TopBar() {

  return (
    <header class="lg:hidden sticky top-0 z-20 h-14 flex items-center gap-3 px-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <button
        type="button"
        id="menu-button"
        onClick={() => setMenuOpen(true)}
        aria-label={t("openMenu")}
        aria-expanded={menuOpen()}
        aria-controls="sidebar"
        class="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <svg class="w-6 h-6" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
      <a href={basePath + "/"} class="flex items-center gap-2.5 no-underline">
        <img src={basePath + "/fs/public/favicon.png"} class="w-7 h-7 rounded-lg" alt="" />
        <span class="font-semibold tracking-tight text-slate-900 dark:text-white">WatchYourLAN</span>
      </a>
    </header>
  )
}

export default TopBar
