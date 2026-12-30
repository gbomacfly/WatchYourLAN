import { Show } from "solid-js";
import { ifaceColors } from "../functions/ifaceColors";

// Name of an interface, with its color if it has one.
function IfaceName(props: { name: string }) {
  return (
    <span class="inline-flex items-center gap-1.5">
      <Show when={ifaceColors()[props.name]}>
        <span aria-hidden="true" class="w-2.5 h-2.5 rounded-sm shrink-0 ring-1 ring-black/10 dark:ring-white/20" style={{ "background-color": ifaceColors()[props.name] }}></span>
      </Show>
      {props.name}
    </span>
  )
}

export default IfaceName
