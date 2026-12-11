import { useSyncExternalStore } from "react";

/**
 * The current `location.search`, read without `useSearchParams`.
 *
 * `useSearchParams` makes a statically prerendered page bail out to the client
 * up to the nearest Suspense boundary, so the server HTML would hold a fallback
 * instead of the real component. This store renders with an empty query on the
 * server and during hydration, then with the real one.
 *
 * It updates on Back/Forward (`popstate`), on URL changes made through
 * `setLocationSearch`, and, where the Navigation API exists, on any other
 * same-document URL change (Next.js router navigations included).
 */
const listeners = new Set<() => void>();

type NavigationLike = EventTarget;

function getNavigation() {
  return (window as Window & { navigation?: NavigationLike }).navigation;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  const navigation = getNavigation();
  navigation?.addEventListener("currententrychange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
    navigation?.removeEventListener("currententrychange", listener);
  };
}

function getSnapshot() {
  return window.location.search;
}

function getServerSnapshot() {
  return "";
}

export function useLocationSearch() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Writes a new URL to history and tells every `useLocationSearch` reader. */
export function setLocationSearch(url: string, mode: "push" | "replace") {
  if (mode === "replace") {
    window.history.replaceState(null, "", url);
  } else {
    window.history.pushState(null, "", url);
  }
  for (const listener of listeners) listener();
}
