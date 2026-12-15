/**
 * Small icons for setting choices, named from the settings catalog
 * (`Opt.valueIcons`). Drawn on a 20-unit grid in currentColor so they stay
 * crisp at 16 and 20 px. Phosphor has no hatched or ringed square that reads
 * at this size, so the fill icons are drawn here.
 */
import { useId, type ReactNode } from "react";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const };

/** The square every fill icon sits in. */
const frame = <rect x="2.75" y="2.75" width="14.5" height="14.5" rx="3" {...S} />;

function clip(id: string, body: ReactNode) {
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x="3.5" y="3.5" width="13" height="13" rx="2.25" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>{body}</g>
      {frame}
    </>
  );
}

const ICONS: Record<string, (id: string) => ReactNode> = {
  "fill-solid": () => <rect x="2.75" y="2.75" width="14.5" height="14.5" rx="3" fill="currentColor" stroke="currentColor" strokeWidth={1.5} />,
  "fill-lines": (id) =>
    clip(
      id,
      <path d="M1 11 9 3M1 17 17 1M5 19 19 5M11 19 19 11" {...S} strokeWidth={1.4} />,
    ),
  "fill-cross": (id) =>
    clip(
      id,
      <path d="M7 5v4M5 7h4M13 5v4M11 7h4M7 11v4M5 13h4M13 11v4M11 13h4" {...S} strokeWidth={1.3} />,
    ),
  "fill-dots": (id) =>
    clip(
      id,
      <g fill="currentColor">
        <circle cx="7" cy="7" r="1.5" />
        <circle cx="13" cy="7" r="1.5" />
        <circle cx="7" cy="13" r="1.5" />
        <circle cx="13" cy="13" r="1.5" />
      </g>,
    ),
  "fill-rings": (id) =>
    clip(
      id,
      <g {...S} strokeWidth={1.2}>
        <circle cx="7" cy="7" r="1.9" />
        <circle cx="13" cy="7" r="1.9" />
        <circle cx="7" cy="13" r="1.9" />
        <circle cx="13" cy="13" r="1.9" />
      </g>,
    ),
  "angle-0": () => <path d="M3 10h14" {...S} />,
  "angle-45": () => <path d="M4.5 15.5 15.5 4.5" {...S} />,
  "angle-90": () => <path d="M10 3v14" {...S} />,
  "angle--45": () => <path d="M4.5 4.5 15.5 15.5" {...S} />,
  "cross-0": () => <path d="M10 4v12M4 10h12" {...S} />,
  "cross-45": () => <path d="m5.75 5.75 8.5 8.5M14.25 5.75l-8.5 8.5" {...S} />,
  "arrange-grid": () => (
    <g fill="currentColor">
      <circle cx="5.5" cy="5.5" r="1.6" />
      <circle cx="10" cy="5.5" r="1.6" />
      <circle cx="14.5" cy="5.5" r="1.6" />
      <circle cx="5.5" cy="10" r="1.6" />
      <circle cx="10" cy="10" r="1.6" />
      <circle cx="14.5" cy="10" r="1.6" />
      <circle cx="5.5" cy="14.5" r="1.6" />
      <circle cx="10" cy="14.5" r="1.6" />
      <circle cx="14.5" cy="14.5" r="1.6" />
    </g>
  ),
  "arrange-staggered": () => (
    <g fill="currentColor">
      <circle cx="4.5" cy="5.5" r="1.6" />
      <circle cx="9" cy="5.5" r="1.6" />
      <circle cx="13.5" cy="5.5" r="1.6" />
      <circle cx="6.75" cy="10" r="1.6" />
      <circle cx="11.25" cy="10" r="1.6" />
      <circle cx="15.75" cy="10" r="1.6" />
      <circle cx="4.5" cy="14.5" r="1.6" />
      <circle cx="9" cy="14.5" r="1.6" />
      <circle cx="13.5" cy="14.5" r="1.6" />
    </g>
  ),
};

/** A named control icon; renders nothing for an unknown or missing name. */
export function ControlIcon({ name, size = 20 }: { name: string | undefined; size?: number }) {
  const id = useId();
  const draw = name ? ICONS[name] : undefined;
  if (!draw) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false" className="ia-control-icon">
      {draw(`ctl-icon-${id.replace(/:/g, "")}`)}
    </svg>
  );
}
