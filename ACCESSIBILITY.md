# Accessibility

This fork cares about making the web UI usable without a mouse and
comfortable to look at, but it has **not** been through a formal
accessibility audit (no automated WCAG scan, no screen-reader testing). This
document describes what's actually been done and what's known to be
missing, rather than claiming a compliance level it hasn't been verified
against.

## What's implemented

- **Dark / light / system theme** - follows the browser's OS-level
  preference by default, or can be set explicitly (`system`, `light`,
  `dark`), for people who need a specific contrast/brightness setting.
- **Keyboard navigation on the host detail page:**
  - `←` / `→` move to the previous/next host in the currently sorted and
    filtered list, without needing to click the on-screen buttons.
  - The tag-autocomplete dropdown supports `↑`/`↓` to move through
    suggestions (wrapping at either end, scrolling the highlighted entry
    into view), `Enter` to accept the highlighted (or first, if none was
    explicitly navigated to) suggestion, and `Escape` to close it - modeled
    after a browser's own address-bar autocomplete.
  - All of the above is guarded so it never fires while focus is in a text
    input, textarea, select, or any editable element - typing a host name
    or a tag never accidentally triggers page navigation.
- Interactive controls (toggle switches, buttons) carry `title` attributes
  and, where applicable, `role="switch"` / `aria-checked` so their state is
  programmatically exposed, not just conveyed by color.
- Form fields, checkboxes and the online status on the device page have
  names that screen readers can announce.
- The web GUI is available in English and German, and the page's `lang`
  attribute always matches the language shown.

## Known gaps

- Color contrast has not been formally checked against WCAG AA/AAA
  thresholds in either theme.
- No screen-reader testing (VoiceOver/NVDA/JAWS) has been done; some custom
  controls (the tag dropdown in particular) may not announce state changes
  the way a native `<select>` would.
- Some icon-only buttons rely on `title` (hover tooltip) rather than visible
  text or `aria-label` - helpful for sighted mouse users, not reliably
  exposed to every assistive technology.
- No "skip to content" link or documented focus-order review has been done
  for the main host list page.

## Reporting an accessibility issue

Please open a [GitHub issue](https://github.com/gbomacfly/WatchYourLAN/issues)
describing what you're using (browser, OS, assistive technology if any) and
what you ran into. Concrete accessibility bugs are treated like any other
bug report - see [CONTRIBUTING.md](CONTRIBUTING.md).
