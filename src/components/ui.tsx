"use client";

/** Shared presentational pieces. No business logic lives here. */

import type { ReactNode } from "react";
import { num, pct, tk } from "@/lib/format";

export function Card({
  children,
  className = "",
  pad = true,
}: {
  children: ReactNode;
  className?: string;
  pad?: boolean;
}) {
  return <div className={`card ${pad ? "card-pad" : ""} ${className}`}>{children}</div>;
}

export function SectionHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="muted text-sm mt-1 max-w-3xl leading-relaxed">{subtitle}</p>}
      </div>
      {/* One row that scrolls, never two rows that wrap. Bangla labels are
          longer than their English equivalents, and a tab strip breaking onto
          a second line moves every control below it. */}
      {actions && (
        <div className="flex gap-2 no-print overflow-x-auto scroll-x [&>*]:shrink-0 [&>*]:whitespace-nowrap">
          {actions}
        </div>
      )}
    </div>
  );
}

export function Kpi({
  label,
  value,
  sub,
  tone = "neutral",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "neutral" | "good" | "warning" | "critical";
}) {
  const colour =
    tone === "good"
      ? "var(--good)"
      : tone === "warning"
        ? "var(--warning)"
        : tone === "critical"
          ? "var(--critical)"
          : "var(--text-primary)";
  return (
    <Card>
      <div className="dim text-[0.7rem] font-semibold uppercase tracking-wider">{label}</div>
      <div className="text-2xl font-semibold mt-2 tnum" style={{ color: colour }}>
        {value}
      </div>
      {sub && <div className="muted text-xs mt-1.5 leading-snug">{sub}</div>}
    </Card>
  );
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

export function Banner({
  tone,
  title,
  children,
}: {
  tone: "info" | "warning" | "critical" | "good";
  title: string;
  children?: ReactNode;
}) {
  const colour =
    tone === "critical"
      ? "var(--critical)"
      : tone === "warning"
        ? "var(--warning)"
        : tone === "good"
          ? "var(--good)"
          : "var(--accent)";
  const icon = tone === "critical" ? "!" : tone === "warning" ? "!" : tone === "good" ? "✓" : "i";
  return (
    <div
      className="card card-pad mb-4"
      style={{ borderLeft: `3px solid ${colour}` }}
      role={tone === "critical" || tone === "warning" ? "alert" : undefined}
    >
      <div className="flex gap-3">
        <span
          aria-hidden
          className="shrink-0 mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[0.7rem] font-bold"
          style={{ background: colour, color: "#fff" }}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <div className="text-sm font-semibold">{title}</div>
          {children && <div className="muted text-sm mt-1 leading-relaxed">{children}</div>}
        </div>
      </div>
    </div>
  );
}

export function Btn({
  children,
  onClick,
  variant = "ghost",
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "ghost" | "solid";
  title?: string;
}) {
  const base =
    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border whitespace-nowrap";
  const style =
    variant === "solid"
      ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" }
      : { background: "var(--surface-1)", borderColor: "var(--border-strong)" };
  return (
    <button type="button" className={base} style={style} onClick={onClick} title={title}>
      {children}
    </button>
  );
}

export function Field({
  label,
  value,
  onChange,
  suffix,
  hint,
  step = 1,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  hint?: string;
  step?: number;
  min?: number;
  max?: number;
}) {
  return (
    <label className="block">
      <span className="dim text-[0.7rem] font-semibold uppercase tracking-wider">{label}</span>
      <span className="mt-1 flex items-center gap-2">
        <input
          type="number"
          className="field-input"
          value={Number.isFinite(value) ? value : 0}
          step={step}
          min={min}
          max={max}
          onChange={(e) => {
            const v = Number(e.target.value);
            onChange(Number.isFinite(v) ? v : 0);
          }}
        />
        {suffix && <span className="dim text-xs shrink-0">{suffix}</span>}
      </span>
      {hint && <span className="dim text-[0.68rem] mt-1 block leading-snug">{hint}</span>}
    </label>
  );
}

export type Col<T> = {
  key: string;
  label: string;
  get: (row: T) => string | number;
  /** Render in red when the underlying number is negative. */
  negative?: (row: T) => boolean;
};

export function DataTable<T>({
  rows,
  cols,
  maxHeight = "28rem",
  caption,
}: {
  rows: T[];
  cols: Col<T>[];
  maxHeight?: string;
  caption?: string;
}) {
  return (
    <div className="scroll-x" style={{ maxHeight, overflowY: "auto" }}>
      <table className="data">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key} scope="col">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {cols.map((c) => (
                <td key={c.key} className={c.negative?.(r) ? "neg" : undefined}>
                  {c.get(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Money({ value }: { value: number }) {
  return (
    <span className={value < 0 ? "neg tnum" : "tnum"}>{tk(value)}</span>
  );
}

export const fmt = { tk, num, pct };
