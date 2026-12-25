import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

/** Largura real do contentor, para o texto dos gráficos não ser esticado. */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry!.contentRect.width)));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Marcas redondas para o eixo dos valores, sempre a começar em zero. */
export function niceTicks(max: number, target = 4): number[] {
  if (max <= 0) return [0, 100];
  const raw = max / target;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(100, [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)!);
  const ticks = [0];
  while (ticks.at(-1)! < max) ticks.push(ticks.length * step);
  return ticks;
}

function Tooltip({ x, width, children }: { x: number; width: number; children: ReactNode }) {
  const side = x < 80 ? 'start' : x > width - 80 ? 'end' : 'middle';
  return <div className={`tooltip tooltip-${side}`} style={{ left: x }} aria-hidden>{children}</div>;
}

const HEIGHT = 220;
const TOP = 12;
const BOTTOM = 26;
const plot = HEIGHT - TOP - BOTTOM;

function Frame({ ticks, width, left, format }: { ticks: number[]; width: number; left: number; format: (v: number) => string }) {
  const max = ticks.at(-1)!;
  return (
    <g>
      {ticks.map((v) => {
        const y = TOP + plot * (1 - v / max);
        return (
          <g key={v}>
            <line x1={left} x2={width} y1={y} y2={y} className={v ? 'grid' : 'axis'} />
            <text x={left - 8} y={y + 4} textAnchor="end" className="tick">{format(v)}</text>
          </g>
        );
      })}
    </g>
  );
}

/** Linha horizontal de referência; o nome fica na legenda, para não tapar as barras. */
function Limit({ value, max, left, width }: { value: number; max: number; left: number; width: number }) {
  const y = TOP + plot * (1 - value / max);
  return <line className="limit-line" x1={left} x2={width} y1={y} y2={y} />;
}

const leftSpace = (labels: string[]) => Math.max(...labels.map((l) => l.length)) * 6.6 + 12;
/** Mostra só as etiquetas que cabem, sempre com o mesmo intervalo. */
const labelStep = (count: number, room: number, widest: number) => Math.max(1, Math.ceil((count * (widest * 6.6 + 10)) / room));

export interface BarDatum { key: string; label: string; title: string; value: number }

export function BarChart({ data, format, formatAxis, label, limit }: {
  data: BarDatum[]; format: (v: number) => string; formatAxis: (v: number) => string; label: string; limit?: number;
}) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(limit ?? 0, ...data.map((d) => d.value)));
  const left = leftSpace(ticks.map(formatAxis));
  const slot = (width - left) / data.length;
  const bar = Math.min(24, Math.max(3, slot - (slot < 14 ? 2 : 8)));
  const step = labelStep(data.length, width - left, Math.max(...data.map((d) => d.label.length)));
  const max = ticks.at(-1)!;
  const current = active === null ? undefined : data[active];

  return (
    <div className="chart" ref={ref} onPointerLeave={() => setActive(null)}>
      {width > 0 && (
        <svg width={width} height={HEIGHT} role="group" aria-label={label}>
          <Frame ticks={ticks} width={width} left={left} format={formatAxis} />
          {data.map((d, i) => {
            const x = left + slot * i + (slot - bar) / 2;
            const h = d.value ? Math.max(2, (plot * d.value) / max) : 0;
            const r = Math.min(4, h, bar / 2);
            const y = TOP + plot - h;
            return (
              <g key={d.key}>
                {h > 0 && (
                  <path
                    className={`bar${active === null || active === i ? '' : ' bar-dim'}`}
                    d={`M${x},${TOP + plot}V${y + r}q0,${-r} ${r},${-r}H${x + bar - r}q${r},0 ${r},${r}V${TOP + plot}Z`}
                  />
                )}
                {i % step === 0 && <text x={x + bar / 2} y={HEIGHT - 8} textAnchor="middle" className="tick">{d.label}</text>}
                <rect
                  x={left + slot * i} y={TOP} width={slot} height={plot} className="hit" tabIndex={0} role="img"
                  aria-label={`${d.title}: ${format(d.value)}`}
                  onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
                />
              </g>
            );
          })}
          {limit && <Limit value={limit} max={max} left={left} width={width} />}
        </svg>
      )}
      {current && (
        <Tooltip x={left + slot * (active! + 0.5)} width={width}><strong>{format(current.value)}</strong><span>{current.title}</span></Tooltip>
      )}
    </div>
  );
}

export interface LineSeries { name: string; values: number[]; kind: 'main' | 'context' }

export function LineChart({ series, titleAt, labelAt, format, formatAxis, label, limit }: {
  series: LineSeries[]; titleAt: (i: number) => string; labelAt: (i: number) => string;
  format: (v: number) => string; formatAxis: (v: number) => string; label: string; limit?: number;
}) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const count = Math.max(2, ...series.map((s) => s.values.length));
  const ticks = niceTicks(Math.max(limit ?? 0, ...series.flatMap((s) => s.values)));
  const left = leftSpace(ticks.map(formatAxis));
  const max = ticks.at(-1)!;
  const inner = Math.max(1, width - left - 8);
  const x = (i: number) => left + (inner * i) / (count - 1);
  const y = (v: number) => TOP + plot * (1 - v / max);
  const path = (values: number[]) => values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const marks = Math.min(count, Math.max(2, Math.floor(inner / 70)));
  const labels = [...new Set(Array.from({ length: marks }, (_, i) => Math.round((i * (count - 1)) / (marks - 1))))];
  const move = (e: PointerEvent<SVGRectElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setActive(Math.min(count - 1, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * (count - 1)))));
  };

  return (
    <div className="chart" ref={ref} onPointerLeave={() => setActive(null)}>
      {width > 0 && (
        <svg width={width} height={HEIGHT} role="group" aria-label={label}>
          <Frame ticks={ticks} width={width} left={left} format={formatAxis} />
          {labels.map((i, n) => (
            <text key={i} x={x(i)} y={HEIGHT - 8} textAnchor={n === 0 ? 'start' : n === labels.length - 1 ? 'end' : 'middle'} className="tick">{labelAt(i)}</text>
          ))}
          {active !== null && <line x1={x(active)} x2={x(active)} y1={TOP} y2={TOP + plot} className="axis" />}
          {[...series].reverse().map((s) => {
            const last = s.values.length - 1;
            return (
              <g key={s.name} className={`line-${s.kind}`}>
                {s.kind === 'main' && last > 0 && <path className="area" d={`${path(s.values)}L${x(last)},${y(0)}L${x(0)},${y(0)}Z`} />}
                <path className="line" d={path(s.values)} />
                {s.kind === 'main' && last >= 0 && <circle className="point" cx={x(last)} cy={y(s.values[last]!)} r={5} />}
                {active !== null && s.values[active] !== undefined && <circle className="point" cx={x(active)} cy={y(s.values[active]!)} r={5} />}
              </g>
            );
          })}
          {limit && <Limit value={limit} max={max} left={left} width={width} />}
          <rect
            x={left} y={TOP} width={inner} height={plot} className="hit" tabIndex={0} role="slider" aria-label={label}
            aria-valuemin={1} aria-valuemax={count} aria-valuenow={(active ?? 0) + 1}
            aria-valuetext={`${titleAt(active ?? 0)}: ${series.map((s) => `${s.name} ${s.values[active ?? 0] === undefined ? '' : format(s.values[active ?? 0]!)}`).join(', ')}`}
            onPointerMove={move} onPointerDown={move} onFocus={() => setActive((a) => a ?? 0)} onBlur={() => setActive(null)}
            onKeyDown={(e) => {
              const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              setActive((a) => Math.min(count - 1, Math.max(0, (a ?? 0) + d)));
            }}
          />
        </svg>
      )}
      {active !== null && (
        <Tooltip x={x(active)} width={width}>
          {series.map((s) => s.values[active] !== undefined && (
            <span key={s.name} className="tooltip-row"><i className={`key key-${s.kind}`} /><strong>{format(s.values[active]!)}</strong> {s.name}</span>
          ))}
          <span>{titleAt(active)}</span>
        </Tooltip>
      )}
    </div>
  );
}

export interface Slice { id: string; label: string; value: number; color: string }

/** Donut; o centro mostra o total ou a fatia apontada. */
export function Donut({ slices, format, percent, centerLabel, label }: {
  slices: Slice[]; format: (v: number) => string; percent: (r: number) => string; centerLabel: string; label: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const total = slices.reduce((a, s) => a + s.value, 0);
  const R = 80;
  const W = 22;
  const full = 2 * Math.PI * R;
  const gap = slices.length > 1 ? 2.5 : 0;
  let offset = 0;
  const current = slices.find((s) => s.id === active);
  const amount = format(current?.value ?? total);
  return (
    <div className="donut">
      <svg viewBox="0 0 200 200" role="group" aria-label={label} onPointerLeave={() => setActive(null)}>
        <g transform="rotate(-90 100 100)">
          {slices.map((s) => {
            const size = total ? (s.value / total) * full : 0;
            const dash = Math.max(1, size - gap);
            const start = offset;
            offset += size;
            return (
              <circle
                key={s.id} cx={100} cy={100} r={R} fill="none" stroke={s.color} strokeWidth={active === s.id ? W + 5 : W}
                strokeDasharray={`${dash} ${full - dash}`} strokeDashoffset={-start - gap / 2} className="slice"
                tabIndex={0} role="img" aria-label={`${s.label}: ${format(s.value)}, ${percent(s.value / total)}`}
                onPointerEnter={() => setActive(s.id)} onPointerDown={() => setActive(s.id)} onFocus={() => setActive(s.id)} onBlur={() => setActive(null)}
              />
            );
          })}
        </g>
      </svg>
      <div className="donut-center" aria-hidden>
        <strong style={{ fontSize: amount.length > 10 ? '1.05rem' : undefined }}>{amount}</strong>
        <span>{current ? `${current.label} · ${percent(current.value / total)}` : centerLabel}</span>
      </div>
    </div>
  );
}
