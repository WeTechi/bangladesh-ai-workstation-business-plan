/**
 * The browser-side persistence layer, modelled as an external store.
 *
 * Reading localStorage in a `useEffect` and then calling setState works, but it
 * causes a cascading render on every load and React's own lint rules now flag
 * it. localStorage is an external system, so it is exposed here the way React
 * intends: a subscribe/getSnapshot pair that `useSyncExternalStore` consumes.
 * Server rendering gets the committed defaults; the browser swaps in the saved
 * set during hydration without a second render pass.
 */

import { SCENARIO_IDS, defaultAssumptions } from "@/lib/assumptions";
import { isLang, type Lang } from "@/lib/i18n";
import type { Assumptions, ScenarioId } from "@/lib/types";

export type AssumptionSets = Record<ScenarioId, Assumptions>;
export type Theme = "light" | "dark";

const LS_KEY = "bd-ai-wks-assumptions-v1";
const LS_THEME = "bd-ai-wks-theme";
const LS_LANG = "bd-ai-wks-lang";

export function freshDefaults(): AssumptionSets {
  return {
    conservative: defaultAssumptions("conservative"),
    base: defaultAssumptions("base"),
    optimistic: defaultAssumptions("optimistic"),
  };
}

/** Stable reference for server rendering and for the pre-hydration snapshot. */
const SERVER_SETS: AssumptionSets = freshDefaults();
const SERVER_THEME: Theme = "light";
/** Bangla is the default: this plan is read here before it is read anywhere. */
const SERVER_LANG: Lang = "bn";

let sets: AssumptionSets = SERVER_SETS;
let theme: Theme = SERVER_THEME;
let lang: Lang = SERVER_LANG;
let dirty = false;
let hydrated = false;

const listeners = new Set<() => void>();

function emit(): void {
  for (const l of listeners) l();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab editing the same model should be reflected here.
  const onStorage = (e: StorageEvent) => {
    if (e.key === LS_KEY || e.key === LS_THEME || e.key === LS_LANG) {
      hydrated = false;
      hydrate();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Pull the saved state in once. Called from getSnapshot, which React may run
 * during render, so it must be idempotent and must return a stable reference
 * on every subsequent call.
 */
function hydrate(): void {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isAssumptionSets(parsed)) {
        sets = parsed;
        dirty = true;
      }
    }
    // The boot script in layout.tsx has already decided and applied the theme
    // (honouring ?theme= and then localStorage). Read it back rather than
    // deciding again, so the toggle label can never disagree with the colours.
    const applied = document.documentElement.dataset.theme;
    if (applied === "dark" || applied === "light") theme = applied;
    // Same contract for the language: the boot script decided it, honouring
    // ?lang= and then localStorage. Read it back instead of deciding twice.
    const appliedLang = document.documentElement.lang;
    if (isLang(appliedLang)) lang = appliedLang;
  } catch {
    // A corrupt or blocked localStorage must never stop the dashboard loading.
  }
}

export function getSetsSnapshot(): AssumptionSets {
  hydrate();
  return sets;
}

export function getSetsServerSnapshot(): AssumptionSets {
  return SERVER_SETS;
}

export function getThemeSnapshot(): Theme {
  hydrate();
  return theme;
}

export function getThemeServerSnapshot(): Theme {
  return SERVER_THEME;
}

export function getLangSnapshot(): Lang {
  hydrate();
  return lang;
}

export function getLangServerSnapshot(): Lang {
  return SERVER_LANG;
}

export function getDirtySnapshot(): boolean {
  hydrate();
  return dirty;
}

export function getDirtyServerSnapshot(): boolean {
  return false;
}

function persistSets(): void {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(sets));
  } catch {
    // Private browsing or a full quota. The session still works in memory.
  }
}

export function mutateScenario(id: ScenarioId, mutate: (draft: Assumptions) => void): void {
  const draft = structuredClone(sets[id]);
  mutate(draft);
  sets = { ...sets, [id]: draft };
  dirty = true;
  persistSets();
  emit();
}

/**
 * Shape check for anything arriving from outside this module: the server, the
 * other tab, or a localStorage entry written by an older version. A malformed
 * payload must be rejected, not rendered, because every page downstream
 * assumes these fields exist.
 */
export function isAssumptionSets(value: unknown): value is AssumptionSets {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return SCENARIO_IDS.every((id) => {
    const a = v[id] as Assumptions | undefined;
    return (
      !!a &&
      typeof a === "object" &&
      typeof a.projectionMonths === "number" &&
      typeof a.totalInvestment === "number" &&
      Array.isArray(a.partners) &&
      !!a.hardware &&
      !!a.services &&
      !!a.pipeline &&
      !!a.opex &&
      !!a.tax
    );
  });
}

export function replaceAll(next: AssumptionSets, markDirty = true): void {
  if (!isAssumptionSets(next)) {
    throw new Error("Rejected an assumption set that does not match the expected shape.");
  }
  sets = next;
  dirty = markDirty;
  persistSets();
  emit();
}

export function resetScenario(id: ScenarioId): void {
  sets = { ...sets, [id]: defaultAssumptions(id) };
  persistSets();
  emit();
}

export function resetEverything(): void {
  sets = freshDefaults();
  dirty = false;
  try {
    window.localStorage.removeItem(LS_KEY);
  } catch {}
  emit();
}

export function setLang(next: Lang): void {
  lang = next;
  try {
    window.localStorage.setItem(LS_LANG, next);
  } catch {}
  // Also the document language, so the browser hyphenates, spell-checks and
  // speaks the page correctly, and CSS can pick the right font stack.
  document.documentElement.lang = next;
  emit();
}

export function setTheme(next: Theme): void {
  theme = next;
  try {
    window.localStorage.setItem(LS_THEME, next);
  } catch {}
  document.documentElement.dataset.theme = next;
  emit();
}
