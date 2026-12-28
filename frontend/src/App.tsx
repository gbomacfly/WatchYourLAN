import { lazy, onMount } from 'solid-js';
import { Router, Route } from "@solidjs/router";
import './App.css';
import { runAtStart } from './functions/atstart';
import { syncLanguage, t } from './functions/i18n';

import Body from './pages/Body';
import Sidebar from './components/Sidebar';

function App() {

  let mainRef: HTMLElement | undefined;

  syncLanguage();

  onMount(() => {
    runAtStart();
  });

  const Config = lazy(() => import("./pages/Config"));
  const History = lazy(() => import("./pages/History"));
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
      <main ref={mainRef} id="content" tabIndex={-1} class="focus:outline-none flex-1 min-w-0 px-6 sm:px-8 py-8">
        <Router>
          <Route path="/" component={Body}/>
          <Route path="/config" component={Config}/>
          <Route path="/history" component={History}/>
          <Route path="/host/:id" component={HostPage}/>
        </Router>
      </main>
    </div>
  )
}

export default App
