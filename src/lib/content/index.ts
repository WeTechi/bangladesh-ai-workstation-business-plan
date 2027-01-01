/**
 * Language selector for the written analysis.
 *
 * Each content module has a Bangla twin with the same exports. Picking a set
 * here rather than threading a language through every content lookup keeps
 * the section components unchanged apart from one call.
 *
 * The explicit return type is the safety net: it is taken from the English
 * module, so if a twin ever loses an entry or changes a field the build
 * fails instead of a page rendering half-translated.
 */

import type { Lang } from "@/lib/i18n";

import * as strategyEn from "./strategy";
import * as strategyBn from "./strategy.bn";
import * as marketEn from "./market";
import * as marketBn from "./market.bn";
import * as productEn from "./product";
import * as productBn from "./product.bn";

type StrategyContent = {
  VALUE_PROPOSITION: typeof strategyEn.VALUE_PROPOSITION;
  CANVAS: typeof strategyEn.CANVAS;
  SWOT: typeof strategyEn.SWOT;
  POSITIONING: typeof strategyEn.POSITIONING;
  PLAN_90: typeof strategyEn.PLAN_90;
  ROADMAP_12: typeof strategyEn.ROADMAP_12;
  ROADMAP_3Y: typeof strategyEn.ROADMAP_3Y;
  PARTNERSHIP: typeof strategyEn.PARTNERSHIP;
  RISKS: typeof strategyEn.RISKS;
};

const STRATEGY: Record<Lang, StrategyContent> = {
  en: strategyEn,
  bn: strategyBn,
};

export function strategyContent(lang: Lang): StrategyContent {
  return STRATEGY[lang];
}

type MarketContent = {
  SECTORS: typeof marketEn.SECTORS;
  UNKNOWNS: typeof marketEn.UNKNOWNS;
  COMPETITION: typeof marketEn.COMPETITION;
};

const MARKET: Record<Lang, MarketContent> = {
  en: marketEn,
  bn: marketBn,
};

export function marketContent(lang: Lang): MarketContent {
  return MARKET[lang];
}

type ProductContent = {
  SPECS: typeof productEn.SPECS;
  VENDOR_BENCH: typeof productEn.VENDOR_BENCH;
  FINDINGS: typeof productEn.FINDINGS;
  SOLUTIONS: typeof productEn.SOLUTIONS;
};

const PRODUCT: Record<Lang, ProductContent> = {
  en: productEn,
  bn: productBn,
};

export function productContent(lang: Lang): ProductContent {
  return PRODUCT[lang];
}
