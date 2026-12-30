import { onCleanup } from "solid-js";

// Waits until there was no further call for the given time, so not every key press is saved.
// If the component disappears before that, it saves right away instead of losing the change.
export function saveLater<Args extends unknown[]>(save: (...args: Args) => void, ms: number) {
  let timer: number | undefined;
  let pending: Args | undefined;

  const flush = () => {
    clearTimeout(timer);
    const args = pending;
    pending = undefined;
    if (args) {
      save(...args);
    }
  };
  onCleanup(flush);

  return (...args: Args) => {
    pending = args;
    clearTimeout(timer);
    timer = setTimeout(flush, ms);
  };
}
