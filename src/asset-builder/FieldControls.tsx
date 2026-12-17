/** Setting-field controls for the asset settings panel: inputs, pickers, hover tips and grouped field cards. */
import { portalRoot } from "./host";
import { Fragment, useContext, useState, useRef, useCallback, useEffect, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlignBottomSimple, AlignLeftSimple, AlignRightSimple, AlignTopSimple, Lock, LockOpen, Question } from "@phosphor-icons/react";
import { CloseIcon, SearchIcon, RequiredIcon } from "./icons";
import type { Opt } from "./chartModel";
import { isFieldVisible } from "./visualSettingsCatalog";
import ColorPalette, { CategoryColorMap } from "./ColorPalette";
import { usePaletteCategories } from "./paletteCategories";
import { CATEGORY_KEY } from "./mapDummyData";
import { categoryIcons } from "./markerIcons";
import ZoomScalingControl from "./ZoomScalingControl";
import { ControlIcon } from "./controlIcons";
import Dropdown from "./Dropdown";
import PhosphorIconPicker from "./PhosphorIconPicker";
import { FieldDatasetContext, fieldOptionsFor } from "./mockDataset";
import { BRAND, PALETTE, DEFAULT_COLOR_MODE, asColorMode, asGradient, asRecord, asRepeatable, asStringArray, repeatableToStops, stopsToRepeatable, type GradientStop, type PaletteStyle, type RepeatableRow } from "./previewTheme";
import { decimalsOf, isDataRangeScalingField, isMinMaxNumber, isMultiToggle, isPaletteField, isZoomScalingField, joinMinMax, keyOf, type MarginsValue, multiChoices, opacityPercent, opacityPercentToSlider, paletteForStyle, parseMargins, sliderDisplay, sliderScale, sliderValue, splitMinMax } from "./settingValues";
import { clusterFields, isXField, isYField, pairAxes } from "./fieldRows";

/* ---------- low-level interactive primitives ---------- */
function Switch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <span
      role="switch"
      tabIndex={0}
      aria-checked={value}
      className={"ia-mini-switch" + (value ? " on" : "")}
      onClick={() => onChange(!value)}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onChange(!value);
        }
      }}
    />
  );
}

function Segmented({ values, value, onChange }: { values: string[]; value: string; onChange: (v: string) => void }) {
  const vals = values.length ? values : ["One", "Two", "Three"];
  const cur = vals.includes(value) ? value : vals[0];
  return (
    <div className="ia-segmented" role="radiogroup">
      {vals.map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === cur}
          className={v === cur ? "active" : ""}
          onClick={() => onChange(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

/* ---------- design-system choice controls (Toggle Group, Toggle Button tiles, stepped Slider) ---------- */
const choiceLabel = (o: Opt, v: string) => o.valueLabels?.[v] ?? v;

/** Design system Toggle Group, contained · default: a pill track of flat pill buttons. */
function ToggleGroup({ o, value, onChange }: { o: Opt; value: string; onChange: (v: string) => void }) {
  const cur = o.values.includes(value) ? value : o.values[0];
  return (
    <div className="ia-toggle-group" role="radiogroup" aria-label={o.label ?? o.name}>
      {o.values.map((v) => {
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={v === cur}
            title={o.valueHints?.[v]}
            className={"ia-toggle-group__item" + (v === cur ? " is-active" : "")}
            onClick={() => onChange(v)}
          >
            <ControlIcon name={o.valueIcons?.[v]} size={16} />
            <span>{choiceLabel(o, v)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Design system Toggle Button, outline: one tile per choice with its icon over its label. */
function IconTiles({ o, value, onChange }: { o: Opt; value: string; onChange: (v: string) => void }) {
  const cur = o.values.includes(value) ? value : o.values[0];
  return (
    <div className="ia-icon-tiles" role="radiogroup" aria-label={o.label ?? o.name} style={{ "--tiles": o.values.length } as CSSProperties}>
      {o.values.map((v) => {
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={v === cur}
            className={"ia-icon-tile" + (v === cur ? " is-active" : "")}
            onClick={() => onChange(v)}
          >
            <ControlIcon name={o.valueIcons?.[v]} size={20} />
            <span>{choiceLabel(o, v)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Design system Slider, single with steps: the thumb snaps to named steps, with the value's readout trailing. */
function StepSlider({ o, value, onChange }: { o: Opt; value: string; onChange: (v: string) => void }) {
  const steps = o.values;
  const last = Math.max(1, steps.length - 1);
  const index = Math.max(0, steps.indexOf(value));
  const trackRef = useRef<HTMLDivElement>(null);
  const at = (i: number) => `calc(14px + (100% - 28px) * ${i / last})`;
  const pick = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const t = (clientX - rect.left - 14) / Math.max(1, rect.width - 28);
    const i = Math.max(0, Math.min(last, Math.round(t * last)));
    if (steps[i] !== value) onChange(steps[i]);
  };
  const hint = o.valueHints?.[steps[index]];
  return (
    <div className="ia-step-slider">
      <div className="ia-step-slider__bar">
        <div
          ref={trackRef}
          className="ia-step-slider__track"
          role="slider"
          tabIndex={0}
          aria-label={o.label ?? o.name}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={index}
          aria-valuetext={hint ? `${choiceLabel(o, steps[index])}, ${hint}` : choiceLabel(o, steps[index])}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            pick(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e.clientX);
          }}
          onKeyDown={(e) => {
            const next =
              e.key === "ArrowLeft" || e.key === "ArrowDown"
                ? index - 1
                : e.key === "ArrowRight" || e.key === "ArrowUp"
                  ? index + 1
                  : e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? last
                      : null;
            if (next === null) return;
            e.preventDefault();
            const i = Math.max(0, Math.min(last, next));
            if (i !== index) onChange(steps[i]);
          }}
        >
          <span className="ia-step-slider__active" style={{ width: `calc(${at(index)} + 14px)` }} />
          <span className="ia-step-slider__thumb" style={{ left: at(index) }} />
        </div>
        <div className="ia-step-slider__steps" aria-hidden="true">
          {steps.map((v, i) => (
            <button
              key={v}
              type="button"
              tabIndex={-1}
              className={"ia-step-slider__step" + (i === index ? " is-active" : "")}
              style={{ left: at(i) }}
              onClick={() => onChange(v)}
            >
              <i />
              <span>{choiceLabel(o, v)}</span>
            </button>
          ))}
        </div>
      </div>
      {hint && <span className="ia-step-slider__readout">{hint}</span>}
    </div>
  );
}

const PLACEMENTS = [
  { value: "top-left", row: 0, col: 0 },
  { value: "top-right", row: 0, col: 1 },
  { value: "bottom-left", row: 1, col: 0 },
  { value: "bottom-right", row: 1, col: 1 },
] as const;

const MARGIN_SIDES = [
  { key: "left" as const, label: "Left margin", Icon: AlignLeftSimple },
  { key: "top" as const, label: "Top margin", Icon: AlignTopSimple },
  { key: "right" as const, label: "Right margin", Icon: AlignRightSimple },
  { key: "bottom" as const, label: "Bottom margin", Icon: AlignBottomSimple },
];

function MarginsController({
  value,
  onChange,
}: {
  value: MarginsValue;
  onChange: (v: MarginsValue) => void;
}) {
  const setSide = (side: keyof Omit<MarginsValue, "locked">, raw: string) => {
    const n = raw === "" || raw === "-" ? 0 : Number(raw);
    const next = Number.isFinite(n) ? n : 0;
    if (value.locked) {
      onChange({ top: next, right: next, bottom: next, left: next, locked: true });
      return;
    }
    onChange({ ...value, [side]: next });
  };

  const toggleLock = () => {
    if (value.locked) {
      onChange({ ...value, locked: false });
      return;
    }
    const sync = value.top;
    onChange({ top: sync, right: sync, bottom: sync, left: sync, locked: true });
  };

  const LockIcon = value.locked ? Lock : LockOpen;

  return (
    <div className="ia-margins">
      {MARGIN_SIDES.map(({ key, label, Icon }) => (
        <label key={key} className="ia-margins__cell">
          <Icon className="ia-margins__icon" size={16} weight="regular" aria-hidden="true" />
          <input
            className="ia-margins__input"
            type="number"
            inputMode="numeric"
            aria-label={label}
            value={value[key]}
            onChange={(e) => setSide(key, e.target.value)}
          />
        </label>
      ))}
      <button
        type="button"
        className={"ia-margins__link" + (value.locked ? " ia-margins__link--on" : "")}
        aria-label={value.locked ? "Unlock margins" : "Lock margins together"}
        aria-pressed={value.locked}
        onClick={toggleLock}
      >
        <LockIcon size={16} weight="regular" aria-hidden="true" />
      </button>
    </div>
  );
}

function PlacementPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="ia-placement" role="radiogroup" aria-label="Legend placement">
      {PLACEMENTS.map((p) => (
        <button
          key={p.value}
          type="button"
          role="radio"
          aria-checked={value === p.value}
          aria-label={`Legend ${p.value}`}
          className={"ia-placement-dot" + (value === p.value ? " active" : "")}
          onClick={() => onChange(p.value)}
        />
      ))}
    </div>
  );
}

function Chip({ label, selected, onToggle }: { label: string; selected: boolean; onToggle: () => void }) {
  return (
    <span className={"ia-chip" + (selected ? " selected" : "")} onClick={onToggle}>
      {label}
    </span>
  );
}

const CHIP_OVERFLOW_AT = 8;

function OverflowChipSelect({
  values,
  selected,
  onChange,
}: {
  values: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const remaining = values.filter((v) => !selected.includes(v));
  const compact = values.length > CHIP_OVERFLOW_AT;
  const shown = compact ? selected : values;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 240 });
  const moreRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const syncMenuPosition = useCallback(() => {
    const el = moreRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.max(240, rect.width);
    let left = rect.left;
    left = Math.min(left, window.innerWidth - width - 8);
    left = Math.max(8, left);
    setMenuPos({ top: rect.bottom + 8, left, width });
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
  }, []);

  useEffect(() => {
    if (!open) return;
    syncMenuPosition();
    searchRef.current?.focus();
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (moreRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onLayout = () => syncMenuPosition();
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", onLayout, true);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", onLayout, true);
    };
  }, [open, syncMenuPosition, close]);

  useEffect(() => {
    if (open && remaining.length === 0) close();
  }, [open, remaining.length, close]);

  const query = search.trim().toLowerCase();
  const filtered = query ? remaining.filter((v) => v.toLowerCase().includes(query)) : remaining;

  const toggle = (v: string) => {
    onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
  };

  const add = (v: string) => {
    if (!selected.includes(v)) onChange([...selected, v]);
  };

  return (
    <div className="ia-chips">
      {shown.map((v) => (
        <Chip
          key={v}
          label={v}
          selected={compact || selected.includes(v)}
          onToggle={() => toggle(v)}
        />
      ))}
      {compact && remaining.length > 0 && (
        <>
          <button
            ref={moreRef}
            type="button"
            className={"ia-chip ia-chip--more" + (open ? " is-open" : "")}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-label={`Add ${remaining.length} more columns`}
            onClick={() => {
              if (open) {
                close();
                return;
              }
              setSearch("");
              syncMenuPosition();
              setOpen(true);
            }}
          >
            +{remaining.length}
          </button>
          {open &&
            createPortal(
              <div
                ref={menuRef}
                className="cp-picker-menu cp-picker-menu--flyout ia-chips-menu"
                role="listbox"
                aria-multiselectable="true"
                aria-label="Remaining columns"
                style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
              >
                <div className="dropdown-menu__inner">
                  <div className="cp-picker-search">
                    <input
                      ref={searchRef}
                      type="search"
                      placeholder="Search columns"
                      value={search}
                      aria-label="Search columns"
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === "Escape") {
                          close();
                          return;
                        }
                        if (e.key !== "Enter") return;
                        e.preventDefault();
                        if (filtered[0]) add(filtered[0]);
                      }}
                    />
                    {search && (
                      <button
                        type="button"
                        className="cp-picker-search-clear"
                        aria-label="Clear search"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setSearch("")}
                      >
                        <CloseIcon width={14} height={14} strokeWidth={1} aria-hidden="true" />
                      </button>
                    )}
                    <SearchIcon className="cp-picker-search-ico" width={14} height={14} />
                  </div>
                  <div className="cp-picker-list">
                    {filtered.map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="option"
                        aria-selected={false}
                        className="cp-picker-row"
                        onClick={() => add(v)}
                      >
                        <span className="cp-picker-row-name">{v}</span>
                      </button>
                    ))}
                    {!filtered.length && <div className="cp-picker-empty">No columns found</div>}
                  </div>
                </div>
              </div>,
              portalRoot(),
            )}
        </>
      )}
    </div>
  );
}

function useHoverTip<T extends HTMLElement>() {
  const anchorRef = useRef<T>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const syncPosition = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCoords({
      top: rect.top,
      left: rect.left + rect.width / 2,
    });
  }, []);

  const show = () => {
    syncPosition();
    setOpen(true);
  };

  const hide = () => setOpen(false);

  return { anchorRef, open, coords, show, hide };
}

export function HoverTip({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const { anchorRef, open, coords, show, hide } = useHoverTip<HTMLSpanElement>();

  return (
    <>
      <span
        ref={anchorRef}
        className={className}
        role="img"
        aria-label={label}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children}
      </span>
      {open &&
        createPortal(
          <span
            className="ia-field-info__tip ia-field-info__tip--flyout"
            role="tooltip"
            style={{ top: coords.top, left: coords.left }}
          >
            {label}
          </span>,
          portalRoot(),
        )}
    </>
  );
}

function FieldInfoTip({ desc }: { desc: string }) {
  const { anchorRef, open, coords, show, hide } = useHoverTip<HTMLButtonElement>();

  if (!desc.trim()) return null;

  return (
    <>
      <span className="ia-field-info">
        <button
          ref={anchorRef}
          type="button"
          className="ia-field-info__btn"
          aria-label={desc}
          onMouseEnter={show}
          onMouseLeave={hide}
          onFocus={show}
          onBlur={hide}
        >
          <Question className="ia-field-info__icon" size={20} weight="regular" aria-hidden="true" />
        </button>
      </span>
      {open &&
        createPortal(
          <span
            className="ia-field-info__tip ia-field-info__tip--flyout"
            role="tooltip"
            style={{ top: coords.top, left: coords.left }}
          >
            {desc}
          </span>,
          portalRoot(),
        )}
    </>
  );
}

/* ---------- control renderer (one per option type) ---------- */
function Control({
  o,
  getVal,
  setVal,
  multiOptionExtra,
  categoryField,
}: {
  o: Opt;
  getVal: (o: Opt) => unknown;
  setVal: (o: Opt, v: unknown) => void;
  multiOptionExtra?: { after: string; content: ReactNode };
  categoryField?: ReactNode;
}) {
  const fieldDataset = useContext(FieldDatasetContext);
  const paletteCategories = usePaletteCategories();
  if (o.group === "Marker Shape" && o.name === "Icons") {
    return (
      <PhosphorIconPicker
        value={String(getVal(o))}
        onChange={(value) => setVal(o, value)}
      />
    );
  }

  switch (o.type) {
    case "segmented": {
      const rawValue = String(getVal(o));
      const value =
        o.group === "Extrusion" && o.name === "Extrusion mode" && rawValue === "Height"
          ? "Fixed height"
          : rawValue;
      if (o.variant === "contained") return <ToggleGroup o={o} value={value} onChange={(v) => setVal(o, v)} />;
      return <Segmented values={o.values} value={value} onChange={(v) => setVal(o, v)} />;
    }

    case "tiles":
      return <IconTiles o={o} value={String(getVal(o))} onChange={(v) => setVal(o, v)} />;

    case "steps":
      return <StepSlider o={o} value={String(getVal(o))} onChange={(v) => setVal(o, v)} />;

    case "posgrid":
      return <PlacementPicker value={String(getVal(o))} onChange={(v) => setVal(o, v)} />;

    case "slider": {
      const scale = sliderScale(o);
      const rawValue = getVal(o);
      const numericValue = Number(rawValue);
      const pct =
        typeof rawValue === "string" && rawValue.trim() !== "" && scale.hi !== scale.lo
          ? ((numericValue - scale.lo) / (scale.hi - scale.lo)) * 100
          : numericValue;
      const discrete = scale.ticks >= 2;
      const isOpacity = /opacity/i.test(o.name);
      const max = discrete ? scale.ticks - 1 : 100;
      const idx = discrete
        ? Math.round((Math.max(0, Math.min(100, pct)) / 100) * max)
        : Math.max(0, Math.min(100, pct));
      const fillPct = discrete ? (idx / max) * 100 : idx;
      return (
        <div className={"ia-slider" + (discrete ? " ia-slider--steps" : "")}>
          <div
            className="ia-slider-track"
            style={{ ["--ia-slider-t" as string]: max === 0 ? 0 : idx / max }}
          >
            {discrete && (
              <div className="ia-slider-dots" aria-hidden="true">
                {Array.from({ length: scale.ticks }, (_, i) => (
                  <span
                    key={i}
                    className={"ia-slider-dot" + (i <= idx ? " is-covered" : "")}
                    style={{ ["--ia-slider-t" as string]: max === 0 ? 0 : i / max }}
                  />
                ))}
              </div>
            )}
            <div className="ia-slider-fill">
              <span className="ia-slider-thumb" aria-hidden="true" />
            </div>
            <input
              type="range"
              className="ia-range"
              min={0}
              max={max}
              step={1}
              value={idx}
              aria-label={o.name}
              onChange={(e) => {
                const next = Number(e.target.value);
                setVal(o, discrete ? (next / max) * 100 : next);
              }}
              onPointerMove={(e) => {
                const track = e.currentTarget.parentElement;
                const thumb = track?.querySelector<HTMLElement>(".ia-slider-thumb");
                if (!track || !thumb) return;

                const rect = thumb.getBoundingClientRect();
                const hitSlop = 6;
                const isOverThumb =
                  e.clientX >= rect.left - hitSlop &&
                  e.clientX <= rect.right + hitSlop &&
                  e.clientY >= rect.top - hitSlop &&
                  e.clientY <= rect.bottom + hitSlop;
                track.classList.toggle("is-thumb-hovered", isOverThumb);
              }}
              onPointerLeave={(e) => {
                e.currentTarget.parentElement?.classList.remove("is-thumb-hovered");
              }}
            />
          </div>
          {isOpacity ? (
            <label className="ia-slider-val ia-slider-val--percent-input">
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={Math.round(opacityPercent(o, fillPct))}
                aria-label={`${o.name} percentage`}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (!Number.isFinite(next)) return;
                  setVal(o, opacityPercentToSlider(o, next));
                }}
              />
              <span>%</span>
            </label>
          ) : o.editableValue ? (
            <input
              className="ia-slider-val ia-slider-val--input"
              type="number"
              min={scale.lo}
              max={scale.hi}
              step={
                discrete
                  ? (scale.hi - scale.lo) / max
                  : scale.step || Math.max((scale.hi - scale.lo) / 100, scale.hi <= 1 ? 0.01 : 1)
              }
              value={Number(sliderValue(o, fillPct).toFixed(scale.step ? decimalsOf(scale.step) : scale.hi <= 1 ? 2 : 0))}
              aria-label={`${o.name} value`}
              onChange={(e) => {
                const next = Number(e.target.value);
                if (!Number.isFinite(next) || scale.hi === scale.lo) return;
                setVal(o, ((Math.max(scale.lo, Math.min(scale.hi, next)) - scale.lo) / (scale.hi - scale.lo)) * 100);
              }}
            />
          ) : (
            <div className="ia-slider-val">{sliderDisplay(o, fillPct)}</div>
          )}
        </div>
      );
    }

    case "margins":
      return (
        <MarginsController
          value={parseMargins(getVal(o))}
          onChange={(v) => setVal(o, v)}
        />
      );

    case "number": {
      if (isMinMaxNumber(o)) {
        const { min, max } = splitMinMax(getVal(o));
        return (
          <div className="ia-two-col ia-minmax">
            <div className="ia-surface ia-text">
              <input
                value={min}
                placeholder="Min"
                aria-label="Min"
                inputMode="decimal"
                onChange={(e) => setVal(o, joinMinMax(e.target.value, max))}
              />
            </div>
            <div className="ia-surface ia-text">
              <input
                value={max}
                placeholder="Max"
                aria-label="Max"
                inputMode="decimal"
                onChange={(e) => setVal(o, joinMinMax(min, e.target.value))}
              />
            </div>
          </div>
        );
      }
      const v = String(getVal(o));
      const bump = (d: number) => setVal(o, String((Number(v) || 0) + d));
      return (
        <div className="ia-surface ia-number">
          <input value={v} onChange={(e) => setVal(o, e.target.value)} />
          <div className="ia-stepper">
            <button type="button" aria-label={`Decrease ${o.name}`} onClick={() => bump(-1)}>
              −
            </button>
            <button type="button" aria-label={`Increase ${o.name}`} onClick={() => bump(1)}>
              +
            </button>
          </div>
        </div>
      );
    }

    case "text":
      return (
        <div className="ia-surface ia-text">
          <input
            value={String(getVal(o))}
            placeholder={
              o.name.toLowerCase().includes("format")
                ? ".0f"
                : o.name === "Template"
                  ? "{status} · {value}"
                  : o.name === "Fallback"
                    ? "Constant text"
                    : o.name === "X axis label" || o.name === "Y axis label" || o.group === "KPI Display"
                      ? o.name
                      : "Manual value"
            }
            onChange={(e) => setVal(o, e.target.value)}
          />
        </div>
      );

    case "color":
      if (isPaletteField(o)) {
        const current = asColorMode(getVal(o));
        return (
          <ColorPalette
            variant="full"
            color={current.color}
            setColor={() => {}}
            value={current}
            onChange={(next) => setVal(o, next)}
            categoryField={categoryField}
            restyle={categoryField ? paletteForStyle : undefined}
            styles={
              o.values.length
                ? (o.values as PaletteStyle[])
                : o.group === "Color"
                  ? ["Single", "Per Category", "Gradient", "Steps"]
                  : undefined
            }
          />
        );
      }
      return <ColorPalette color={String(getVal(o))} setColor={(c) => setVal(o, c)} variant="simple" />;

    case "colorPair": {
      const pair = (getVal(o) as { stroke?: string; fill?: string }) ?? {};
      return (
        <div className="ia-color-pair">
          <label className="ia-color-pair__item">
            <span>Stroke</span>
            <ColorPalette
              color={pair.stroke || BRAND}
              setColor={(c) => setVal(o, { ...pair, stroke: c })}
              variant="swatch"
            />
          </label>
          <label className="ia-color-pair__item">
            <span>Fill</span>
            <ColorPalette
              color={pair.fill || BRAND}
              setColor={(c) => setVal(o, { ...pair, fill: c })}
              variant="swatch"
            />
          </label>
        </div>
      );
    }

    case "iconList": {
      const icons = categoryIcons(paletteCategories, asRecord(getVal(o)));
      return (
        <div className="ia-icon-list">
          {Object.entries(icons).map(([label, icon]) => (
            <div key={label} className="ia-icon-list__row">
              <span className="ia-icon-list__label" title={label}>{label}</span>
              <PhosphorIconPicker
                label={label}
                value={icon}
                onChange={(name) => setVal(o, { ...asRecord(getVal(o)), [label]: name })}
              />
            </div>
          ))}
        </div>
      );
    }

    case "multi": {
      const values = multiChoices(o);
      const selected = asStringArray(getVal(o));
      const toggle = (v: string) =>
        setVal(o, selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
      if (isMultiToggle(o, values))
        return (
          <>
            {values.map((v) => (
              <Fragment key={v}>
                <div className="ia-toggle-flat">
                  <div className="ia-toggle-line">
                    <strong>{v}</strong>
                    <Switch value={selected.includes(v)} onChange={() => toggle(v)} />
                  </div>
                </div>
                {multiOptionExtra?.after === v && multiOptionExtra.content}
              </Fragment>
            ))}
          </>
        );
      return (
        <OverflowChipSelect values={values} selected={selected} onChange={(next) => setVal(o, next)} />
      );
    }

    case "repeatable": {
      if (isZoomScalingField(o)) {
        return (
          <ZoomScalingControl
            value={getVal(o)}
            onChange={(next) => setVal(o, next)}
            dataRangeOnly={isDataRangeScalingField(o)}
            scaleUnit={o.group === "Vehicles" ? "× size" : undefined}
          />
        );
      }
      const rows = asRepeatable(getVal(o));
      const update = (next: RepeatableRow[]) => setVal(o, next);
      if (o.name === "Color thresholds") {
        const current = {
          ...DEFAULT_COLOR_MODE,
          style: "Steps" as const,
          color: rows[rows.length - 1]?.color ?? DEFAULT_COLOR_MODE.color,
          stops: repeatableToStops(rows),
        };
        return (
          <ColorPalette
            variant="steps"
            color={current.color}
            setColor={() => {}}
            value={current}
            onChange={(next) => update(stopsToRepeatable(next.stops, rows))}
          />
        );
      }
      if (o.name === "Status → tile accent color") {
        return <CategoryColorMap rows={rows} onChange={update} />;
      }
      return (
        <div className="ia-surface ia-repeat">
          {rows.map((row, i) => (
            <div key={i} className="ia-rule ia-rule--edit">
              <input
                className="ia-rule-input"
                value={row.label}
                aria-label="Label"
                onChange={(e) => {
                  const next = rows.map((r, j) => (j === i ? { ...r, label: e.target.value } : r));
                  update(next);
                }}
              />
              <input
                className="ia-rule-input ia-rule-input--num"
                value={row.min}
                aria-label="Min"
                onChange={(e) => {
                  const next = rows.map((r, j) => (j === i ? { ...r, min: e.target.value } : r));
                  update(next);
                }}
              />
              <input
                className="ia-rule-input ia-rule-input--num"
                value={row.max}
                aria-label="Max"
                onChange={(e) => {
                  const next = rows.map((r, j) => (j === i ? { ...r, max: e.target.value } : r));
                  update(next);
                }}
              />
              <ColorPalette
                color={row.color}
                setColor={(c) => update(rows.map((r, j) => (j === i ? { ...r, color: c } : r)))}
                variant="swatch"
              />
              <button
                type="button"
                className="ia-rule-x"
                aria-label={`Remove ${row.label || `row ${i + 1}`}`}
                onClick={() => update(rows.filter((_, j) => j !== i))}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className="cp-add"
            onClick={() =>
              update([
                ...rows,
                {
                  min: String(rows.length * 50),
                  max: String(rows.length * 50 + 50),
                  color: PALETTE(BRAND)[rows.length % 6],
                  label: `Stop ${rows.length + 1}`,
                },
              ])
            }
          >
            Add row
          </button>
        </div>
      );
    }

    case "gradient": {
      const stops = asGradient(getVal(o));
      const update = (next: GradientStop[]) => setVal(o, next);
      return (
        <div className="ia-surface ia-gradient-edit">
          <div
            className="ia-gradient"
            style={{
              background: `linear-gradient(90deg, ${stops
                .map((s) => `${s.color} ${s.at}%`)
                .join(", ")})`,
            }}
          />
          {stops.map((stop, i) => (
            <div key={i} className="ia-rule ia-rule--edit">
              <input
                className="ia-rule-input ia-rule-input--num"
                type="number"
                min={0}
                max={100}
                value={stop.at}
                aria-label="Stop position"
                onChange={(e) =>
                  update(stops.map((s, j) => (j === i ? { ...s, at: Number(e.target.value) } : s)))
                }
              />
              <ColorPalette
                color={stop.color}
                setColor={(c) => update(stops.map((s, j) => (j === i ? { ...s, color: c } : s)))}
                variant="swatch"
              />
              <button
                type="button"
                className="ia-rule-x"
                aria-label={`Remove stop ${i + 1}`}
                onClick={() => update(stops.filter((_, j) => j !== i))}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className="cp-add"
            onClick={() =>
              update([...stops, { color: "#ffd58a", at: Math.min(100, (stops[stops.length - 1]?.at ?? 0) + 25) }])
            }
          >
            Add stop
          </button>
        </div>
      );
    }

    case "dropdown":
    case "field":
    default: {
      const options = o.type === "field" ? fieldOptionsFor(o.name, fieldDataset) : o.values.map((v) => ({ value: v, label: v }));
      const list = options.length ? options : [{ value: `Set ${o.name}`, label: `Set ${o.name}` }];
      return (
        <Dropdown
          value={String(getVal(o))}
          onChange={(v) => setVal(o, v)}
          allowEmpty={o.type === "field" && o.level !== "required" && keyOf(o) !== CATEGORY_KEY}
          searchable={o.type === "field"}
          placeholder={o.type === "field" ? `Select ${o.name.toLowerCase()}` : undefined}
          options={list}
        />
      );
    }
  }
}

/* ---------- field block (name + level icon + control) ---------- */
function FieldBlock({
  o,
  getVal,
  setVal,
  multiOptionExtra,
  categoryField,
}: {
  o: Opt;
  getVal: (o: Opt) => unknown;
  setVal: (o: Opt, v: unknown) => void;
  multiOptionExtra?: { after: string; content: ReactNode };
  /** The category column's picker, shown right above the category colors. */
  categoryField?: ReactNode;
}) {
  if (isPaletteField(o)) {
    return (
      <div className="ia-color-mode">
        <Control o={o} getVal={getVal} setVal={setVal} categoryField={categoryField} />
      </div>
    );
  }
  if (o.type === "toggle") {
    return (
      <div className="ia-toggle-flat">
        <div className="ia-toggle-line">
          <div className="ia-toggle-line-label">
            <strong>{o.label ?? o.name}</strong>
            <FieldInfoTip desc={o.desc} />
          </div>
          <Switch value={Boolean(getVal(o))} onChange={(v) => setVal(o, v)} />
        </div>
      </div>
    );
  }
  if (o.type === "multi" && isMultiToggle(o, multiChoices(o))) {
    return <Control o={o} getVal={getVal} setVal={setVal} multiOptionExtra={multiOptionExtra} />;
  }
  if (o.type === "posgrid") {
    return (
      <div className="ia-toggle-flat">
        <div className="ia-toggle-line">
          <div className="ia-toggle-line-label">
            <strong>{o.name}</strong>
            <FieldInfoTip desc={o.desc} />
          </div>
          <PlacementPicker value={String(getVal(o))} onChange={(v) => setVal(o, v)} />
        </div>
      </div>
    );
  }
  if (o.group === "Extrusion" && o.name === "Data range") {
    return (
      <div className="ia-field">
        <Control o={o} getVal={getVal} setVal={setVal} />
      </div>
    );
  }
  return (
    <div className="ia-field">
      <div className="ia-field-top">
        <div className="ia-field-label">
          <div className="ia-field-name">{o.label ?? o.name}</div>
          <FieldInfoTip desc={o.desc} />
        </div>
        {o.level === "required" && (
          <div className="ia-pill ia-pill--required">
            <RequiredIcon width={12} height={12} />
            <span>required</span>
          </div>
        )}
        {o.level !== "required" && o.requiredOneOf && (
          <div className="ia-pill ia-pill--required">
            <RequiredIcon width={12} height={12} />
            <span>one required</span>
          </div>
        )}
      </div>
      <Control o={o} getVal={getVal} setVal={setVal} />
    </div>
  );
}

function MinMaxRangeField({
  minOption,
  maxOption,
  getVal,
  setVal,
}: {
  minOption: Opt;
  maxOption: Opt;
  getVal: (o: Opt) => unknown;
  setVal: (o: Opt, v: unknown) => void;
}) {
  const rawMin = String(getVal(minOption));
  const rawMax = String(getVal(maxOption));
  const parsedMin = Number(rawMin);
  const parsedMax = Number(rawMax);
  const minValue = Number.isFinite(parsedMin) ? parsedMin : 0;
  const maxValue = Number.isFinite(parsedMax) ? parsedMax : 100;
  const domainMin = Math.min(0, minValue, maxValue - 1);
  const domainMax = Math.max(100, maxValue, minValue + 1);
  const span = domainMax - domainMin;
  const low = Math.min(minValue, maxValue);
  const high = Math.max(minValue, maxValue);
  const lowPct = ((low - domainMin) / span) * 100;
  const highPct = ((high - domainMin) / span) * 100;
  const step = span <= 10 ? 0.1 : 1;

  return (
    <div className="ia-field ia-minmax-range-field">
      <div className="ia-field-top">
        <div className="ia-field-label">
          <div className="ia-field-name">Min / Max</div>
          <FieldInfoTip desc={`${minOption.desc} ${maxOption.desc}`.trim()} />
        </div>
      </div>
      <div
        className="ia-dual-range"
        style={{
          ["--ia-range-low" as string]: lowPct / 100,
          ["--ia-range-high" as string]: highPct / 100,
        }}
      >
        <div className="ia-dual-range__track" aria-hidden="true">
          <span className="ia-dual-range__fill" />
          <span className="ia-dual-range__thumb ia-dual-range__thumb--min" />
          <span className="ia-dual-range__thumb ia-dual-range__thumb--max" />
        </div>
        <input
          className="ia-dual-range__input ia-dual-range__input--min"
          type="range"
          min={domainMin}
          max={domainMax}
          step={step}
          value={low}
          aria-label="Minimum"
          onChange={(event) =>
            setVal(minOption, String(Math.min(Number(event.target.value), maxValue)))
          }
          onPointerMove={(event) => {
            const control = event.currentTarget.parentElement;
            const thumb = control?.querySelector<HTMLElement>(".ia-dual-range__thumb--min");
            if (!control || !thumb) return;
            const rect = thumb.getBoundingClientRect();
            control.classList.toggle(
              "is-min-thumb-hovered",
              event.clientX >= rect.left - 6 &&
                event.clientX <= rect.right + 6 &&
                event.clientY >= rect.top - 6 &&
                event.clientY <= rect.bottom + 6,
            );
          }}
          onPointerLeave={(event) =>
            event.currentTarget.parentElement?.classList.remove("is-min-thumb-hovered")
          }
        />
        <input
          className="ia-dual-range__input ia-dual-range__input--max"
          type="range"
          min={domainMin}
          max={domainMax}
          step={step}
          value={high}
          aria-label="Maximum"
          onChange={(event) =>
            setVal(maxOption, String(Math.max(Number(event.target.value), minValue)))
          }
          onPointerMove={(event) => {
            const control = event.currentTarget.parentElement;
            const thumb = control?.querySelector<HTMLElement>(".ia-dual-range__thumb--max");
            if (!control || !thumb) return;
            const rect = thumb.getBoundingClientRect();
            control.classList.toggle(
              "is-max-thumb-hovered",
              event.clientX >= rect.left - 6 &&
                event.clientX <= rect.right + 6 &&
                event.clientY >= rect.top - 6 &&
                event.clientY <= rect.bottom + 6,
            );
          }}
          onPointerLeave={(event) =>
            event.currentTarget.parentElement?.classList.remove("is-max-thumb-hovered")
          }
        />
      </div>
      <div className="ia-dual-range__values">
        <label>
          <span>Min</span>
          <input
            type="number"
            value={rawMin}
            aria-label="Minimum value"
            onChange={(event) => setVal(minOption, event.target.value)}
          />
        </label>
        <label>
          <span>Max</span>
          <input
            type="number"
            value={rawMax}
            aria-label="Maximum value"
            onChange={(event) => setVal(maxOption, event.target.value)}
          />
        </label>
      </div>
    </div>
  );
}

function renderFieldRows(
  rows: (Opt | [Opt, Opt])[],
  getVal: (o: Opt) => unknown,
  setVal: (o: Opt, v: unknown) => void,
) {
  return rows.map((row) =>
    Array.isArray(row) ? (
      <div className="ia-two-col" key={row[0].group + row[0].name}>
        <FieldBlock o={row[0]} getVal={getVal} setVal={setVal} />
        <FieldBlock o={row[1]} getVal={getVal} setVal={setVal} />
      </div>
    ) : (
      <FieldBlock key={row.group + row.name} o={row} getVal={getVal} setVal={setVal} />
    ),
  );
}

/** Fields that depend on an option. They swap in place, with no slide. */
function RevealPanel({ open, children }: { open: boolean; children: ReactNode }) {
  return open ? <div className="ia-reveal">{children}</div> : null;
}

function fieldClusterNodes(
  items: Opt[],
  getVal: (o: Opt) => unknown,
  setVal: (o: Opt, v: unknown) => void,
  getValByKey: (group: string, name: string) => unknown,
  tickLabelAdvanced?: ReactNode,
): ReactNode[] {
  const category = items.find((o) => keyOf(o) === CATEGORY_KEY);
  const clusters = clusterFields(items.filter((o) => o !== category));
  const nodes: ReactNode[] = [];
  const renderClusterField = (o: Opt, key = `${o.group}:${o.name}`) => (
    <FieldBlock
      key={key}
      o={o}
      getVal={getVal}
      setVal={setVal}
      categoryField={category && isPaletteField(o) && <FieldBlock o={category} getVal={getVal} setVal={setVal} />}
      multiOptionExtra={
        o.name === "Show ticks / tick labels / gridlines" && tickLabelAdvanced
          ? { after: "Show Tick Labels", content: tickLabelAdvanced }
          : undefined
      }
    />
  );
  for (let i = 0; i < clusters.length; i++) {
    const cluster = clusters[i];
    const next = clusters[i + 1];
    if (
      cluster.parent?.group === "Mapping" &&
      cluster.parent.name === "Min" &&
      cluster.parent.type === "number" &&
      !cluster.reveals.length &&
      next?.parent?.group === "Mapping" &&
      next.parent.name === "Max" &&
      next.parent.type === "number" &&
      !next.reveals.length
    ) {
      nodes.push(
        <MinMaxRangeField
          key="mapping-min-max"
          minOption={cluster.parent}
          maxOption={next.parent}
          getVal={getVal}
          setVal={setVal}
        />,
      );
      i += 1;
      continue;
    }
    if (
      cluster.parent &&
      !cluster.reveals.length &&
      next?.parent &&
      !next.reveals.length &&
      isXField(cluster.parent) &&
      isYField(next.parent)
    ) {
      nodes.push(
        <div className="ia-two-col" key={cluster.parent.group + cluster.parent.name}>
          {renderClusterField(cluster.parent)}
          {renderClusterField(next.parent)}
        </div>,
      );
      i += 1;
      continue;
    }
    // Two groups can wait on the same choice, so the key needs the position too.
    const reveals = cluster.reveals.map((group, index) => (
      <RevealPanel key={`${group.key}:${index}`} open={isFieldVisible(group.fields[0], getValByKey)}>
        {renderFieldRows(pairAxes(group.fields), getVal, setVal)}
      </RevealPanel>
    ));
    if (!cluster.parent) {
      const visibleReveals = cluster.reveals.filter((group) =>
        isFieldVisible(group.fields[0], getValByKey),
      );
      if (!visibleReveals.length) continue;
      nodes.push(
        <div className="ia-standalone-reveal" key={`${cluster.reveals[0]?.key ?? ""}:${i}`}>
          {visibleReveals.map((group) => (
            <RevealPanel key={group.key} open>
              {renderFieldRows(pairAxes(group.fields), getVal, setVal)}
            </RevealPanel>
          ))}
        </div>,
      );
      continue;
    }
    if (!cluster.reveals.length) {
      nodes.push(renderClusterField(cluster.parent));
      continue;
    }
    nodes.push(
      <div className="ia-field-cluster" key={cluster.parent.group + cluster.parent.name}>
        {renderClusterField(cluster.parent)}
        {reveals}
      </div>,
    );
  }
  return nodes;
}

/* ---------- group card ---------- */
const INLINE_TICK_LABEL_ADVANCED = new Set([
  "Tick count",
  "Tick rotation",
  "Tick label formatter",
]);

export function GroupCard({
  items,
  advancedOpen,
  getVal,
  setVal,
  getValByKey,
}: {
  items: Opt[];
  advancedOpen: boolean;
  getVal: (o: Opt) => unknown;
  setVal: (o: Opt, v: unknown) => void;
  getValByKey: (group: string, name: string) => unknown;
}) {
  const regular = items.filter((o) => o.level !== "advanced");
  const advanced = items.filter((o) => o.level === "advanced");
  const canInlineTickLabelAdvanced = regular.some(
    (o) => o.name === "Show ticks / tick labels / gridlines",
  );
  const inlineTickLabelAdvanced = canInlineTickLabelAdvanced
    ? advanced.filter((o) => INLINE_TICK_LABEL_ADVANCED.has(o.name))
    : [];
  const remainingAdvanced = canInlineTickLabelAdvanced
    ? advanced.filter((o) => !INLINE_TICK_LABEL_ADVANCED.has(o.name))
    : advanced;
  const inlineTickLabelNodes =
    advancedOpen && inlineTickLabelAdvanced.length > 0 ? (
      <div className="ia-advanced">
        {fieldClusterNodes(inlineTickLabelAdvanced, getVal, setVal, getValByKey)}
      </div>
    ) : undefined;

  return (
    <section className="ia-group">
      <div className="ia-card-fields">
        {regular.length === 0 && !advancedOpen && advanced.length > 0 && (
          <p className="ia-help">All settings here are advanced. Turn on Advanced to edit them.</p>
        )}
        {fieldClusterNodes(regular, getVal, setVal, getValByKey, inlineTickLabelNodes)}
        {advancedOpen && remainingAdvanced.length > 0 && (
          <div className="ia-advanced">
            {fieldClusterNodes(remainingAdvanced, getVal, setVal, getValByKey)}
          </div>
        )}
      </div>
    </section>
  );
}
