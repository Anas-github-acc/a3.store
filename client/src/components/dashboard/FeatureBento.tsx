"use client";

// Feature Bento by Dot: https://bydot.co/component/feature-bento
// Adapted for a3.store cluster telemetry while preserving the full visual system and API.

import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
} from "react";
import { motion } from "framer-motion";

const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (onChange: () => void) => {
  const mq = window.matchMedia(motionQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false
  );

/** The small live picture at the top of a tile */
export type FeatureBentoVisual =
  | "chart"
  | "security"
  | "cursors"
  | "orbit"
  | "network"
  | "flow";

export interface FeatureBentoFeature {
  title: string;
  description: string;
  visual: FeatureBentoVisual;
  /** Optional live telemetry overrides for dashboard integration */
  metricLabel?: string;
  metricValue?: string;
  metricBadge?: string;
  chartSeries?: number[];
  securityTitle?: string;
  securityActive?: boolean;
  checks?: string[];
  cursorNames?: [string, string];
  nodeCodes?: [string, string, string, string, string, string];
  chipLabel?: string;
  flowSteps?: [string, string, string, string];
  logText?: string;
}

export interface FeatureBentoProps {
  /** Small label above the headline */
  eyebrow?: string;
  headline?: string;
  description?: string;
  /** One to six tiles; the grid balances itself so every row is full */
  features?: FeatureBentoFeature[];
  accentColor?: string;
  backgroundColor?: string;
  /** The tiles' fill */
  surfaceColor?: string;
  textColor?: string;
  /** A soft light that follows the mouse across the tiles */
  spotlight?: boolean;
  /** Any Google Fonts family for the headline, tile titles and the chart figure */
  googleFont?: string;
  headlineWeight?: number;
  /** Headline size in px on a wide screen; it scales down on narrower ones */
  headlineSize?: number;
  /** Headline line height in em */
  headlineLineHeight?: number;
  /** Headline letter spacing in em */
  headlineLetterSpacing?: number;
  /** CSS font stack for body text (and headings when googleFont is empty) */
  fontFamily?: string;
  /** Compact spacing mode for embedded app screens like /dashboard */
  compact?: boolean;
  /** Optional action slot rendered alongside the header in compact mode */
  headerActions?: ReactElement;
  className?: string;
  style?: CSSProperties;
}

export const FEATURE_BENTO_FEATURES: FeatureBentoFeature[] = [
  {
    title: "Know your numbers, live",
    description:
      "Revenue, signups and churn update the second they change. No exports, no refresh button.",
    visual: "chart",
  },
  {
    title: "Locked down from day one",
    description:
      "SSO, two-factor and audit logs are on before your first login. Nothing to set up.",
    visual: "security",
  },
  {
    title: "Work on it together",
    description:
      "See who's in the doc, follow their cursor and comment right where the work is.",
    visual: "cursors",
  },
  {
    title: "Plays well with your stack",
    description:
      "Connect the tools you already pay for in two clicks, and keep data flowing both ways.",
    visual: "orbit",
  },
  {
    title: "Fast from anywhere",
    description:
      "Every page is served from the region closest to your visitor, from San Francisco to Sydney.",
    visual: "network",
  },
  {
    title: "Put the busywork on autopilot",
    description:
      "Chain triggers, filters and AI steps into workflows that quietly run in the background.",
    visual: "flow",
  },
];

const SANS = 'var(--font-inter, "Inter"), system-ui, sans-serif';

const googleFontUrl = (family: string, weights?: number[]) =>
  `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(
    /%20/g,
    "+"
  )}${weights ? `:wght@${weights.join(";")}` : ""}&display=swap`;

function loadGoogleFont(family: string, weights: number[]) {
  const id = `dot-google-font-${family
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}-${weights.join("-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = googleFontUrl(family, weights);
  link.onerror = () => {
    link.onerror = null;
    link.href = googleFontUrl(family);
  };
  document.head.appendChild(link);
}

const OUT = [0.22, 1, 0.36, 1] as const;
/** Column spans on the four-column grid for each number of tiles, so every row is full */
const SPANS: Record<number, number[]> = {
  1: [4],
  2: [2, 2],
  3: [2, 1, 1],
  4: [2, 2, 2, 2],
  5: [2, 1, 1, 2, 2],
  6: [2, 1, 1, 1, 1, 2],
};

// ─── Chart ──────────────────────────────────────────────────────────────────────

const DEFAULT_CHART_Y = [92, 86, 89, 72, 77, 60, 66, 47, 53, 36, 41, 22];
const CHART_W = 400;
const CHART_H = 120;

function smoothPath(ys: number[]) {
  const pts = ys.map((y, i) => [(i / Math.max(1, ys.length - 1)) * CHART_W, y] as const);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1]}`;
  }
  return d;
}

type Glyph =
  | "square"
  | "triangle"
  | "circle"
  | "bolt"
  | "hex"
  | "plus"
  | "filter"
  | "spark"
  | "send"
  | "shield";

const GLYPHS: Record<Glyph, string> = {
  square: "M5 5h10v10H5z",
  triangle: "M10 4l7 12H3z",
  circle: "M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12z",
  bolt: "M11 2L4 11h5l-1 7l7-9h-5z",
  hex: "M10 3l6 3.5v7L10 17l-6-3.5v-7z",
  plus: "M8.5 4h3v4.5H16v3h-4.5V16h-3v-4.5H4v-3h4.5z",
  filter: "M3 4h14l-5.5 6.5V16l-3-1.5v-4z",
  spark: "M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8z",
  send: "M3 10l14-6l-4 13l-3-5.5z",
  shield: "M10 2l6.5 2.5v5c0 4-2.8 7-6.5 8.5C6.3 16.5 3.5 13.5 3.5 9.5v-5z",
};

function Icon({ glyph, size = 14 }: { glyph: Glyph; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d={GLYPHS[glyph]} />
    </svg>
  );
}

// ─── Visuals ────────────────────────────────────────────────────────────────────

function ChartVisual({ u, feature }: { u: string; feature: FeatureBentoFeature }) {
  const ys = feature.chartSeries && feature.chartSeries.length >= 2 ? feature.chartSeries : DEFAULT_CHART_Y;
  const line = smoothPath(ys);
  const area = `${line}L${CHART_W} ${CHART_H}L0 ${CHART_H}Z`;
  const lastY = ys[ys.length - 1];

  return (
    <div className={`${u}-chart`}>
      <div className={`${u}-chart-head`}>
        <span className={`${u}-label`}>{feature.metricLabel ?? "Revenue"}</span>
        <span className={`${u}-chart-row`}>
          <span className={`${u}-big`}>{feature.metricValue ?? "$48,210"}</span>
          <span className={`${u}-badge`}>{feature.metricBadge ?? "+38.4%"}</span>
        </span>
      </div>
      <div className={`${u}-plot`}>
        <div className={`${u}-reveal`} style={{ position: "absolute", inset: 0 }}>
          <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id={`${u}-fill`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--accent)" stopOpacity="0.32" />
                <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[30, 60, 90].map((y) => (
              <line
                key={y}
                x1="0"
                x2={CHART_W}
                y1={y}
                y2={y}
                className={`${u}-gl`}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path d={area} fill={`url(#${u}-fill)`} />
            <path d={line} className={`${u}-line`} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <span className={`${u}-end`} style={{ top: `${(lastY / CHART_H) * 100}%` }} />
      </div>
    </div>
  );
}

const DEFAULT_CHECKS = ["SSO enforced", "Audit log on", "Sessions encrypted"];
function SecurityVisual({ u, feature }: { u: string; feature: FeatureBentoFeature }) {
  const checks = feature.checks ?? DEFAULT_CHECKS;
  const active = feature.securityActive !== false;
  return (
    <div className={`${u}-sec`}>
      <div className={`${u}-sec-row`}>
        <span className={`${u}-sec-icon`}>
          <Icon glyph="shield" size={15} />
        </span>
        <span className={`${u}-sec-name`}>{feature.securityTitle ?? "Two-factor auth"}</span>
        <span className={`${u}-switch`} style={active ? undefined : { background: "var(--line2)", animation: "none" }}>
          <span
            className={`${u}-knob`}
            style={active ? undefined : { transform: "translateX(0)", animation: "none" }}
          />
        </span>
      </div>
      <ul className={`${u}-checks`}>
        {checks.map((label, i) => (
          <li key={label} style={{ "--i": i } as CSSProperties}>
            <span className={`${u}-tick`}>
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden
              >
                <path d="M2 5.2l2 2L8 3" />
              </svg>
            </span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Cursor({ u, name, variant }: { u: string; name: string; variant: "a" | "b" }) {
  return (
    <span className={`${u}-cur ${u}-cur-${variant}`}>
      <span className={`${u}-cur-in`}>
        <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden>
          <path
            d="M1 1l11 6.5l-5 1.2l-2.4 4.8z"
            fill="currentColor"
            stroke="var(--bg)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
        <span className={`${u}-cur-tag`}>{name}</span>
      </span>
    </span>
  );
}

function CursorsVisual({ u, feature }: { u: string; feature: FeatureBentoFeature }) {
  const [nameA, nameB] = feature.cursorNames ?? ["Mia", "Leo"];
  return (
    <div className={`${u}-doc`}>
      <div className={`${u}-doc-bar`}>
        <span />
        <span />
        <span />
      </div>
      <div className={`${u}-doc-body`}>
        <span className={`${u}-sk`} style={{ width: "46%", height: 9 }} />
        <span className={`${u}-sk ${u}-sel`} style={{ width: "88%" }} />
        <span className={`${u}-sk`} style={{ width: "72%" }} />
        <span className={`${u}-sk`} style={{ width: "80%" }} />
        <span className={`${u}-sk`} style={{ width: "54%" }} />
      </div>
      <Cursor u={u} name={nameA} variant="a" />
      <Cursor u={u} name={nameB} variant="b" />
    </div>
  );
}

const OUTER: Glyph[] = ["square", "bolt", "hex", "triangle"];
const INNER: Glyph[] = ["circle", "plus"];
function OrbitVisual({ u }: { u: string; feature: FeatureBentoFeature }) {
  return (
    <div className={`${u}-orbit`}>
      <div className={`${u}-ring ${u}-ring-out`}>
        {OUTER.map((g, i) => (
          <span
            key={g}
            className={`${u}-app`}
            style={{ "--a": `${i * 90}deg` } as CSSProperties}
          >
            <span className={`${u}-app-in`}>
              <Icon glyph={g} />
            </span>
          </span>
        ))}
      </div>
      <div className={`${u}-ring ${u}-ring-in`}>
        {INNER.map((g, i) => (
          <span
            key={g}
            className={`${u}-app`}
            style={{ "--a": `${45 + i * 180}deg` } as CSSProperties}
          >
            <span className={`${u}-app-in`}>
              <Icon glyph={g} />
            </span>
          </span>
        ))}
      </div>
      <span className={`${u}-core`} />
    </div>
  );
}

const NODE_COORDS = [
  [30, 98, 0, 19, "middle"],
  [86, 62, 0, -12, "middle"],
  [144, 38, 0, -12, "middle"],
  [172, 92, 11, 4, "start"],
  [222, 126, -11, 4, "end"],
  [252, 166, -11, 4, "end"],
] as const;

const DEFAULT_NODE_CODES: [string, string, string, string, string, string] = [
  "SFO",
  "IAD",
  "LHR",
  "FRA",
  "SIN",
  "SYD",
];

const ARCS = [
  [0, 1, -22],
  [1, 2, -20],
  [2, 3, -14],
  [1, 3, 16],
  [3, 4, -18],
  [4, 5, -12],
] as const;

const arcPath = (a: number, b: number, bend: number) => {
  const [x1, y1] = NODE_COORDS[a];
  const [x2, y2] = NODE_COORDS[b];
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + bend;
  return `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`;
};

function NetworkVisual({ u, feature }: { u: string; feature: FeatureBentoFeature }) {
  const codes = feature.nodeCodes ?? DEFAULT_NODE_CODES;
  return (
    <div className={`${u}-net`}>
      <svg viewBox="0 0 282 192" preserveAspectRatio="xMidYMid meet" aria-hidden>
        {ARCS.map(([a, b, bend], i) => (
          <g key={i}>
            <path d={arcPath(a, b, bend)} className={`${u}-arc`} />
            <path
              d={arcPath(a, b, bend)}
              pathLength={100}
              className={`${u}-flow`}
              style={{ "--i": i } as CSSProperties}
            />
          </g>
        ))}
        {NODE_COORDS.map(([x, y, dx, dy, anchor], i) => {
          const code = codes[i];
          return (
            <g key={`${code}-${i}`}>
              <circle
                cx={x}
                cy={y}
                r="5"
                className={`${u}-ping`}
                style={{ "--i": i % 3 } as CSSProperties}
              />
              <circle cx={x} cy={y} r="4.5" className={`${u}-node`} />
              <text x={x + dx} y={y + dy} textAnchor={anchor} className={`${u}-code`}>
                {code}
              </text>
            </g>
          );
        })}
      </svg>
      <span className={`${u}-chip`}>
        <span className={`${u}-chip-dot`} />
        {feature.chipLabel ?? "12 ms"}
      </span>
    </div>
  );
}

const DEFAULT_STEP_GLYPHS: Glyph[] = ["bolt", "filter", "spark", "send"];
const DEFAULT_STEP_LABELS: [string, string, string, string] = [
  "Trigger",
  "Filter",
  "AI step",
  "Send",
];

function FlowVisual({ u, feature }: { u: string; feature: FeatureBentoFeature }) {
  const labels = feature.flowSteps ?? DEFAULT_STEP_LABELS;
  return (
    <div className={`${u}-flow`}>
      <div className={`${u}-flowbox`}>
        {labels.map((label, i) => (
          <div key={label} className={`${u}-flow-part`}>
            <span className={`${u}-step`} style={{ "--i": i } as CSSProperties}>
              <span className={`${u}-step-icon`}>
                <Icon glyph={DEFAULT_STEP_GLYPHS[i]} size={13} />
              </span>
              {label}
            </span>
            {i < labels.length - 1 && (
              <span className={`${u}-wire`}>
                <span className={`${u}-wire-run`} style={{ "--i": i } as CSSProperties}>
                  <span className={`${u}-pulse`} />
                </span>
              </span>
            )}
          </div>
        ))}
      </div>
      <div className={`${u}-log`}>
        <span className={`${u}-log-tick`}>
          <svg
            width="9"
            height="9"
            viewBox="0 0 10 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden
          >
            <path d="M2 5.2l2 2L8 3" />
          </svg>
        </span>
        <span className={`${u}-log-text`}>{feature.logText ?? "Run #1,284 · 1.2 s"}</span>
        <span className={`${u}-log-bar`}>
          <span />
        </span>
      </div>
    </div>
  );
}

const VISUALS: Record<
  FeatureBentoVisual,
  (p: { u: string; feature: FeatureBentoFeature }) => ReactElement
> = {
  chart: ChartVisual,
  security: SecurityVisual,
  cursors: CursorsVisual,
  orbit: OrbitVisual,
  network: NetworkVisual,
  flow: FlowVisual,
};

// ─── Component ──────────────────────────────────────────────────────────────────

export function FeatureBento({
  eyebrow = "Why teams switch",
  headline = "Less busywork. More shipping.",
  description = "Live numbers, guardrails you never have to think about and workflows that run themselves, so your team can get on with the real work.",
  features = FEATURE_BENTO_FEATURES,
  accentColor = "#FF6A3D",
  backgroundColor = "#09090B",
  surfaceColor = "#111114",
  textColor = "#FAFAFA",
  spotlight = true,
  googleFont = "Bricolage Grotesque",
  headlineWeight = 600,
  headlineSize = 60,
  headlineLineHeight = 1,
  headlineLetterSpacing = -0.04,
  fontFamily = SANS,
  compact = false,
  headerActions,
  className,
  style,
}: FeatureBentoProps) {
  const u = `fb${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const reduced = usePrefersReducedMotion();
  const googleFamily = googleFont?.trim();

  useEffect(() => {
    if (googleFamily) {
      loadGoogleFont(
        googleFamily,
        [...new Set([headlineWeight, 600])].sort((a, b) => a - b)
      );
    }
  }, [googleFamily, headlineWeight]);

  const display = googleFamily
    ? `"${googleFamily.replace(/"/g, "")}", ${fontFamily}`
    : fontFamily;

  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        (entry.target as HTMLElement).dataset.running = String(entry.isIntersecting);
      }
    });
    for (const tile of grid.children) io.observe(tile);
    return () => io.disconnect();
  }, [features]);

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!spotlight || e.pointerType !== "mouse" || !gridRef.current) return;
    for (const tile of gridRef.current.children) {
      const r = (tile as HTMLElement).getBoundingClientRect();
      (tile as HTMLElement).style.setProperty("--mx", `${e.clientX - r.left}px`);
      (tile as HTMLElement).style.setProperty("--my", `${e.clientY - r.top}px`);
    }
  };

  const tiles = features.slice(0, 6);
  const padCss = compact
    ? "padding:0"
    : "padding:clamp(56px, 9cqw, 120px) clamp(16px, 4cqw, 48px)";

  const headCss = compact
    ? `display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin:0 0 24px;text-align:left`
    : `display:flex;flex-direction:column;align-items:center;text-align:center;gap:18px;margin:0 auto clamp(36px, 5cqw, 64px);max-width:720px`;

  const css = `
.${u}{--accent:${accentColor};--bg:${backgroundColor};--surface:${surfaceColor};--text:${textColor};--muted:color-mix(in srgb, var(--text) 58%, transparent);--line:color-mix(in srgb, var(--text) 10%, transparent);--line2:color-mix(in srgb, var(--text) 16%, transparent);--display:${display};position:relative;width:100%;box-sizing:border-box;container-type:inline-size;background:var(--bg);color:var(--text);font-family:${fontFamily};${padCss}}
.${u} *,.${u} *::before,.${u} *::after{box-sizing:border-box}
.${u}-in{${compact ? "width:100%" : "max-width:1180px;margin:0 auto"}}
.${u}-head{${headCss}}
.${u}-head-copy{display:flex;flex-direction:column;${compact ? "align-items:flex-start;gap:10px" : "align-items:center;gap:18px"}}
.${u}-eyebrow{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border:1px solid var(--line2);border-radius:999px;font-size:13px;font-weight:500;color:var(--muted)}
.${u}-eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--accent);box-shadow:0 0 10px var(--accent)}
.${u}-h2{margin:0;font-family:var(--display);font-size:clamp(min(30px, ${headlineSize}px), ${((headlineSize / 1240) * 100).toFixed(2)}cqw, ${headlineSize}px);font-weight:${headlineWeight};line-height:${headlineLineHeight};letter-spacing:${headlineLetterSpacing}em;text-wrap:balance}
.${u}-sub{margin:0;max-width:600px;font-size:${compact ? "14px" : "clamp(15px, 1.5cqw, 18px)"};line-height:1.55;color:var(--muted);text-wrap:pretty}
.${u}-grid{display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:14px}
.${u}-tile{position:relative;display:flex;flex-direction:column;min-height:330px;border:1px solid transparent;border-radius:20px;overflow:hidden;container-type:inline-size;background:linear-gradient(var(--surface), var(--surface)) padding-box, linear-gradient(var(--line2), var(--line2)) border-box}
.${u}-s2{grid-column:span 2}
.${u}-s4{grid-column:span 4}
.${u}-spot .${u}-tile{background:linear-gradient(var(--surface), var(--surface)) padding-box, radial-gradient(260px circle at var(--mx, -400px) var(--my, -400px), color-mix(in srgb, var(--accent) 75%, transparent), var(--line2) 70%) border-box}
.${u}-spot .${u}-tile::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(380px circle at var(--mx, -400px) var(--my, -400px), color-mix(in srgb, var(--accent) 12%, transparent), transparent 65%)}
.${u}-vis{position:relative;flex:1;min-height:190px;display:flex;align-items:center;justify-content:center;padding:22px 22px 0;overflow:hidden}
.${u}-copy{position:relative;padding:18px 22px 22px}
.${u}-h3{margin:0 0 6px;font-family:var(--display);font-size:18px;font-weight:600;letter-spacing:-.02em}
.${u}-p{margin:0;font-size:14px;line-height:1.5;color:var(--muted);max-width:44ch}
.${u}-label{font-size:12px;color:var(--muted)}

/* Chart */
.${u}-chart{width:100%;height:100%;display:flex;flex-direction:column;gap:12px;min-height:168px}
.${u}-chart-head{display:flex;flex-direction:column;gap:4px}
.${u}-chart-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.${u}-big{font-family:var(--display);font-size:28px;font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.${u}-badge{padding:3px 8px;border-radius:999px;font-size:12px;font-weight:600;color:var(--accent);background:color-mix(in srgb, var(--accent) 14%, transparent);font-variant-numeric:tabular-nums}
.${u}-plot{position:relative;flex:1;min-height:96px;margin-right:6px}
.${u}-plot svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.${u}-gl{stroke:var(--line);stroke-width:1;stroke-dasharray:3 5}
.${u}-line{fill:none;stroke:var(--accent);stroke-width:2.2;stroke-linecap:round}
.${u}-reveal{clip-path:inset(-10px 0 -10px 0)}
.${u}-end{position:absolute;right:0;width:10px;height:10px;margin:-5px -5px 0 0;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px var(--surface);animation:${u}-pop .4s ease both}
.${u}-end::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:2px solid var(--accent);opacity:0;animation:${u}-ping 2.2s ease-out 2.2s infinite}

/* Security */
.${u}-sec{width:100%;max-width:300px;display:flex;flex-direction:column;gap:10px}
.${u}-sec-row{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid var(--line2);border-radius:14px;background:color-mix(in srgb, var(--text) 3%, transparent)}
.${u}-sec-icon{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;color:var(--accent);background:color-mix(in srgb, var(--accent) 14%, transparent)}
.${u}-sec-name{flex:1;min-width:0;font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${u}-switch{position:relative;width:36px;height:20px;border-radius:999px;background:var(--accent);animation:${u}-sw 6s ease infinite}
.${u}-knob{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transform:translateX(16px);box-shadow:0 1px 3px rgba(0,0,0,.35);animation:${u}-knob 6s cubic-bezier(.22,1,.36,1) infinite}
.${u}-checks{list-style:none;margin:0;padding:0 4px;display:flex;flex-direction:column;gap:9px}
.${u}-checks li{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--muted)}
.${u}-tick{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;color:var(--bg);background:var(--accent);animation:${u}-tick 6s ease infinite;animation-delay:calc(var(--i) * .35s);flex-shrink:0}

/* Cursors */
.${u}-doc{position:relative;width:100%;max-width:300px;height:150px;border:1px solid var(--line2);border-radius:14px;background:color-mix(in srgb, var(--text) 3%, transparent)}
.${u}-doc-bar{display:flex;gap:5px;padding:10px 12px;border-bottom:1px solid var(--line)}
.${u}-doc-bar span{width:7px;height:7px;border-radius:50%;background:var(--line2)}
.${u}-doc-body{display:flex;flex-direction:column;gap:9px;padding:14px 14px}
.${u}-sk{display:block;height:7px;border-radius:4px;background:var(--line2)}
.${u}-sel{position:relative;background:color-mix(in srgb, var(--accent) 45%, transparent);box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent);animation:${u}-sel 7s ease infinite}
.${u}-cur{position:absolute;inset:0;pointer-events:none}
.${u}-cur-in{position:absolute;left:0;top:0;display:flex;align-items:flex-start}
.${u}-cur-tag{margin:12px 0 0 -2px;padding:2px 7px;border-radius:6px;font-size:11px;font-weight:600;white-space:nowrap}
.${u}-cur-a{color:var(--accent);transform:translate(62%, 36%);animation:${u}-ca 7s cubic-bezier(.45,0,.25,1) infinite}
.${u}-cur-a .${u}-cur-tag{background:var(--accent);color:var(--bg)}
.${u}-cur-a .${u}-cur-in{animation:${u}-click 7s ease infinite}
.${u}-cur-b{color:var(--text);transform:translate(26%, 64%);animation:${u}-cb 7s cubic-bezier(.45,0,.25,1) infinite}
.${u}-cur-b .${u}-cur-tag{background:var(--text);color:var(--bg)}

/* Orbit */
.${u}-orbit{position:relative;width:min(100%, 170px);aspect-ratio:1;margin:17px 0}
.${u}-ring{position:absolute;border-radius:50%;border:1px dashed var(--line2)}
.${u}-ring-out{inset:0;animation:${u}-spin 28s linear infinite}
.${u}-ring-in{inset:24%;animation:${u}-spin 20s linear infinite reverse}
.${u}-app{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;transform:rotate(var(--a)) translateY(calc(var(--r) * -1)) rotate(calc(var(--a) * -1))}
.${u}-ring-out .${u}-app{--r:85px}
.${u}-ring-in .${u}-app{--r:44px}
.${u}-app-in{display:grid;place-items:center;width:100%;height:100%;border-radius:10px;border:1px solid var(--line2);background:var(--surface);color:var(--text);box-shadow:0 6px 18px rgba(0,0,0,.25)}
.${u}-ring-out .${u}-app-in{animation:${u}-spin 28s linear infinite reverse}
.${u}-ring-in .${u}-app-in{animation:${u}-spin 20s linear infinite}
.${u}-core{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--accent);box-shadow:0 0 24px color-mix(in srgb, var(--accent) 70%, transparent)}
.${u}-core::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid var(--accent);opacity:0;animation:${u}-ping 2.4s ease-out infinite}

/* Network */
.${u}-net{position:relative;width:100%;height:100%;min-height:168px}
.${u}-net::before{content:"";position:absolute;inset:-22px -22px 0;background:radial-gradient(circle, var(--line2) 1px, transparent 1.4px) 0 0/12px 12px;-webkit-mask:radial-gradient(ellipse at center, #000 40%, transparent 78%);mask:radial-gradient(ellipse at center, #000 40%, transparent 78%)}
.${u}-code{font-size:10.5px;font-weight:600;letter-spacing:.06em;fill:var(--muted)}
.${u}-net svg{position:absolute;inset:0;width:100%;height:100%}
.${u}-arc{fill:none;stroke:var(--line2);stroke-width:1.2}
.${u}-flow{fill:none;stroke:var(--accent);stroke-width:2;stroke-linecap:round;stroke-dasharray:14 86;stroke-dashoffset:-40;animation:${u}-dash 2.6s linear infinite;animation-delay:calc(var(--i) * -.45s)}
.${u}-node{fill:var(--accent);stroke:var(--surface);stroke-width:2.5}
.${u}-ping{fill:none;stroke:var(--accent);stroke-width:1.5;opacity:0;transform-box:fill-box;transform-origin:center;animation:${u}-ring 2.6s ease-out infinite;animation-delay:calc(var(--i) * .65s)}
.${u}-chip{position:absolute;top:0;right:0;display:inline-flex;align-items:center;gap:7px;padding:5px 10px;border:1px solid var(--line2);border-radius:999px;background:var(--surface);font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
.${u}-chip-dot{width:6px;height:6px;border-radius:50%;background:var(--accent);animation:${u}-blink 1.6s ease infinite}

/* Flow */
.${u}-flow{display:flex;flex-direction:column;align-items:center;gap:22px;width:100%}
.${u}-flowbox{display:flex;align-items:center;width:100%;max-width:560px}
.${u}-log{display:flex;align-items:center;gap:9px;padding:7px 12px 7px 8px;border:1px solid var(--line);border-radius:999px;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
.${u}-log-tick{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;color:var(--bg);background:var(--accent);flex-shrink:0}
.${u}-log-bar{position:relative;width:56px;height:4px;border-radius:2px;background:var(--line2);overflow:hidden;flex-shrink:0}
.${u}-log-bar span{position:absolute;inset:0;border-radius:2px;background:var(--accent);transform-origin:left;animation:${u}-bar 3.6s linear infinite}
.${u}-flow-part{display:flex;align-items:center;flex:1}
.${u}-flow-part:last-child{flex:none}
.${u}-step{display:inline-flex;align-items:center;gap:7px;padding:8px 10px 8px 8px;border:1px solid var(--line2);border-radius:12px;background:var(--surface);font-size:12px;font-weight:500;white-space:nowrap;animation:${u}-lit 3.6s ease infinite;animation-delay:calc(var(--i) * .7s)}
.${u}-step-icon{display:grid;place-items:center;width:22px;height:22px;border-radius:7px;color:var(--accent);background:color-mix(in srgb, var(--accent) 14%, transparent)}
.${u}-wire{position:relative;flex:1;min-width:8px;height:1px;margin:0 4px;background:var(--line2)}
.${u}-wire-run{position:absolute;inset:0;transform:translateX(0);animation:${u}-run 3.6s linear infinite;animation-delay:calc(var(--i) * .7s)}
.${u}-pulse{position:absolute;left:0;top:-3px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:var(--accent);box-shadow:0 0 10px var(--accent);opacity:0}
@container (max-width:460px){
  .${u}-flowbox{flex-direction:column;align-items:stretch;max-width:220px}
  .${u}-flow-part{flex-direction:column;align-items:stretch}
  .${u}-step{justify-content:flex-start}
  .${u}-wire{width:1px;height:14px;min-width:0;margin:3px auto}
  .${u}-wire-run{animation-name:${u}-runv}
  .${u}-pulse{left:-3px;top:0;margin:-3.5px 0 0}
}

@keyframes ${u}-wipe{from{clip-path:inset(-10px 100% -10px 0)}to{clip-path:inset(-10px 0 -10px 0)}}
@keyframes ${u}-pop{from{transform:scale(0)}to{transform:scale(1)}}
@keyframes ${u}-ping{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.6);opacity:0}}
@keyframes ${u}-ring{0%{transform:scale(1);opacity:.8}100%{transform:scale(3.2);opacity:0}}
@keyframes ${u}-spin{to{rotate:360deg}}
@keyframes ${u}-dash{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes ${u}-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes ${u}-sw{0%,8%{background:var(--line2)}14%,84%{background:var(--accent)}92%,100%{background:var(--line2)}}
@keyframes ${u}-knob{0%,8%{transform:translateX(0)}14%,84%{transform:translateX(16px)}92%,100%{transform:translateX(0)}}
@keyframes ${u}-tick{0%,16%{transform:scale(.55);background:var(--line2);color:transparent}22%,84%{transform:scale(1);background:var(--accent);color:var(--bg)}92%,100%{transform:scale(.55);background:var(--line2);color:transparent}}
@keyframes ${u}-ca{0%{transform:translate(58%, 80%)}26%,40%{transform:translate(62%, 36%)}66%{transform:translate(78%, 60%)}100%{transform:translate(58%, 80%)}}
@keyframes ${u}-click{0%,28%,36%,100%{scale:1}31%{scale:.82}}
@keyframes ${u}-sel{0%,30%{background:var(--line2);box-shadow:0 0 0 3px transparent}34%,70%{background:color-mix(in srgb, var(--accent) 45%, transparent);box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent)}78%,100%{background:var(--line2);box-shadow:0 0 0 3px transparent}}
@keyframes ${u}-cb{0%{transform:translate(12%, 26%)}38%{transform:translate(26%, 64%)}70%{transform:translate(10%, 82%)}100%{transform:translate(12%, 26%)}}
@keyframes ${u}-lit{0%{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent)}30%,100%{border-color:var(--line2);box-shadow:0 0 0 3px transparent}}
@keyframes ${u}-run{0%,3%{transform:translateX(0)}20%,100%{transform:translateX(100%)}}
@keyframes ${u}-runv{0%,3%{transform:translateY(0)}20%,100%{transform:translateY(100%)}}
.${u}-pulse{animation:${u}-show 3.6s linear infinite;animation-delay:inherit}
@keyframes ${u}-bar{0%{transform:scaleX(0)}80%,100%{transform:scaleX(1)}}
@keyframes ${u}-show{0%,2%{opacity:0}4%,18%{opacity:1}21%,100%{opacity:0}}

.${u}-tile[data-running="false"] *,.${u}-tile[data-running="false"] *::before,.${u}-tile[data-running="false"] *::after{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){.${u} *,.${u} *::before,.${u} *::after{animation:none!important}}
.${u}[data-reduced="true"] *,.${u}[data-reduced="true"] *::before,.${u}[data-reduced="true"] *::after{animation:none!important}

@container (max-width:900px){.${u}-grid{grid-template-columns:repeat(2, minmax(0, 1fr))}.${u}-s4{grid-column:span 2}}
@container (max-width:600px){.${u}-grid{grid-template-columns:minmax(0, 1fr)}.${u}-s2,.${u}-s4{grid-column:auto}.${u}-tile{min-height:0}.${u}-vis{min-height:200px}}
`;

  const headingId = `${u}-title`;
  return (
    <section
      className={[u, spotlight ? `${u}-spot` : "", className].filter(Boolean).join(" ")}
      style={style}
      aria-labelledby={headingId}
      data-reduced={reduced}
    >
      <style>{css}</style>
      <div className={`${u}-in`}>
        <div className={`${u}-head`}>
          <div className={`${u}-head-copy`}>
            {eyebrow && <span className={`${u}-eyebrow`}>{eyebrow}</span>}
            <h2 id={headingId} className={`${u}-h2`}>
              {headline}
            </h2>
            {description && <p className={`${u}-sub`}>{description}</p>}
          </div>
          {headerActions && <div className="shrink-0">{headerActions}</div>}
        </div>
        <div ref={gridRef} className={`${u}-grid`} onPointerMove={onPointerMove}>
          {tiles.map((f, i) => {
            const Visual = VISUALS[f.visual] ?? ChartVisual;
            return (
              <motion.article
                key={i}
                className={`${u}-tile${
                  (SPANS[tiles.length]?.[i] ?? 1) > 1
                    ? ` ${u}-s${SPANS[tiles.length][i]}`
                    : ""
                }`}
                data-running="true"
                {...(reduced
                  ? {
                      initial: false,
                      animate: { opacity: 1, y: 0 },
                      transition: { duration: 0 },
                    }
                  : {
                      initial: { opacity: 0, y: 28 },
                      whileInView: { opacity: 1, y: 0 },
                      viewport: { once: true, amount: 0.15 },
                      transition: { duration: 0.65, ease: OUT, delay: (i % 3) * 0.08 },
                    })}
              >
                <div className={`${u}-vis`} aria-hidden>
                  <Visual u={u} feature={f} />
                </div>
                <div className={`${u}-copy`}>
                  <h3 className={`${u}-h3`}>{f.title}</h3>
                  <p className={`${u}-p`}>{f.description}</p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FeatureBento;
