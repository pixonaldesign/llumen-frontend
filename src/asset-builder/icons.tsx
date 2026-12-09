import { useId, type SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps) => ({
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...props,
});

export const SearchIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3-3" />
  </svg>
);

export const CloseIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const PlusIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const ArrowLeftIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

export const ArrowRightIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

export const ChevronDownIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

function circleLineY(cx: number, cy: number, r: number, x: number) {
  const dy = Math.sqrt(Math.max(0, r * r - (x - cx) ** 2));
  return { y1: cy - dy, y2: cy + dy };
}

export const ContrastIcon = (p: IconProps) => {
  const cx = 12;
  const cy = 12;
  const inner = 8;
  const xs = [12, 15, 18];

  return (
    <svg {...base(p)} strokeWidth={2}>
      <circle cx={cx} cy={cy} r={9} />
      {xs.map((x) => {
        const { y1, y2 } = circleLineY(cx, cy, inner, x);
        return <line key={x} x1={x} y1={y1} x2={x} y2={y2} />;
      })}
    </svg>
  );
};

export const TrashIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
  </svg>
);

/** Asterisk — required fields */
export const RequiredIcon = (p: IconProps) => (
  <svg width={10} height={10} viewBox="0 0 10 10" fill="currentColor" aria-hidden="true" {...p}>
    <text
      x="5"
      y="7.6"
      textAnchor="middle"
      fontSize="10"
      fontWeight="500"
      fontFamily='"IBM Plex Mono", ui-monospace, monospace'
      fill="currentColor"
    >
      *
    </text>
  </svg>
);

/** Single — solid 24×8 pill */
export const SinglePillIcon = (p: IconProps) => (
  <svg width={24} height={8} viewBox="0 0 24 8" fill="none" aria-hidden="true" {...p}>
    <rect x="0.5" y="0.5" width="23" height="7" rx="3.5" fill="currentColor" stroke="currentColor" strokeOpacity="0.35" />
  </svg>
);

/** Per Category — two contrasting pills */
export const PerCategoryPillsIcon = (p: IconProps) => (
  <svg width={26} height={8} viewBox="0 0 26 8" fill="none" aria-hidden="true" {...p}>
    <rect x="0.5" y="0.5" width="11" height="7" rx="3.5" fill="currentColor" />
    <rect
      x="14.5"
      y="0.5"
      width="11"
      height="7"
      rx="3.5"
      fill="currentColor"
      fillOpacity="0.42"
      stroke="currentColor"
      strokeOpacity="0.35"
    />
  </svg>
);

/** Gradient — 24×8 pill with a left-to-right fade */
export const GradientPillIcon = (p: IconProps) => {
  const gid = `cp-grad-pill-${useId().replace(/:/g, "")}`;
  return (
    <svg width={24} height={8} viewBox="0 0 24 8" fill="none" aria-hidden="true" {...p}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.2" />
          <stop offset="1" stopColor="currentColor" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="23" height="7" rx="3.5" fill={`url(#${gid})`} stroke="currentColor" strokeOpacity="0.35" />
    </svg>
  );
};

/** Steps — three 8px dots */
export const StepsDotsIcon = (p: IconProps) => (
  <svg width={26} height={8} viewBox="0 0 26 8" fill="none" aria-hidden="true" {...p}>
    <circle cx="4" cy="4" r="3.5" fill="currentColor" fillOpacity="0.72" stroke="currentColor" strokeOpacity="0.35" />
    <circle cx="13" cy="4" r="3.5" fill="currentColor" fillOpacity="0.52" stroke="currentColor" strokeOpacity="0.35" />
    <circle cx="22" cy="4" r="3.5" fill="currentColor" fillOpacity="0.36" stroke="currentColor" strokeOpacity="0.35" />
  </svg>
);
