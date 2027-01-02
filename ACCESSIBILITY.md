# Accessibility

**English** · [Deutsch](ACCESSIBILITY.de.md)

This fork cares about making the web UI usable for everyone. It is checked
with an automated tool and has been tried out with VoiceOver on macOS, but it
has **not** been through a formal audit. This document describes what has
been done and what is known to be missing.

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
- Text has a contrast of at least 4.5:1 (3:1 for large text) in the light and
  the dark theme, as measured by axe-core.
- A "Skip to content" link is the first element that `Tab` reaches.
- Pages have headings, and links inside sentences are underlined.
- The history shows offline times as empty boxes, not only in another color,
  and has a text summary for screen readers.
- The tag field announces its suggestions and the highlighted entry
  (combobox pattern).
- On narrow windows and at high zoom levels, the sidebar becomes a menu that
  opens over the page. It can be closed with `Escape`, and the page behind it
  can't be focused while it is open.
- The host table announces which column it is sorted by.

As of 2.28.0, axe-core 4 reports no WCAG 2.2 A/AA or best-practice violations
on any page, in both themes, at desktop, tablet and phone width. Automated tools only
find part of all possible problems.

## Known gaps

- NVDA, JAWS and mobile screen readers have not been tested.
- The progress of a running port scan is not announced, only its result.

## Reporting an accessibility issue

Please open a [GitHub issue](https://github.com/gbomacfly/WatchYourLAN/issues)
describing what you're using (browser, OS, assistive technology if any) and
what you ran into. Concrete accessibility bugs are treated like any other
bug report - see [CONTRIBUTING.md](CONTRIBUTING.md).
