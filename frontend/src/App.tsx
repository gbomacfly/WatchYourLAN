import { basePath } from './functions/api';
import { createEffect, lazy, on, onCleanup, onMount } from 'solid-js';
import { Router, Route } from "@solidjs/router";
import './App.css';
import { runAtStart } from './functions/atstart';
import { menuOpen, setMenuOpen, wideWindow } from './functions/menu';
import { syncLanguage, t } from './functions/i18n';

import Body from './pages/Body';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

function App() {

  let mainRef: HTMLElement | undefined;
  let pageRef: HTMLDivElement | undefined;

  syncLanguage();

  onMount(() => {
    runAtStart();

    const closeMenu = () => setMenuOpen(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
      }
    };
    wideWindow.addEventListener("change", closeMenu);
    document.addEventListener("keydown", handleKeyDown);
    onCleanup(() => {
      wideWindow.removeEventListener("change", closeMenu);
      document.removeEventListener("keydown", handleKeyDown);
    });
  });

  // While the menu is open, the page behind it can't be focused or scrolled.
  createEffect(on(menuOpen, (open) => {
    pageRef?.toggleAttribute("inert", open);
    document.body.classList.toggle("overflow-hidden", open);
    document.getElementById(open ? "menu-close" : "menu-button")?.focus();
  }, { defer: true }));

  const Config = lazy(() => import("./pages/Config"));
  const History = lazy(() => import("./pages/History"));
  const FreeIPs = lazy(() => import("./pages/FreeIPs"));
  const HostPage = lazy(() => import("./pages/HostPage"));

  return (
    <div class="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200">
      <a
        href="#content"
        onClick={e => { e.preventDefault(); mainRef?.focus(); }}
        class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-brand-600 focus:text-white"
      >
        {t("skipToContent")}
      </a>
      <Sidebar></Sidebar>
      <div ref={pageRef} class="flex-1 min-w-0">
      <TopBar></TopBar>
      <main ref={mainRef} id="content" tabIndex={-1} class="focus:outline-none px-3 sm:px-6 lg:px-8 py-4 lg:py-8">
        <Router base={basePath}>
          <Route path="/" component={Body}/>
          <Route path="/ips" component={FreeIPs}/>
          <Route path="/config" component={Config}/>
          <Route path="/history" component={History}/>
          <Route path="/host/:id" component={HostPage}/>
        </Router>
      </main>
      </div>
    </div>
  )
}

export default App
