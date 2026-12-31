/** BDT and number formatting. One place, so the whole dashboard agrees. */

const PLAIN = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/**
 * "Tk" rather than the Bengali taka sign. The glyph needs a font that carries
 * it, and this dashboard is printed, exported to PDF and pasted into decks
 * where that cannot be relied on. The short form uses the same prefix so the
 * two never disagree on the same screen.
 */
export function tk(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const v = Math.round(value);
  return v < 0 ? `-Tk ${PLAIN.format(Math.abs(v))}` : `Tk ${PLAIN.format(v)}`;
}

/** Compact form for chart axes and tight KPI cards: Tk 12.4L, Tk 3.1Cr. */
export function tkShort(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const sign = value < 0 ? "-" : "";
  const v = Math.abs(value);
  if (v >= 1e7) return `${sign}Tk ${(v / 1e7).toFixed(2)}Cr`;
  if (v >= 1e5) return `${sign}Tk ${(v / 1e5).toFixed(1)}L`;
  if (v >= 1e3) return `${sign}Tk ${(v / 1e3).toFixed(0)}k`;
  return `${sign}Tk ${v.toFixed(0)}`;
}

export function num(value: number, dp = 0): string {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: dp,
    maximumFractionDigits: dp,
  });
}

export function pct(value: number, dp = 1): string {
  if (!Number.isFinite(value)) return "—";
  return `${value.toFixed(dp)}%`;
}

export function monthLabel(month: number | null): string {
  return month === null ? "Not within the projection" : `Month ${month}`;
}
