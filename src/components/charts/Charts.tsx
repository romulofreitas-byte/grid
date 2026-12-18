"use client";

import { AnimatedNumber, MountFade, useMountFill } from "@/components/AnimatedNumber";
import { ChartEmpty } from "@/components/charts/ChartCard";
import {
  CHART,
  formatInt,
  proportionalWidthPct,
  shortDay,
  tooltipStyle,
} from "@/components/charts/chartTheme";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "framer-motion";
import { useId, useState, type PointerEvent } from "react";

function polar(cx: number, cy: number, r: number, angle: number): [number, number] {
  const rad = ((angle - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function donutSlice(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  start: number,
  end: number,
): string {
  const [ox1, oy1] = polar(cx, cy, outer, start);
  const [ox2, oy2] = polar(cx, cy, outer, end);
  const [ix1, iy1] = polar(cx, cy, inner, end);
  const [ix2, iy2] = polar(cx, cy, inner, start);
  const large = end - start > 180 ? 1 : 0;
  return `M ${ox1} ${oy1} A ${outer} ${outer} 0 ${large} 1 ${ox2} ${oy2} L ${ix1} ${iy1} A ${inner} ${inner} 0 ${large} 0 ${ix2} ${iy2} Z`;
}

function money(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function ChartDonut({
  data,
  onSlice,
  activeId,
  asMoney = false,
}: {
  data: { id: string; name: string; value: number; fill: string }[];
  onSlice?: (id: string) => void;
  activeId?: string;
  asMoney?: boolean;
}) {
  const total = data.reduce((sum, row) => sum + row.value, 0);
  if (total <= 0) return <ChartEmpty />;
  const format = asMoney ? money : formatInt;
  let cursor = 0;
  const slices = data
    .filter((row) => row.value > 0)
    .map((row) => {
      const start = (cursor / total) * 360;
      cursor += row.value;
      const end = (cursor / total) * 360;
      return { ...row, start, end: Math.min(end, start + 359.99) };
    });
  return (
    <MountFade className="flex min-w-0 flex-col items-center gap-4 sm:flex-row sm:items-center">
      <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0 sm:h-44 sm:w-44">
        {slices.map((row) => (
          <path
            key={row.id}
            d={donutSlice(60, 60, 32, 52, row.start, row.end)}
            fill={row.fill}
            opacity={activeId && activeId !== row.id ? 0.4 : 1}
            className={onSlice ? "cursor-pointer" : undefined}
            onClick={() => onSlice?.(row.id)}
          >
            <title>
              {row.name}: {format(row.value)}
            </title>
          </path>
        ))}
        <text
          x="60"
          y="56"
          textAnchor="middle"
          className="fill-podium-white"
          fontSize={asMoney ? "10" : "14"}
          fontWeight="800"
        >
          {format(total)}
        </text>
        <text
          x="60"
          y="72"
          textAnchor="middle"
          className="fill-podium-muted"
          fontSize="8"
        >
          total
        </text>
      </svg>
      <ul className="w-full min-w-0 space-y-1.5 text-xs text-podium-gray">
        {data.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              className={cn(
                "flex w-full items-center gap-2 text-left",
                onSlice && "hover:text-podium-white",
                activeId === row.id && "font-bold text-podium-white",
              )}
              onClick={() => onSlice?.(row.id)}
              disabled={!onSlice}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: row.fill }}
              />
              <span className="truncate">{row.name}</span>
              <span className="ml-auto shrink-0 font-semibold tabular-nums text-podium-white">
                {asMoney ? (
                  <AnimatedNumber value={row.value} format="brl" />
                ) : (
                  <AnimatedNumber value={row.value} format="int" />
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </MountFade>
  );
}

export function ChartHBar({
  data,
  onBar,
  activeId,
  color = CHART.active,
}: {
  data: { id: string; name: string; value: number }[];
  onBar?: (id: string) => void;
  activeId?: string;
  color?: string;
}) {
  const filled = useMountFill();
  const reduce = useReducedMotion();
  if (data.length === 0 || data.every((row) => row.value <= 0)) {
    return <ChartEmpty />;
  }
  const max = Math.max(...data.map((row) => row.value), 1);
  return (
    <ul className="space-y-2">
      {data.map((row) => {
        const width = Math.max(4, (row.value / max) * 100) * (filled ? 1 : 0);
        const active = activeId === row.id;
        const inner = (
          <>
            <div className="mb-1 flex justify-between gap-2 text-xs text-podium-gray">
              <span className={cn("truncate", active && "font-bold text-podium-white")}>
                {row.name}
              </span>
              <span className="shrink-0 font-semibold text-podium-white">
                <AnimatedNumber value={row.value} format="int" />
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
              <div
                className={cn("h-full rounded-full", !reduce && "transition-[width] duration-700 ease-out")}
                style={{
                  width: `${width}%`,
                  backgroundColor: color,
                  opacity: activeId && !active ? 0.4 : 1,
                }}
              />
            </div>
          </>
        );
        if (!onBar) return <li key={row.id}>{inner}</li>;
        return (
          <li key={row.id}>
            <button type="button" className="w-full text-left" onClick={() => onBar(row.id)}>
              {inner}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export type ChartSeries = { key: string; name: string; color: string };

export type ChartTip = {
  title: string;
  lines: { key: string; color: string; text: string }[];
};

function LineChart({
  data,
  series,
  stacked,
  asMoney,
  pointTip,
  highlightDay,
}: {
  data: Record<string, string | number>[];
  series: ChartSeries[];
  stacked?: boolean;
  asMoney?: boolean;
  pointTip?: (row: Record<string, string | number>, index: number) => ChartTip;
  highlightDay?: string;
}) {
  const filled = useMountFill();
  const reduce = useReducedMotion();
  const clipId = useId().replace(/:/g, "");
  const [only, setOnly] = useState<string | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  if (data.length === 0) return <ChartEmpty />;

  const visible = series.filter((item) => only == null || item.key === only);
  const drawn = visible.length > 0 ? visible : series;
  const width = 320;
  const height = 160;
  const pad = { l: asMoney ? 44 : 32, r: 8, t: 8, b: 22 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const keys = drawn.map((item) => item.key);
  const totals = data.map((row) =>
    stacked
      ? keys.reduce((sum, key) => sum + Number(row[key] ?? 0), 0)
      : Math.max(...keys.map((key) => Number(row[key] ?? 0)), 0),
  );
  const max = Math.max(...totals, 1);
  const x = (i: number) =>
    pad.l + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (value: number) => pad.t + innerH - (value / max) * innerH;

  const paths = drawn.map((item, seriesIndex) => {
    const top = data.map((row, i) => {
      const value = Number(row[item.key] ?? 0);
      const below = stacked
        ? keys
            .slice(0, seriesIndex)
            .reduce((sum, key) => sum + Number(row[key] ?? 0), 0)
        : 0;
      return { x: x(i), y: y(below + value), base: y(below) };
    });
    const line = top
      .map((point, i) => `${i === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
      .join(" ");
    const area = stacked
      ? `${line} ${[...top]
          .reverse()
          .map((point) => `L ${point.x.toFixed(1)} ${point.base.toFixed(1)}`)
          .join(" ")} Z`
      : `${line} L ${top[top.length - 1]!.x.toFixed(1)} ${y(0).toFixed(1)} L ${top[0]!.x.toFixed(1)} ${y(0).toFixed(1)} Z`;
    return { ...item, line, area, points: top };
  });

  const ticks = [0, 0.5, 1].map((t) => max * t);
  const labelEvery = Math.max(1, Math.ceil(data.length / 6));
  const band = data.length <= 1 ? 8 : innerW / (data.length - 1) / 2;
  const draw = reduce ? undefined : "stroke-dashoffset 900ms ease-out";
  const rise = reduce ? undefined : "transform 700ms ease-out";

  function move(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const vx = ((event.clientX - rect.left) / rect.width) * width;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < data.length; i++) {
      const dist = Math.abs(x(i) - vx);
      if (dist < bestDist) {
        best = i;
        bestDist = dist;
      }
    }
    setHover((current) => (current === best ? current : best));
  }

  const hoverIndex = hover != null && hover < data.length ? hover : null;
  const hoverRow = hoverIndex == null ? null : data[hoverIndex];
  const tipSource =
    hoverRow == null || hoverIndex == null
      ? null
      : (pointTip?.(hoverRow, hoverIndex) ?? {
          title: shortDay(String(hoverRow.day ?? "")),
          lines: drawn.map((item) => ({
            key: item.key,
            color: item.color,
            text: `${item.name}: ${
              asMoney
                ? money(Number(hoverRow[item.key] ?? 0))
                : formatInt(Number(hoverRow[item.key] ?? 0))
            }`,
          })),
        });
  const visibleKeys = new Set(drawn.map((item) => item.key));
  const tip = tipSource
    ? { title: tipSource.title, lines: tipSource.lines.filter((line) => visibleKeys.has(line.key)) }
    : null;
  const hoverX = hoverIndex == null ? 0 : x(hoverIndex);

  return (
    <div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-56 w-full"
          onPointerMove={move}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={pad.l}
                x2={width - pad.r}
                y1={y(tick)}
                y2={y(tick)}
                stroke={CHART.grid}
              />
              <text
                x={pad.l - 4}
                y={y(tick) + 3}
                textAnchor="end"
                fill={CHART.tick}
                fontSize="8"
              >
                {asMoney
                  ? new Intl.NumberFormat("pt-BR", { notation: "compact" }).format(tick / 100)
                  : formatInt(Math.round(tick))}
              </text>
            </g>
          ))}
          {highlightDay
            ? data.map((row, i) =>
                String(row.day) === highlightDay ? (
                  <rect
                    key={`hi-${String(row.day)}`}
                    x={x(i) - band}
                    y={pad.t}
                    width={band * 2}
                    height={innerH}
                    fill={CHART.active}
                    opacity={0.14}
                  />
                ) : null,
              )
            : null}
          <g
            clipPath={`url(#${clipId})`}
            style={{
              transformBox: "fill-box",
              transformOrigin: "center bottom",
              transform: filled ? "scaleY(1)" : "scaleY(0)",
              transition: rise,
            }}
          >
            {paths.map((item) => (
              <path key={`${item.key}-area`} d={item.area} fill={item.color} opacity={0.28} />
            ))}
          </g>
          <clipPath id={clipId}>
            <rect x="0" y="0" width={width} height={height} />
          </clipPath>
          {paths.map((item) => (
            <path
              key={item.key}
              d={item.line}
              fill="none"
              stroke={item.color}
              strokeWidth="1.6"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={filled ? 0 : 1}
              style={{ transition: draw }}
            />
          ))}
          {hoverIndex != null ? (
            <g>
              <line
                x1={hoverX}
                x2={hoverX}
                y1={pad.t}
                y2={height - pad.b}
                stroke={CHART.meta}
                strokeDasharray="2 2"
              />
              {paths.map((item) => {
                const point = item.points[hoverIndex];
                if (!point) return null;
                return <circle key={`${item.key}-dot`} cx={point.x} cy={point.y} r="2.6" fill={item.color} />;
              })}
            </g>
          ) : null}
          {data.map((row, i) =>
            i % labelEvery === 0 || i === data.length - 1 ? (
              <text
                key={String(row.day)}
                x={x(i)}
                y={height - 6}
                textAnchor="middle"
                fill={String(row.day) === highlightDay ? CHART.active : CHART.tick}
                fontSize="8"
                fontWeight={String(row.day) === highlightDay ? 700 : 400}
              >
                {shortDay(String(row.day))}
              </text>
            ) : null,
          )}
        </svg>
        {tip && tip.lines.length > 0 && hoverIndex != null ? (
          <div
            className="pointer-events-none absolute z-10 min-w-[8.5rem] px-2.5 py-1.5"
            style={{
              ...tooltipStyle,
              left: `${(hoverX / width) * 100}%`,
              top: 6,
              transform: hoverX > width * 0.62 ? "translate(calc(-100% - 8px), 0)" : "translate(8px, 0)",
            }}
          >
            <p className="text-[11px] font-semibold text-podium-white">{tip.title}</p>
            <ul className="mt-1 space-y-0.5">
              {tip.lines.map((line) => (
                <li key={`${line.key}-${line.text}`} className="flex items-center gap-1.5 text-[11px] text-podium-gray">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: line.color }} />
                  {line.text}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-podium-gray">
        {series.map((item) => {
          const on = only == null || only === item.key;
          return (
            <li key={item.key}>
              <button
                type="button"
                aria-pressed={on}
                className={cn(
                  "flex items-center gap-1.5 rounded-sm hover:text-podium-white",
                  !on && "opacity-40",
                )}
                onClick={() => setOnly((current) => (current === item.key ? null : item.key))}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="sr-only">
        {series
          .map((item) => {
            const last = Number(data[data.length - 1]?.[item.key] ?? 0);
            return `${item.name}: ${asMoney ? money(last) : formatInt(last)}`;
          })
          .join("; ")}
      </p>
    </div>
  );
}

export function ChartStackedArea({
  data,
  series,
  asMoney = false,
  pointTip,
  highlightDay,
}: {
  data: Record<string, string | number>[];
  series: ChartSeries[];
  asMoney?: boolean;
  pointTip?: (row: Record<string, string | number>, index: number) => ChartTip;
  highlightDay?: string;
}) {
  return (
    <LineChart
      data={data}
      series={series}
      stacked
      asMoney={asMoney}
      pointTip={pointTip}
      highlightDay={highlightDay}
    />
  );
}

export function ChartLines({
  data,
  series,
  asMoney = false,
  pointTip,
  highlightDay,
}: {
  data: Record<string, string | number>[];
  series: ChartSeries[];
  asMoney?: boolean;
  pointTip?: (row: Record<string, string | number>, index: number) => ChartTip;
  highlightDay?: string;
}) {
  return (
    <LineChart
      data={data}
      series={series}
      asMoney={asMoney}
      pointTip={pointTip}
      highlightDay={highlightDay}
    />
  );
}

export function ChartFunnel({
  steps,
}: {
  steps: { id: string; label: string; count: number }[];
}) {
  const filled = useMountFill();
  const reduce = useReducedMotion();
  const max = Math.max(...steps.map((step) => step.count), 0);
  if (max <= 0) return <ChartEmpty />;
  return (
    <ul className="space-y-2">
      {steps.map((step, index) => {
        const width = proportionalWidthPct(step.count, max) * (filled ? 1 : 0);
        const prev = index === 0 ? null : steps[index - 1]!.count;
        const conv =
          prev != null && prev > 0 ? Math.round((step.count / prev) * 100) : null;
        return (
          <li
            key={step.id}
            className="grid grid-cols-[minmax(0,4.25rem)_minmax(0,1fr)_2rem] items-center gap-x-1.5 md:grid-cols-[5.75rem_minmax(0,1fr)_2.25rem_2.5rem] md:gap-x-2"
          >
            <span className="truncate text-xs font-bold text-podium-white">
              {step.label}
            </span>
            <div className="h-8 overflow-hidden rounded-md bg-white/5">
              <div
                className={cn("h-full rounded-md", !reduce && "transition-[width] duration-700 ease-out")}
                style={{
                  width: `${width}%`,
                  backgroundColor: CHART.active,
                }}
                title={`${step.label}: ${formatInt(step.count)}`}
              />
            </div>
            <span className="text-right text-xs font-bold tabular-nums text-podium-white">
              <AnimatedNumber value={step.count} format="int" />
            </span>
            <span
              className="hidden text-right text-[10px] font-semibold tabular-nums text-podium-muted md:block"
              title={
                conv != null && prev != null
                  ? `${formatInt(step.count)} de ${formatInt(prev)} na etapa de cima`
                  : undefined
              }
            >
              {conv != null ? `${conv}%` : ""}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function ChartSplitBar({
  left,
  right,
}: {
  left: { name: string; value: number; color: string };
  right: { name: string; value: number; color: string };
}) {
  const filled = useMountFill();
  const reduce = useReducedMotion();
  const total = left.value + right.value;
  if (total <= 0) {
    return (
      <div>
        <div className="h-10 rounded-lg bg-white/5" />
        <p className="mt-2 text-[11px] leading-4 text-podium-muted">Nada neste recorte.</p>
      </div>
    );
  }
  const leftPct = Math.round((left.value / total) * 100);
  const rightPct = 100 - leftPct;
  const grow = (value: number) => (filled ? value : 0);
  const barTransition = reduce ? undefined : "flex-grow 0.7s ease-out";
  return (
    <div>
      <div className="flex h-10 overflow-hidden rounded-lg">
        {left.value > 0 ? (
          <div
            className="flex min-w-0 items-center justify-center overflow-hidden px-2 text-xs font-extrabold text-podium-navy"
            style={{
              flexGrow: grow(left.value),
              flexShrink: 1,
              flexBasis: 0,
              backgroundColor: left.color,
              transition: barTransition,
            }}
          >
            <AnimatedNumber value={left.value} format="int" />
          </div>
        ) : null}
        {right.value > 0 ? (
          <div
            className="flex min-w-0 items-center justify-center overflow-hidden px-2 text-xs font-extrabold text-white"
            style={{
              flexGrow: grow(right.value),
              flexShrink: 1,
              flexBasis: 0,
              backgroundColor: right.color,
              transition: barTransition,
            }}
          >
            <AnimatedNumber value={right.value} format="int" />
          </div>
        ) : null}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-podium-gray">
        <li className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: left.color }} />
          {left.name} · <AnimatedNumber value={leftPct} format="pct" />
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: right.color }} />
          {right.name} · <AnimatedNumber value={rightPct} format="pct" />
        </li>
      </ul>
    </div>
  );
}

export function ChartHeatstrip({
  data,
  goal,
}: {
  data: { day: string; calls: number }[];
  goal: number;
}) {
  if (data.length === 0) return <ChartEmpty />;
  const hits = data.filter((row) => goal > 0 && row.calls >= goal).length;
  return (
    <MountFade>
      <div className="flex gap-[3px]">
        {data.map((row) => {
          const hit = goal > 0 && row.calls >= goal;
          const some = row.calls > 0;
          return (
            <div
              key={row.day}
              title={`${shortDay(row.day)}: ${formatInt(row.calls)} ${row.calls === 1 ? "ligação" : "ligações"}`}
              className="h-8 min-w-0 flex-1 rounded-[3px]"
              style={{
                backgroundColor: hit
                  ? CHART.active
                  : some
                    ? "rgba(245,179,1,0.32)"
                    : "rgba(255,255,255,0.06)",
              }}
            />
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-podium-muted">
        <span>
          {shortDay(data[0]!.day)} → {shortDay(data[data.length - 1]!.day)}
        </span>
        <span className="font-semibold text-podium-gray">
          <AnimatedNumber value={hits} format="int" />
          /
          <AnimatedNumber value={data.length} format="int" /> dias na meta
        </span>
      </div>
    </MountFade>
  );
}

export const OpsDonut = ChartDonut;
export const OpsHBar = ChartHBar;
export const OpsStackedArea = ChartStackedArea;
export const OpsLines = ChartLines;
export const OpsFunnelBars = ChartFunnel;
