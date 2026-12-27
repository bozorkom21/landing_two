"use client";

import { useSyncExternalStore } from "react";

// TODO: inferred from build — localStorage usage is confirmed, but the original keys
// and persistence schema are unknown. This key stores demo progress only, never access state.
const KEY = "landing-two:preview-progress:v1";
const EVENT = "landing-two:preview-progress";
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENT, listener);
  };
}
function getSnapshot() {
  try { return window.localStorage.getItem(KEY) === "done"; } catch { return false; }
}
function getServerSnapshot() { return false; }
export function usePreviewProgress() {
  const done = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  function setDone(value: boolean) {
    try {
      window.localStorage.setItem(KEY, value ? "done" : "pending");
      window.dispatchEvent(new Event(EVENT));
    } catch { /* storage may be unavailable */ }
  }
  return { done, setDone };
}
