# Simplify Sidebar — Dark Mode

A userscript that paints the Simplify autofill sidebar dark. The panel lives inside an open shadow root, so the script injects a stylesheet into the page (for the shadow host) and another into the shadow root (for the panel's Tailwind utility classes).

## Install

1. Install a userscript manager ([Violentmonkey](https://violentmonkey.github.io/) or Tampermonkey).
2. Install from Greasy Fork: https://greasyfork.org/en/scripts/611309-simplify-sidebar-dark-mode
3. Or install the raw script directly from this repo.
3. Open a page where the Simplify sidebar appears.

## How it works

- `PAGE_CSS` makes `.simplify-jobs-shadow-root` transparent with `color-scheme: dark`.
- `SHADOW_CSS` overrides the panel's hardcoded Tailwind classes (`bg-white`, `text-[#263137]`, `border-[#eceff5]`, hover variants, form controls, scrollbars) using `[class*="..."]` selectors and `!important`.
- `MutationObserver`s on the document and each panel shadow root re-apply the style when the extension rebuilds the panel. A 1.5s interval covers removed style nodes, and a rate-limited scan looks for panel anchors if the host class is renamed.

## Updating

Edit `simplify-sidebar-dark.user.js`, bump `@version`, then update the Greasy Fork listing (or paste the new file into the gist). Greasy Fork serves the `@downloadURL` / `@updateURL` headers; keep the gist copy in sync without those headers.

## Notes

- No `@grant`, no network calls, no storage. The script only appends `<style>` elements.
- If Simplify ships native dark mode, uninstall.

## Links

- Repo: https://github.com/Jelloeater/simplify-sidebar-dark
- Greasy Fork: https://greasyfork.org/en/scripts/611309-simplify-sidebar-dark-mode

## License

No license set yet.
