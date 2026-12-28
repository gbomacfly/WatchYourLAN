import { createSignal } from "solid-js";

// Whether the sidebar is open on narrow windows. From Tailwind's "lg" breakpoint on, the
// sidebar is always visible and this has no effect.
export const [menuOpen, setMenuOpen] = createSignal(false);

export const wideWindow = window.matchMedia("(min-width: 1024px)");
