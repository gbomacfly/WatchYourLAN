import { createRoot, createMemo } from "solid-js";
import { appConfig } from "./exports";

export type IfaceColors = Record<string, string>;

// Reads "eth0=#2563eb;wlan0=#16a34a". The backend has already checked the format.
export const parseColors = (raw: string): IfaceColors =>
  Object.fromEntries((raw ?? "").split(";").filter(Boolean).map(entry => entry.split("=") as [string, string]));

export const formatColors = (colors: IfaceColors) =>
  Object.entries(colors).map(([name, color]) => name + "=" + color).join(";");

export const ifaceColors = createRoot(() => createMemo(() => parseColors(appConfig().IfaceColors)));

// Colored stripe at the start of a table row. As soon as one interface has a color, all rows
// get the same space, so the columns stay aligned. Without colors, nothing changes.
// Use both on the row, the look is in tailwind.css.
export const stripeClass = () => Object.keys(ifaceColors()).length > 0 ? "iface-stripe " : "";
export const stripeColor = (iface: string) => ({ "--iface-color": ifaceColors()[iface] ?? "transparent" });
