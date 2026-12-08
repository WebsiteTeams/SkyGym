"use client";

import { useSyncExternalStore } from "react";

export const INTRO_EVENT = "sky-intro:leaving";

function subscribe(onChange: () => void) {
  window.addEventListener(INTRO_EVENT, onChange);
  return () => window.removeEventListener(INTRO_EVENT, onChange);
}

function isReady() {
  const splash = document.getElementById("sky-splash");
  return !splash || splash.hidden || splash.dataset.leaving === "true";
}

/** False while the splash screen still covers the page, so entrance animations are not wasted behind it. */
export function useIntroReady() {
  return useSyncExternalStore(subscribe, isReady, () => false);
}
