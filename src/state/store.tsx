"use client";

/**
 * Single source of truth for the dashboard.
 *
 * Every figure on every screen comes out of `project()` in the finance engine,
 * recomputed from the live assumptions. No component holds its own copy of a
 * number, and no chart contains a literal.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { project } from "@/lib/finance/engine";
import { setFormatLang } from "@/lib/format";
import { translator, type Lang } from "@/lib/i18n";
import type { Assumptions, Projection, ScenarioId } from "@/lib/types";
import {
  getDirtySnapshot,
  getDirtyServerSnapshot,
  getSetsServerSnapshot,
  getSetsSnapshot,
  getLangServerSnapshot,
  getLangSnapshot,
  getThemeServerSnapshot,
  getThemeSnapshot,
  isAssumptionSets,
  mutateScenario,
  replaceAll,
  resetEverything,
  resetScenario,
  setLang,
  setTheme,
  subscribe,
  type AssumptionSets,
  type Theme,
} from "./persistence";

type Store = {
  scenarioId: ScenarioId;
  setScenarioId: (id: ScenarioId) => void;
  assumptions: Assumptions;
  update: (mutate: (draft: Assumptions) => void) => void;
  reset: () => void;
  resetAll: () => void;
  projection: Projection;
  allProjections: Record<ScenarioId, Projection>;
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  setLang: (next: Lang) => void;
  /** t("বাংলা", "English") — Bangla first, the same shape as ghorardim's t(). */
  t: (bn: string, en: string) => string;
  dirty: boolean;
  saveToServer: () => Promise<string>;
  loadFromServer: () => Promise<string>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("base");

  const sets = useSyncExternalStore(subscribe, getSetsSnapshot, getSetsServerSnapshot);
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, getThemeServerSnapshot);
  const lang = useSyncExternalStore(subscribe, getLangSnapshot, getLangServerSnapshot);

  // Set before any child renders, so every tk()/num()/pct() call below this
  // point formats in the language the tree is about to be painted in.
  setFormatLang(lang);
  const t = useMemo(() => translator(lang), [lang]);
  const dirty = useSyncExternalStore(subscribe, getDirtySnapshot, getDirtyServerSnapshot);

  const allProjections = useMemo(
    () =>
      ({
        conservative: project(sets.conservative),
        base: project(sets.base),
        optimistic: project(sets.optimistic),
      }) as Record<ScenarioId, Projection>,
    [sets],
  );

  const update = useCallback(
    (mutate: (draft: Assumptions) => void) => mutateScenario(scenarioId, mutate),
    [scenarioId],
  );

  const saveToServer = useCallback(async () => {
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "working-set", payload: sets }),
      });
      const body = (await res.json()) as { ok: boolean; message: string };
      return body.message;
    } catch (e) {
      return `Could not reach the server: ${(e as Error).message}`;
    }
  }, [sets]);

  const loadFromServer = useCallback(async () => {
    try {
      const res = await fetch("/api/scenarios?name=working-set");
      const body = (await res.json()) as {
        ok: boolean;
        message: string;
        payload?: AssumptionSets;
      };
      if (body.ok && body.payload) {
        if (!isAssumptionSets(body.payload)) {
          return "The saved set on the server does not match this version of the model and was not loaded.";
        }
        replaceAll(body.payload);
      }
      return body.message;
    } catch (e) {
      return `Could not reach the server: ${(e as Error).message}`;
    }
  }, []);

  const value: Store = {
    scenarioId,
    setScenarioId,
    assumptions: sets[scenarioId],
    update,
    reset: () => resetScenario(scenarioId),
    resetAll: resetEverything,
    projection: allProjections[scenarioId],
    allProjections,
    theme,
    toggleTheme: () => setTheme(theme === "light" ? "dark" : "light"),
    lang,
    setLang,
    t,
    dirty,
    saveToServer,
    loadFromServer,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside <StoreProvider>");
  return v;
}
