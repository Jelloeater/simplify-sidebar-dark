// ==UserScript==
// @name         Simplify Sidebar — Dark Mode
// @namespace    local.simplify.dark
// @version      1.1.0
// @description  Dark theme for the Simplify autofill sidebar. The panel lives in a shadow root, so the theme is injected there.
// @match        *://*/*
// @run-at       document-start
// @grant        none
// @inject-into  content
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'simplify-sidebar-dark-style';
  const HOST_SEL = '.simplify-jobs-shadow-root';
  const ANCHORS = '#simplify-icon, #fill-button, #close-button, #panel-cta, #panel-cta-reason';

  // Injected into the document: styles the shadow host itself.
  const PAGE_CSS = `
.simplify-jobs-shadow-root {
  background-color: transparent !important;
  color-scheme: dark !important;
}
`;

  // Injected INSIDE the shadow root: the panel's own Tailwind arbitrary-color classes.
  const SHADOW_CSS = String.raw`
:host {
  background-color: #161a1f !important;
  color-scheme: dark !important;
  scrollbar-color: #3a424d #1b2027;
}

/* ---------- surfaces ---------- */
[class*="bg-white"]                { background-color: #161a1f !important; }
[class*="bg-[#f8fafc]"]            { background-color: #1d232b !important; }
[class*="bg-slate-50"]             { background-color: #1f252d !important; }
[class*="bg-[#eceff5]"]            { background-color: #2b323b !important; }
[class*="bg-gray-300"]             { background-color: #3a424d !important; }
[class*="bg-gray-800"]             { background-color: #2b323b !important; }
[class*="bg-primary-lightest"]     { background-color: #0f2f38 !important; }

/* ---------- text ---------- */
[class*="text-black"],
[class*="text-[#263137]"]          { color: #e5e9f0 !important; }
[class*="text-[#8e97a5]"],
[class*="text-[#6b727f]"],
[class*="text-[#67757c]"],
[class*="text-[#687384]"]          { color: #9aa4b2 !important; }
[class*="text-[#12a1c0]"],
.text-primary-dark,
.text-primary-base                 { color: #5ccfe6 !important; }

/* ---------- borders / dividers ---------- */
[class*="border-[#eceff5]"]        { border-color: #2b323b !important; }
[class*="border-[#dff9ff]"]        { border-color: #1c5c69 !important; }
[class*="border-primary-base"]     { border-color: #2f7f92 !important; }
[class*="border-white"]            { border-color: #161a1f !important; }

/* ---------- hover ---------- */
[class*="hover:bg-slate-50"]:hover,
[class*="hover:bg-white"]:hover    { background-color: #242b34 !important; }
[class*="hover:text-primary-darkest"]:hover,
[class*="hover:text-[#687384]"]:hover { color: #7fd8ea !important; }
[class*="hover:border-primary-darkest"]:hover { border-color: #5ccfe6 !important; }

/* ---------- svg tracks (resume gauge) ---------- */
svg path[stroke="#ECEFF5"],
svg path[stroke="#eceff5"]         { stroke: #2b323b !important; }

/* ---------- form controls (tailor / settings modals) ---------- */
input, textarea, select {
  background-color: #1d232b !important;
  color: #e5e9f0 !important;
  border-color: #2b323b !important;
}
::placeholder                      { color: #7a8493 !important; }

/* ---------- scrollbars ---------- */
::-webkit-scrollbar                { width: 10px; height: 10px; }
::-webkit-scrollbar-track          { background: #1b2027; }
::-webkit-scrollbar-thumb          { background: #3a424d; border-radius: 6px; }
::-webkit-scrollbar-thumb:hover    { background: #4a5361; }

/* ---------- keep the gradient CTA readable ---------- */
[class*="bg-[linear-gradient"]     { color: #fff !important; }
`;

  function injectPageStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const host = document.head || document.documentElement;
    if (!host) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = PAGE_CSS;
    host.appendChild(style);
  }

  function injectShadowStyle(shadowRoot) {
    if (!shadowRoot || shadowRoot.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = SHADOW_CSS;
    shadowRoot.appendChild(style);
  }

  // All open shadow roots that look like the Simplify panel.
  let lastFallback = 0;
  function panelShadowRoots() {
    const out = [];
    for (const host of document.querySelectorAll(HOST_SEL)) {
      if (host.shadowRoot) out.push(host.shadowRoot);
    }
    if (out.length) return out;

    // Fallback in case the host class is renamed: scan open shadow roots for panel anchors.
    // Rate-limited, because it walks the whole document.
    const now = Date.now();
    if (now - lastFallback < 4000) return out;
    lastFallback = now;
    for (const el of document.querySelectorAll('div, section, aside')) {
      if (el.shadowRoot && el.shadowRoot.querySelector(ANCHORS)) out.push(el.shadowRoot);
    }
    return out;
  }

  function apply() {
    injectPageStyle();
    for (const sr of panelShadowRoots()) injectShadowStyle(sr);
  }

  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      try { apply(); } catch (e) { /* page mid-teardown */ }
    });
  }

  function start() {
    apply();

    new MutationObserver(schedule).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    // Watch inside each shadow root too: the extension can rebuild its panel subtree.
    const watchShadowRoots = () => {
      for (const sr of panelShadowRoots()) {
        if (sr.__simplifyDarkWatched) continue;
        sr.__simplifyDarkWatched = true;
        new MutationObserver(schedule).observe(sr, { childList: true, subtree: true });
        injectShadowStyle(sr);
      }
    };
    watchShadowRoots();

    // Safety net for re-created hosts / removed styles.
    setInterval(() => {
      if (document.hidden) return;
      watchShadowRoots();
      for (const sr of panelShadowRoots()) {
        if (!sr.getElementById(STYLE_ID)) { injectShadowStyle(sr); break; }
      }
    }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
    start();
  } else {
    start();
  }
})();
