"use client";

import { useStore } from "@/state/store";
import { TERM } from "@/lib/i18n";

/**
 * Chart layer.
 *
 * Colours are CSS custom properties, so a theme switch repaints every mark
 * without React re-rendering a palette. The hues are the validated default
 * categorical order (slots 1..5); on the light surface several of them fall
 * below 3:1 against white, so every chart here ships a legend and every screen
 * that uses one also shows the same numbers in a table.
 */

import { useState, type ReactNode } from "react";

/**
 * Recharts animates marks up from zero on mount. That is fine on screen and
 * wrong everywhere else: a print-to-PDF, a screenshot, or a scenario switch
 * can all capture the chart mid-animation and produce an empty plot. The
 * dashboard is meant to be exported, so the animation is off throughout.
 */
const NO_ANIM = { isAnimationActive: false } as const;
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { num, tk, tkShort } from "@/lib/format";

/** Not every series is money. A count axis labelled "Tk 3" is just wrong. */
export type ValueKind = "currency" | "count";
const axisFmt = (kind: ValueKind) => (kind === "count" ? (v: number) => num(v, 1) : tkShort);

export const SERIES = [
  "var(--series-1)",
  "var(--series-2)",
  "var(--series-3)",
  "var(--series-4)",
  "var(--series-5)",
  "var(--series-6)",
  "var(--series-7)",
  "var(--series-8)",
];

const GRID = "var(--grid)";
const AXIS = "var(--text-muted)";

type Point = Record<string, string | number>;
export type SeriesDef = { key: string; name: string; colour: string };

function TooltipBox({
  active,
  payload,
  label,
  format = tk,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number | string; color?: string; dataKey?: string }[];
  label?: string | number;
  format?: (v: number) => string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className="card"
      style={{ padding: "0.6rem 0.75rem", boxShadow: "0 6px 24px rgba(0,0,0,0.12)" }}
    >
      <div className="text-xs font-semibold mb-1.5">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-xs leading-5">
          <span
            aria-hidden
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              background: p.color,
              flexShrink: 0,
            }}
          />
          <span className="muted">{p.name}</span>
          <span className="ml-auto tnum font-semibold">
            {typeof p.value === "number" ? format(p.value) : p.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ChartFrame({
  title,
  note,
  children,
  tableView,
  height = 300,
}: {
  title: string;
  note?: string;
  children: ReactNode;
  tableView?: ReactNode;
  height?: number;
}) {
  const { t } = useStore();
  const [showTable, setShowTable] = useState(false);
  return (
    <div className="card card-pad">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {note && <p className="dim text-xs mt-0.5 leading-snug">{note}</p>}
        </div>
        {tableView && (
          <button
            type="button"
            className="chip no-print"
            onClick={() => setShowTable((v) => !v)}
            aria-pressed={showTable}
          >
            {showTable ? t(TERM.chart.bn, TERM.chart.en) : t(TERM.table.bn, TERM.table.en)}
          </button>
        )}
      </div>
      {showTable && tableView ? (
        tableView
      ) : (
        <div style={{ width: "100%", height }}>
          <ResponsiveContainer width="100%" height="100%">
            {children as React.ReactElement}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

/**
 * Defined once at module scope rather than per render: a new component
 * identity on every render would make Recharts remount the tooltip and lose
 * the hover.
 */
const CurrencyTooltip = <TooltipBox format={tk} />;
const CountTooltip = <TooltipBox format={(v: number) => num(v, 2)} />;
const tooltipFor = (kind: ValueKind) => (kind === "count" ? CountTooltip : CurrencyTooltip);

const legendStyle = { fontSize: "0.72rem", paddingTop: "0.5rem" };

export function StackedBars({
  data,
  series,
  xKey = "label",
}: {
  data: Point[];
  series: SeriesDef[];
  xKey?: string;
}) {
  return (
    <BarChart data={data} margin={{ top: 4, right: 8, left: 4, bottom: 0 }}>
      <CartesianGrid stroke={GRID} vertical={false} />
      <XAxis dataKey={xKey} stroke={AXIS} tickLine={false} axisLine={{ stroke: GRID }} interval="preserveStartEnd" minTickGap={24} />
      <YAxis stroke={AXIS} tickLine={false} axisLine={false} tickFormatter={tkShort} width={62} />
      <Tooltip content={CurrencyTooltip} cursor={{ fill: "var(--surface-2)" }} />
      <Legend wrapperStyle={legendStyle} iconType="square" iconSize={9} />
      {series.map((s, i) => (
        <Bar
          key={s.key}
          dataKey={s.key}
          name={s.name}
          {...NO_ANIM}
          stackId="a"
          fill={s.colour}
          /* 2px surface gap keeps adjacent segments from fusing. */
          stroke="var(--surface-1)"
          strokeWidth={1}
          radius={i === series.length - 1 ? [4, 4, 0, 0] : undefined}
        />
      ))}
    </BarChart>
  );
}

export function Lines({
  data,
  series,
  xKey = "label",
  zeroLine = false,
  valueKind = "currency",
}: {
  data: Point[];
  series: SeriesDef[];
  xKey?: string;
  zeroLine?: boolean;
  valueKind?: ValueKind;
}) {
  return (
    <LineChart data={data} margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
      <CartesianGrid stroke={GRID} vertical={false} />
      <XAxis dataKey={xKey} stroke={AXIS} tickLine={false} axisLine={{ stroke: GRID }} interval="preserveStartEnd" minTickGap={24} />
      <YAxis stroke={AXIS} tickLine={false} axisLine={false} tickFormatter={axisFmt(valueKind)} width={62} />
      <Tooltip content={tooltipFor(valueKind)} cursor={{ stroke: "var(--border-strong)" }} />
      {series.length > 1 && <Legend wrapperStyle={legendStyle} iconType="plainline" iconSize={14} />}
      {zeroLine && <ReferenceLine y={0} stroke="var(--border-strong)" strokeDasharray="3 3" />}
      {series.map((s) => (
        <Line
          key={s.key}
          {...NO_ANIM}
          type="monotone"
          dataKey={s.key}
          name={s.name}
          stroke={s.colour}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--surface-1)" }}
        />
      ))}
    </LineChart>
  );
}

export function CashChart({ data }: { data: Point[] }) {
  const { t } = useStore();
  const netName = t("এই মাসের নিট cash", "Net cash this month");
  const closingName = t("মাস শেষের balance", "Closing balance");
  return (
    <ComposedChart data={data} margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
      <CartesianGrid stroke={GRID} vertical={false} />
      <XAxis dataKey="label" stroke={AXIS} tickLine={false} axisLine={{ stroke: GRID }} interval="preserveStartEnd" minTickGap={24} />
      <YAxis stroke={AXIS} tickLine={false} axisLine={false} tickFormatter={tkShort} width={62} />
      <Tooltip content={CurrencyTooltip} cursor={{ fill: "var(--surface-2)" }} />
      <Legend wrapperStyle={legendStyle} iconSize={9} />
      <ReferenceLine y={0} stroke="var(--border-strong)" />
      <Bar {...NO_ANIM} dataKey="net" name={netName} radius={[3, 3, 0, 0]}>
        {data.map((d, i) => (
          <Cell key={i} fill={(d.net as number) < 0 ? "var(--critical)" : "var(--series-3)"} />
        ))}
      </Bar>
      <Line
        {...NO_ANIM}
        type="monotone"
        dataKey="closing"
        name={closingName}
        stroke="var(--series-1)"
        strokeWidth={2}
        dot={false}
        activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--surface-1)" }}
      />
    </ComposedChart>
  );
}

export function AreaTrend({
  data,
  series,
}: {
  data: Point[];
  series: SeriesDef[];
}) {
  return (
    <AreaChart data={data} margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
      <defs>
        {series.map((s) => (
          <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={s.colour} stopOpacity={0.28} />
            <stop offset="100%" stopColor={s.colour} stopOpacity={0.02} />
          </linearGradient>
        ))}
      </defs>
      <CartesianGrid stroke={GRID} vertical={false} />
      <XAxis dataKey="label" stroke={AXIS} tickLine={false} axisLine={{ stroke: GRID }} interval="preserveStartEnd" minTickGap={24} />
      <YAxis stroke={AXIS} tickLine={false} axisLine={false} tickFormatter={tkShort} width={62} />
      <Tooltip content={CurrencyTooltip} cursor={{ stroke: "var(--border-strong)" }} />
      {series.length > 1 && <Legend wrapperStyle={legendStyle} iconType="square" iconSize={9} />}
      {series.map((s) => (
        <Area
          key={s.key}
          {...NO_ANIM}
          type="monotone"
          dataKey={s.key}
          name={s.name}
          stroke={s.colour}
          strokeWidth={2}
          fill={`url(#g-${s.key})`}
        />
      ))}
    </AreaChart>
  );
}

/**
 * Funnel as a horizontal ordinal bar chart.
 *
 * An ordinal ramp, not a categorical one: the stages are ordered, so a single
 * blue hue running light to dark carries the sequence. The lightest step is
 * 250, which is the lightest that still clears 2:1 on the light surface.
 */
const FUNNEL_RAMP = [
  "#84b9f3", "#6aabf1", "#519ced", "#338ced", "#257de0",
  "#2370cd", "#1b64be", "#1757ac", "#0f4a96", "#0e3d7e",
];

export function FunnelBars({
  data,
}: {
  data: { name: string; count: number; weightedValue: number }[];
}) {
  // Deals, not value. Expected value is conserved along a probability chain,
  // so plotting weighted value gives a rectangle rather than a funnel.
  const { t } = useStore();
  const stageName = t("এই ধাপে deal", "Deals at this stage");
  return (
    <BarChart
      data={data}
      layout="vertical"
      margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
      barCategoryGap={4}
    >
      <CartesianGrid stroke={GRID} horizontal={false} />
      <XAxis type="number" stroke={AXIS} tickLine={false} axisLine={false} tickFormatter={(v: number) => num(v, 1)} />
      <YAxis
        type="category"
        dataKey="name"
        stroke={AXIS}
        tickLine={false}
        axisLine={false}
        width={150}
        tick={{ fontSize: 11 }}
      />
      <Tooltip content={CountTooltip} cursor={{ fill: "var(--surface-2)" }} />
      <Bar {...NO_ANIM} dataKey="count" name={stageName} radius={[0, 4, 4, 0]}>
        {data.map((_, i) => (
          <Cell key={i} fill={FUNNEL_RAMP[Math.min(i, FUNNEL_RAMP.length - 1)]} />
        ))}
      </Bar>
    </BarChart>
  );
}

export function GroupedBars({
  data,
  series,
  xKey = "label",
}: {
  data: Point[];
  series: SeriesDef[];
  xKey?: string;
}) {
  return (
    <BarChart data={data} margin={{ top: 4, right: 8, left: 4, bottom: 0 }} barGap={2}>
      <CartesianGrid stroke={GRID} vertical={false} />
      <XAxis dataKey={xKey} stroke={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
      <YAxis stroke={AXIS} tickLine={false} axisLine={false} tickFormatter={tkShort} width={62} />
      <Tooltip content={CurrencyTooltip} cursor={{ fill: "var(--surface-2)" }} />
      <Legend wrapperStyle={legendStyle} iconType="square" iconSize={9} />
      <ReferenceLine y={0} stroke="var(--border-strong)" />
      {series.map((s) => (
        <Bar key={s.key} {...NO_ANIM} dataKey={s.key} name={s.name} fill={s.colour} radius={[4, 4, 0, 0]} />
      ))}
    </BarChart>
  );
}
