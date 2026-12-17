import { portalRoot } from "./host";
/**
 * ColorPalette — Color Palette Selector V2.
 *
 *   1. Color palette — picker popover (Sequential / Categorical / Diverging)
 *   2. Palette type  — Single / Per Category / Gradient / Steps
 *   3. Stops editor  — solid swatch, gradient ramp, or discrete steps
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import Dropdown from "./Dropdown";
import {
  ChevronDownIcon,
  ContrastIcon,
  GradientPillIcon,
  PerCategoryPillsIcon,
  PlusIcon,
  CloseIcon,
  SearchIcon,
  SinglePillIcon,
  StepsDotsIcon,
  TrashIcon,
} from "./icons";
import {
  DEFAULT_COLOR_MODE,
  asColorMode,
  expandPaletteToCount,
  hexToRgb,
  colorWithOpacityPercent,
  opacityPercentFromColor,
  paletteColorAt,
  rampColorsFor,
  rgbToHex,
  stripHexAlpha,
  withOpacity,
  type ColorModeConfig,
  type PaletteFamily,
  type PaletteStyle,
  type RepeatableRow,
  type ValueOpacity,
  applyValueOpacity,
} from "./previewTheme";
import {
  clamp,
  type ColorFormat,
  type DataRange,
  DEFAULT_SELECTION,
  DISTRIBUTION_OPTIONS,
  dragPercent,
  formatRangeNum,
  gradientStops,
  respreadRampStops,
  hslToHex,
  hsvToHex,
  isPlaceholderStops,
  knobLeft,
  markAlign,
  MULTI_HUE_PRESETS,
  nextId,
  niceNum,
  OPACITY_PRESETS,
  PALETTE_TYPE_SETS,
  type PaletteCardinalityEdgeCase,
  type PalettePreset,
  type PaletteSelection,
  type PaletteType,
  type PaletteTypeSet,
  persistable,
  PRESETS,
  redistributeStops,
  remapStopValues,
  rgbToHslColor,
  rgbToHsvColor,
  sameHex,
  type SequentialMode,
  SEQUENTIAL_MODES,
  sequentialModeForSelection,
  stepStops,
  type Stop,
  stopPercent,
  swatchCheckColor,
  toHex,
  toUiStops,
  validHex,
} from "./colorPaletteModel";
import { PaletteCategoriesContext, usePaletteCategories } from "./paletteCategories";

const PaletteContext = createContext<{
  selection: PaletteSelection;
  setSelection: (next: PaletteSelection) => void;
} | null>(null);

const DataRangeContext = createContext<DataRange | null>(null);
const ValueOpacityContext = createContext<ValueOpacity | null | undefined>(undefined);
const PaletteEdgeCaseContext =
  createContext<PaletteCardinalityEdgeCase>(null);
const PaletteTypeSetContext = createContext<PaletteTypeSet>("all");
const SequentialModesContext = createContext<SequentialMode[]>(SEQUENTIAL_MODES);

export function ColorPaletteProvider({
  children,
  dataRange,
  categoryLabels = [],
  edgeCase = null,
  typeSet = "all",
  sequentialModes = SEQUENTIAL_MODES,
  valueOpacity,
}: {
  children: ReactNode;
  dataRange?: DataRange | null;
  categoryLabels?: string[];
  edgeCase?: PaletteCardinalityEdgeCase;
  typeSet?: PaletteTypeSet;
  /** Sequential subtabs the palette picker offers. Map layers pass MAP_SEQUENTIAL_MODES (no Shades). */
  sequentialModes?: SequentialMode[];
  /** Value-driven stop opacity for full palettes. Undefined: not offered. Null: switched off. */
  valueOpacity?: ValueOpacity | null;
}) {
  const [selection, setSelection] = useState<PaletteSelection>(DEFAULT_SELECTION);
  const value = useMemo(() => ({ selection, setSelection }), [selection]);
  return (
    <PaletteContext.Provider value={value}>
      <DataRangeContext.Provider value={dataRange ?? null}>
        <PaletteEdgeCaseContext.Provider value={edgeCase}>
          <PaletteTypeSetContext.Provider value={typeSet}>
            <PaletteCategoriesContext.Provider value={categoryLabels}>
              <ValueOpacityContext.Provider value={valueOpacity}>
                <SequentialModesContext.Provider value={sequentialModes}>
                  {children}
                </SequentialModesContext.Provider>
              </ValueOpacityContext.Provider>
            </PaletteCategoriesContext.Provider>
          </PaletteTypeSetContext.Provider>
        </PaletteEdgeCaseContext.Provider>
      </DataRangeContext.Provider>
    </PaletteContext.Provider>
  );
}

function usePaletteSelection(): [PaletteSelection, (preset: PalettePreset) => void] {
  const ctx = useContext(PaletteContext);
  const [local, setLocal] = useState<PaletteSelection>(DEFAULT_SELECTION);

  if (ctx) {
    return [
      ctx.selection,
      (preset) => ctx.setSelection({ name: preset.name, type: preset.type, colors: preset.colors }),
    ];
  }

  return [
    local,
    (preset) => setLocal({ name: preset.name, type: preset.type, colors: preset.colors }),
  ];
}

function Field({
  label,
  children,
  inline,
}: {
  label: string;
  children: React.ReactNode;
  inline?: boolean;
}) {
  return (
    <div className={"cp-field" + (inline ? " cp-field--inline" : "")}>
      <span className="cp-label">{label}</span>
      {children}
    </div>
  );
}

function CustomColorSelector({
  value,
  recentColor,
  position,
  popoverRef,
  onCancel,
  onApply,
}: {
  value: string;
  recentColor: string;
  position: { top: number; left: number };
  popoverRef?: Ref<HTMLElement>;
  onCancel: () => void;
  onApply: (color: string) => void;
}) {
  const normalizedValue = validHex(value) ?? DEFAULT_COLOR_MODE.color;
  const [draft, setDraft] = useState(normalizedValue);
  const [format, setFormat] = useState<ColorFormat>("RGB");
  const [r, g, b] = hexToRgb(draft);
  const hsv = rgbToHsvColor(r, g, b);
  const hsl = rgbToHslColor(r, g, b);

  const updateRgb = (channel: 0 | 1 | 2, raw: string) => {
    const next: [number, number, number] = [r, g, b];
    next[channel] = clamp(Number(raw) || 0, 0, 255);
    setDraft(rgbToHex(...next));
  };

  const updateHsl = (channel: "h" | "s" | "l", raw: string) => {
    const next = { ...hsl };
    next[channel] =
      channel === "h"
        ? clamp(Number(raw) || 0, 0, 360)
        : clamp(Number(raw) || 0, 0, 100) / 100;
    setDraft(hslToHex(next));
  };

  const channels: Array<{
    label: string;
    value: number;
    update: (raw: string) => void;
  }> =
    format === "RGB"
      ? [
          { label: "R", value: r, update: (raw) => updateRgb(0, raw) },
          { label: "G", value: g, update: (raw) => updateRgb(1, raw) },
          { label: "B", value: b, update: (raw) => updateRgb(2, raw) },
        ]
      : [
          { label: "H", value: Math.round(hsl.h), update: (raw) => updateHsl("h", raw) },
          { label: "S", value: Math.round(hsl.s * 100), update: (raw) => updateHsl("s", raw) },
          { label: "L", value: Math.round(hsl.l * 100), update: (raw) => updateHsl("l", raw) },
        ];

  const setSvFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setDraft(
      hsvToHex({
        h: hsv.h,
        s: clamp((event.clientX - rect.left) / rect.width, 0, 1),
        v: clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1),
      }),
    );
  };

  return (
    <section
      ref={popoverRef}
      className="cp-direct-picker-popover"
      role="dialog"
      aria-label="Choose custom color"
      style={{ top: position.top, left: position.left }}
    >
      <div
        className="cp-direct-picker__sv"
        style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setSvFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            setSvFromPointer(event);
          }
        }}
      >
        <span
          className="cp-direct-picker__marker"
          style={{
            left: `${hsv.s * 100}%`,
            top: `${(1 - hsv.v) * 100}%`,
          }}
        />
      </div>

      <input
        className="cp-direct-picker__hue"
        type="range"
        min={0}
        max={359}
        value={Math.round(hsv.h)}
        aria-label="Hue"
        onChange={(event) =>
          setDraft(hsvToHex({ ...hsv, h: Number(event.target.value) }))
        }
      />

      <div className="cp-direct-picker__format-head">
        <span
          className="cp-direct-picker__preview"
          style={{ background: draft }}
          aria-hidden="true"
        />
        <div className="cp-direct-picker__formats" role="tablist" aria-label="Color format">
          {(["HEX", "RGB", "HSL"] as ColorFormat[]).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={format === item}
              className={format === item ? "is-active" : ""}
              onClick={() => setFormat(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {format === "HEX" ? (
        <label className="cp-direct-picker__single-value">
          <span>HEX</span>
          <input
            value={draft.toUpperCase()}
            onChange={(event) => {
              const parsed = validHex(event.target.value);
              if (parsed) setDraft(parsed);
            }}
          />
        </label>
      ) : (
        <div className="cp-direct-picker__channels">
          {channels.map((channel) => (
            <label key={channel.label}>
              <span>{channel.label}</span>
              <input
                type="number"
                value={channel.value}
                onChange={(event) => channel.update(event.target.value)}
              />
            </label>
          ))}
        </div>
      )}

      <div className="cp-direct-picker__recent">
        <span className="cp-label">Recent</span>
        <button
          type="button"
          aria-label={`Use recent color ${recentColor}`}
          style={{ background: recentColor }}
          onClick={() => setDraft(recentColor)}
        />
      </div>

      <footer>
        <button type="button" className="pg-btn pg-btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="pg-btn pg-btn--primary"
          onClick={() => onApply(draft)}
        >
          Apply
        </button>
      </footer>
    </section>
  );
}

function PaletteSwatches({ colors }: { colors: string[] }) {
  const showsTransparency = colors.some((color) =>
    /^#[0-9a-f]{8}$/i.test(color),
  );

  return (
    <span
      className={
        "cp-picker-dots" +
        (showsTransparency ? " cp-picker-dots--transparency" : "")
      }
    >
      {colors.map((c, index) => {
        const alphaMatch = c.match(/^#[0-9a-f]{6}([0-9a-f]{2})$/i);
        const isTransparent =
          alphaMatch !== null && Number.parseInt(alphaMatch[1], 16) < 255;

        return (
          <span
            key={`${c}-${index}`}
            className={
              "cp-picker-dot" +
              (isTransparent ? " cp-picker-dot--transparency" : "") +
              (isTransparent && index % 2 === 0
                ? " cp-picker-dot--checker-reversed"
                : "")
            }
            style={
              isTransparent
                ? ({ "--cp-swatch-color": c } as CSSProperties)
                : { background: c }
            }
          />
        );
      })}
    </span>
  );
}

function PalettePickerMenu({
  open,
  tab,
  sequentialMode,
  sequentialModes,
  search,
  selectedName,
  selectedType,
  selectedSequentialMode,
  onTab,
  onSequentialMode,
  onSearch,
  onSelect,
  menuRef,
  style,
}: {
  open: boolean;
  tab: PaletteType;
  sequentialMode: SequentialMode;
  sequentialModes: SequentialMode[];
  search: string;
  selectedName: string;
  selectedType: PaletteType;
  selectedSequentialMode: SequentialMode;
  onTab: (t: PaletteType) => void;
  onSequentialMode: (mode: SequentialMode) => void;
  onSearch: (q: string) => void;
  onSelect: (preset: PalettePreset) => void;
  menuRef?: Ref<HTMLDivElement>;
  style?: CSSProperties;
}) {
  if (!open) return null;

  const q = search.trim().toLowerCase();
  const sourcePresets =
    tab !== "Sequential"
      ? PRESETS
      : sequentialMode === "Opacity"
        ? OPACITY_PRESETS
        : sequentialMode === "Multi-hue"
          ? MULTI_HUE_PRESETS
          : PRESETS;
  const list = sourcePresets.filter(
    (preset) =>
      preset.type === tab &&
      (!q || preset.name.toLowerCase().includes(q)),
  );

  return (
    <div
      className="cp-picker-menu cp-picker-menu--flyout cp-palette-picker-menu"
      ref={menuRef}
      style={style}
      role="listbox"
    >
      <div className="dropdown-menu__inner">
        <div className="cp-picker-tabs">
          {(["Sequential", "Categorical", "Diverging"] as PaletteType[]).map((t) => (
            <button
              key={t}
              type="button"
              className={"cp-picker-tab" + (tab === t ? " is-active" : "")}
              onClick={() => onTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="cp-picker-section-rule" />

        {tab === "Sequential" && (
          <div className="cp-picker-tabs cp-picker-tabs--sequential-mode">
            {sequentialModes.map((mode) => (
              <button
                key={mode}
                type="button"
                className={
                  "cp-picker-tab" +
                  (sequentialMode === mode ? " is-active" : "")
                }
                onClick={() => onSequentialMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
        )}

        <div className="cp-picker-search">
          <input
            type="search"
            placeholder="Search Palette Name"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="cp-picker-search-clear"
              aria-label="Clear search"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSearch("")}
            >
              <CloseIcon width={14} height={14} strokeWidth={1} aria-hidden="true" />
            </button>
          )}
          <SearchIcon className="cp-picker-search-ico" width={14} height={14} />
        </div>

        <div className="cp-picker-list">
          {list.map((preset) => {
            const selected =
              preset.name === selectedName &&
              preset.type === selectedType &&
              (preset.type !== "Sequential" ||
                sequentialMode === selectedSequentialMode);
            return (
              <div
                key={preset.name}
                role="option"
                tabIndex={0}
                aria-selected={selected}
                className={"cp-picker-row cp-palette-picker-row" + (selected ? " is-selected" : "")}
                onClick={() => onSelect(preset)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  onSelect(preset);
                }}
              >
                <span className="cp-picker-row-name">{preset.name}</span>
                <span className="cp-palette-picker-row__end">
                  <span className="cp-palette-picker-row__palette">
                    <PaletteSwatches colors={preset.colors} />
                  </span>
                </span>
              </div>
            );
          })}
          {!list.length && <div className="cp-picker-empty">No palettes found</div>}
        </div>
      </div>
    </div>
  );
}

function PaletteSelector({
  value,
  onSelectPreset,
}: {
  value?: PaletteSelection;
  onSelectPreset?: (preset: PalettePreset) => void;
}) {
  const [ctxSelection, applyPreset] = usePaletteSelection();
  const selection = value ?? ctxSelection;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<PaletteType>(selection.type);
  const sequentialModes = useContext(SequentialModesContext);
  const selectedSequentialMode = sequentialModeForSelection(selection.name, selection.colors);
  const openingSequentialMode = sequentialModes.includes(selectedSequentialMode)
    ? selectedSequentialMode
    : sequentialModes[0];
  const [pickerSequentialMode, setPickerSequentialMode] =
    useState<SequentialMode>(openingSequentialMode);
  const [pickerSearch, setPickerSearch] = useState("");
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const syncMenuPosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setMenuPos({ top: rect.bottom + 8, left: rect.left, width: rect.width });
  }, []);

  useEffect(() => {
    if (!pickerOpen) return;
    syncMenuPosition();
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setPickerOpen(false);
    };
    const onLayout = () => syncMenuPosition();
    document.addEventListener("mousedown", onPointer);
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", onLayout, true);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", onLayout, true);
    };
  }, [pickerOpen, syncMenuPosition]);

  return (
    <div className="cp-picker-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={"cp-picker-trigger" + (pickerOpen ? " is-open" : "")}
        aria-expanded={pickerOpen}
        onClick={() => {
          if (pickerOpen) {
            setPickerOpen(false);
            return;
          }
          setPickerTab(selection.type);
          setPickerSequentialMode(openingSequentialMode);
          syncMenuPosition();
          setPickerOpen(true);
        }}
      >
        <span className="cp-picker-trigger-name">{selection.name}</span>
        <span className="cp-picker-trigger-end">
          <span className="cp-picker-trigger-badge">{selection.type}</span>
          <ChevronDownIcon className="cp-caret" width={16} height={16} aria-hidden="true" />
        </span>
      </button>
      {pickerOpen &&
        createPortal(
          <PalettePickerMenu
            open={pickerOpen}
            tab={pickerTab}
            sequentialMode={pickerSequentialMode}
            sequentialModes={sequentialModes}
            search={pickerSearch}
            selectedName={selection.name}
            selectedType={selection.type}
            selectedSequentialMode={selectedSequentialMode}
            onTab={setPickerTab}
            onSequentialMode={setPickerSequentialMode}
            onSearch={setPickerSearch}
            onSelect={(preset) => {
              applyPreset(preset);
              onSelectPreset?.(preset);
              setPickerSearch("");
              setPickerOpen(false);
            }}
            menuRef={menuRef}
            style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
          />,
          portalRoot(),
        )}
    </div>
  );
}

function StopRow({
  stop,
  colors,
  usedColors = [],
  showValue,
  showLabel,
  showRemove,
  removable,
  onChange,
  onRemove,
}: {
  stop: Stop;
  colors: string[];
  usedColors?: string[];
  showValue: boolean;
  showLabel?: boolean;
  showRemove?: boolean;
  removable: boolean;
  onChange: (s: Stop) => void;
  onRemove: () => void;
}) {
  const committedHex = stripHexAlpha(toHex(stop.color)).toUpperCase();
  const embeddedOpacity = opacityPercentFromColor(stop.color);
  const effectiveOpacity =
    embeddedOpacity < 100 && stop.opacity >= 100 ? embeddedOpacity : stop.opacity;
  const [hexDraft, setHexDraft] = useState(committedHex);
  const [opacityDraft, setOpacityDraft] = useState(String(effectiveOpacity));
  const [valueDraft, setValueDraft] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [customPickerOpen, setCustomPickerOpen] = useState(false);
  const [customPickerPos, setCustomPickerPos] = useState({ top: 0, left: 0 });
  const [recentColor, setRecentColor] = useState("#8f5065");
  const swatchRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const customPickerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setHexDraft(committedHex);
  }, [committedHex]);

  useEffect(() => {
    setOpacityDraft(String(effectiveOpacity));
  }, [effectiveOpacity]);

  const syncMenuPosition = useCallback(() => {
    const el = swatchRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = 248;
    const estHeight = 196;
    const gap = 8;
    let left = rect.left;
    let top = rect.bottom + gap;
    left = Math.min(left, window.innerWidth - width - gap);
    left = Math.max(gap, left);
    if (top + estHeight > window.innerHeight - gap) {
      top = Math.max(gap, rect.top - estHeight - gap);
    }
    setMenuPos({ top, left });
  }, []);

  const syncCustomPickerPosition = useCallback(() => {
    const el = swatchRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = 240;
    const estimatedHeight = 430;
    const gap = 8;
    const left = clamp(rect.right - width, gap, window.innerWidth - width - gap);
    const below = rect.bottom + gap;
    setCustomPickerPos({
      left,
      top:
        below + estimatedHeight <= window.innerHeight - gap
          ? below
          : Math.max(gap, rect.top - estimatedHeight - gap),
    });
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    syncMenuPosition();
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (swatchRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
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
  }, [menuOpen, syncMenuPosition]);

  useEffect(() => {
    if (!customPickerOpen) return;
    const close = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        swatchRef.current?.contains(target) ||
        customPickerRef.current?.contains(target)
      ) {
        return;
      }
      setCustomPickerOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCustomPickerOpen(false);
    };
    const onLayout = () => syncCustomPickerPosition();
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", onLayout, true);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", onLayout, true);
    };
  }, [customPickerOpen, syncCustomPickerPosition]);

  const commitOpacity = (opacity: number) => {
    const nextOpacity = Math.max(0, Math.min(100, Math.round(opacity)));
    onChange({
      ...stop,
      color: stripHexAlpha(stop.color),
      opacity: nextOpacity,
    });
  };

  const pickColor = (next: string) => {
    const assigned = paletteColorAt([next], 0);
    onChange({
      ...stop,
      color: assigned.color,
      opacity: assigned.opacity,
    });
    setMenuOpen(false);
  };

  return (
    <div className="cp-stop-wrap">
      <div className="cp-stop">
        <div className="cp-stop-half cp-stop-half--color">
          {showLabel ? (
            <input
              className="cp-stop-value"
              aria-label="Status value"
              placeholder="Status"
              value={stop.label ?? ""}
              onChange={(e) => onChange({ ...stop, label: e.target.value })}
            />
          ) : showValue ? (
            <input
              className="cp-stop-value"
              inputMode="decimal"
              aria-label={`Data value for color ${committedHex}`}
              value={valueDraft ?? String(stop.value)}
              onChange={(e) => {
                const draft = e.target.value.replace(/[^\d.-]/g, "");
                setValueDraft(draft);
                const parsed = parseFloat(draft);
                if (Number.isFinite(parsed)) onChange({ ...stop, value: parsed });
              }}
              onBlur={() => setValueDraft(null)}
            />
          ) : (
            <input
              className="cp-stop-hex"
              aria-label="Hex color"
              spellCheck={false}
              value={hexDraft}
              onChange={(e) => {
                const next = e.target.value;
                setHexDraft(next);
                const trimmed = next.trim();
                if (/^#?[0-9a-fA-F]{6}$/.test(trimmed)) {
                  onChange({ ...stop, color: trimmed.startsWith("#") ? trimmed : `#${trimmed}` });
                }
              }}
              onBlur={() => setHexDraft(committedHex)}
            />
          )}

          <button
            ref={swatchRef}
            type="button"
            className={"cp-swatch" + (menuOpen || customPickerOpen ? " is-open" : "")}
            aria-label={`Choose color ${committedHex}`}
            aria-expanded={menuOpen || customPickerOpen}
            aria-haspopup="listbox"
            onClick={() => {
              if (customPickerOpen) {
                setCustomPickerOpen(false);
                return;
              }
              if (menuOpen) {
                setMenuOpen(false);
                return;
              }
              syncMenuPosition();
              setMenuOpen(true);
            }}
          >
            <span style={{ background: withOpacity(committedHex, effectiveOpacity) }} />
          </button>
          {menuOpen &&
            createPortal(
              <div
                ref={menuRef}
                className="cp-picker-menu cp-picker-menu--flyout cp-swatch-menu"
                role="listbox"
                aria-label="Palette colors"
                style={{ top: menuPos.top, left: menuPos.left }}
              >
                <div className="dropdown-menu__inner">
                  <span className="cp-label">Selected color</span>
                  <div className="cp-swatch-menu__grid">
                    {colors.map((c, i) => {
                      const candidate = paletteColorAt([c], 0);
                      const selected =
                        sameHex(candidate.color, committedHex) &&
                        candidate.opacity === effectiveOpacity;
                      const usedElsewhere =
                        !selected &&
                        usedColors.some((usedColor) => {
                          const used = paletteColorAt([usedColor], 0);
                          return (
                            sameHex(used.color, candidate.color) &&
                            used.opacity === candidate.opacity
                          );
                        });
                      return (
                        <button
                          key={`${c}-${i}`}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          aria-label={`${toHex(c).toUpperCase()}${usedElsewhere ? ", used in mapping" : ""}`}
                          className={
                            "cp-swatch-menu__dot" +
                            (selected ? " is-selected" : "") +
                            (usedElsewhere ? " is-used" : "")
                          }
                          style={{
                            background: c,
                            ["--cp-selected-swatch-color" as string]: c,
                            ["--cp-used-check-color" as string]:
                              swatchCheckColor(c),
                          }}
                          onClick={() => pickColor(c)}
                        />
                      );
                    })}
                  </div>
                  <div className="cp-swatch-menu__custom-row">
                    <button
                      type="button"
                      className="cp-swatch-menu__custom"
                      onClick={() => {
                        syncCustomPickerPosition();
                        setMenuOpen(false);
                        setCustomPickerOpen(true);
                      }}
                    >
                      <PlusIcon width={16} height={16} aria-hidden="true" />
                      <span>Add Custom Color</span>
                    </button>
                  </div>
                </div>
              </div>,
              portalRoot(),
            )}
          {customPickerOpen &&
            createPortal(
              <CustomColorSelector
                value={stop.color}
                recentColor={recentColor}
                position={customPickerPos}
                popoverRef={customPickerRef}
                onCancel={() => setCustomPickerOpen(false)}
                onApply={(nextColor) => {
                  setRecentColor(stop.color);
                  onChange({ ...stop, color: nextColor });
                  setCustomPickerOpen(false);
                }}
              />,
              portalRoot(),
            )}
        </div>

        <span className="cp-divider" />

        <div className="cp-stop-half cp-stop-half--slider">
          <ContrastIcon className="cp-opacity-ico" width={20} height={20} />

          <input
            type="range"
            className="cp-range"
            min={0}
            max={100}
            value={effectiveOpacity}
            onChange={(e) => commitOpacity(Number(e.target.value))}
          />
          <label className="cp-pct-input">
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={opacityDraft}
              aria-label="Opacity percentage"
              onChange={(e) => {
                const draft = e.target.value;
                setOpacityDraft(draft);
                if (draft === "") return;
                const next = Number(draft);
                if (!Number.isFinite(next)) return;
                commitOpacity(next);
              }}
              onBlur={() => {
                const next = Number(opacityDraft);
                if (!Number.isFinite(next) || opacityDraft === "") {
                  setOpacityDraft(String(effectiveOpacity));
                  return;
                }
                commitOpacity(next);
              }}
            />
            <span>%</span>
          </label>
        </div>
      </div>

      {showRemove && (
        <button
          type="button"
          className="cp-stop-del"
          aria-label="Remove stop"
          disabled={!removable}
          onClick={onRemove}
        >
          <TrashIcon width={16} height={16} />
        </button>
      )}
    </div>
  );
}

function DataRangeEditor({
  sorted,
  colors,
  min,
  max,
  span,
  trackBg,
  stepsStyle,
  removable,
  onChange,
  onRemove,
}: {
  sorted: Stop[];
  colors: string[];
  min: number;
  max: number;
  span: number;
  trackBg: string;
  stepsStyle?: boolean;
  removable: boolean;
  onChange: (s: Stop) => void;
  onRemove: (id: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const marks = sorted.map((s) => ({
    id: s.id,
    label: formatRangeNum(s.value),
    value: s.value,
  }));

  const dragStop = (stopId: number, clientX: number) => {
    const track = trackRef.current;
    const stop = sorted.find((s) => s.id === stopId);
    if (!track || !stop) return;
    const rect = track.getBoundingClientRect();
    const pct = dragPercent(clientX, rect);
    const nextValue = niceNum(min + pct * span, span);
    if (nextValue !== stop.value) onChange({ ...stop, value: nextValue });
  };

  const onKnobPointerDown = (event: ReactPointerEvent<HTMLButtonElement>, id: number) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStop(id, event.clientX);
    const move = (ev: PointerEvent) => dragStop(id, ev.clientX);
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <>
      <div className="cp-range-block">
        <div className="cp-track-area cp-track-area--steps">
          {marks.map((mark, i) => {
            const pct = stopPercent(mark.value, min, span);
            const isEnd = markAlign(i, marks.length) === "end";
            return (
              <div key={`mark-${mark.id}`} className="cp-track-mark" style={{ left: knobLeft(pct) }}>
                <span className="cp-track-mark__tick" aria-hidden="true" />
                <span
                  className={
                    "cp-track-mark__label" + (isEnd ? " cp-track-mark__label--before" : " cp-track-mark__label--after")
                  }
                >
                  {mark.label}
                </span>
              </div>
            );
          })}
          <div
            ref={trackRef}
            className={"cp-track" + (stepsStyle ? " cp-track--steps" : " cp-track--gradient")}
            style={{ background: trackBg }}
          >
            {marks.map((mark) => {
              const pct = stopPercent(mark.value, min, span);
              return (
                <button
                  key={mark.id}
                  type="button"
                  className="cp-track-knob cp-track-knob--step"
                  style={{ left: knobLeft(pct) }}
                  aria-label={`Stop at ${mark.label}`}
                  onPointerDown={(e) => onKnobPointerDown(e, mark.id)}
                />
              );
            })}
          </div>
        </div>
        <div className="cp-range-head cp-range-head--combined">
          <span className="cp-range-combined">
            <span className="cp-label">Data range:</span> {formatRangeNum(min)} - {formatRangeNum(max)}
          </span>
        </div>
      </div>

      <div className="cp-stops">
        {sorted.map((s) => (
          <StopRow
            key={s.id}
            stop={s}
            colors={colors}
            usedColors={sorted
              .filter((other) => other.id !== s.id)
              .map((other) => other.color)}
            showValue
            showRemove={removable}
            removable={removable}
            onChange={onChange}
            onRemove={() => onRemove(s.id)}
          />
        ))}
      </div>
    </>
  );
}

export function CategoryColorMap({
  rows,
  onChange,
}: {
  rows: RepeatableRow[];
  onChange: (next: RepeatableRow[]) => void;
}) {
  const [selection, applyPreset] = usePaletteSelection();
  const colors = selection.colors.length ? selection.colors : DEFAULT_COLOR_MODE.colors;

  const updateRow = (index: number, stop: Stop) => {
    onChange(
      rows.map((row, i) =>
        i === index
          ? {
              ...row,
              label: stop.label ?? row.label,
              color: stop.color,
              opacity: stop.opacity,
            }
          : row,
      ),
    );
  };

  return (
    <div className="cp">
      <div className="cp-field">
        <PaletteSelector
          value={selection}
          onSelectPreset={(preset) => {
            applyPreset(preset);
            onChange(
              rows.map((row, i) => ({
                ...row,
                color: preset.colors[i % preset.colors.length] ?? row.color,
              })),
            );
          }}
        />
      </div>
      <div className="cp-stops">
        {rows.map((row, i) => (
          <StopRow
            key={i}
            stop={{
              id: i,
              value: 0,
              color: row.color,
              opacity: Number.isFinite(Number(row.opacity)) ? Number(row.opacity) : 100,
              label: row.label,
            }}
            colors={colors}
            usedColors={rows
              .filter((_, rowIndex) => rowIndex !== i)
              .map((other) => other.color)}
            showValue={false}
            showLabel
            showRemove
            removable={rows.length > 1}
            onChange={(stop) => updateRow(i, stop)}
            onRemove={() => onChange(rows.filter((_, j) => j !== i))}
          />
        ))}
      </div>
      <button
        type="button"
        className="cp-add"
        onClick={() =>
          onChange([
            ...rows,
            {
              min: "",
              max: "",
              color: colors[rows.length % colors.length] ?? "#73adf5",
              label: `Status ${rows.length + 1}`,
              opacity: 100,
            },
          ])
        }
      >
        <PlusIcon width={16} height={16} />
        <span>Add Another Stop</span>
      </button>
    </div>
  );
}

export default function ColorPalette({
  color,
  setColor,
  variant = "full",
  value,
  onChange,
  styles,
  valueOpacity,
  categoryField,
  restyle,
}: {
  color: string;
  setColor: (c: string) => void;
  variant?: "full" | "simple" | "swatch" | "steps";
  value?: ColorModeConfig;
  onChange?: (next: ColorModeConfig) => void;
  styles?: PaletteStyle[];
  /** Undefined: not offered. Null: offered but switched off. Falls back to the provider. */
  valueOpacity?: ValueOpacity | null;
  /** Per Category: the picker of the column the categories come from. */
  categoryField?: ReactNode;
  /** Colors that change along with the palette type, if any. */
  restyle?: (current: ColorModeConfig, next: PaletteStyle) => Partial<ColorModeConfig> | null;
}) {
  const isSimple = variant === "simple";
  const isSwatch = variant === "swatch";
  const isStepsOnly = variant === "steps";
  const isFull = !isSimple && !isSwatch && !isStepsOnly;
  const providedFade = useContext(ValueOpacityContext);
  const fade = valueOpacity !== undefined ? valueOpacity : isFull ? providedFade : undefined;
  const dataRange = useContext(DataRangeContext);
  const previewCategoryLabels = usePaletteCategories();
  const paletteEdgeCase = useContext(PaletteEdgeCaseContext);
  const [local, setLocal] = useState<ColorModeConfig>(() => asColorMode(value ?? { ...DEFAULT_COLOR_MODE, color }));
  const config = asColorMode(value ?? local);
  const commit = (patch: Partial<ColorModeConfig>) => {
    const next: ColorModeConfig = { ...config, ...patch };
    if (!value) setLocal(next);
    onChange?.(next);
    if (!onChange) {
      if (patch.color) setColor(patch.color);
      else if (next.color !== color) setColor(next.color);
    }
  };

  const domainMin = dataRange?.min;
  const domainMax = dataRange?.max;

  const [gStops, setGStops] = useState<Stop[]>(() =>
    config.style === "Gradient" && config.stops.length
      ? toUiStops(config.stops)
      : gradientStops(config.colors, config.paletteFamily, domainMin ?? 0, domainMax ?? 100),
  );
  const [sStops, setSStops] = useState<Stop[]>(() =>
    config.style === "Steps" && config.stops.length ? toUiStops(config.stops) : stepStops(config.colors, config.paletteFamily, domainMin ?? 0, domainMax ?? 100),
  );

  /** The palette the stops were built from; Per Category can move to another one and leave them be. */
  const stopsPalette = useRef(config.paletteName);

  const [ctxSelection] = usePaletteSelection();
  const paletteFamily = isStepsOnly ? ctxSelection.type : config.paletteFamily;
  const configuredPaletteColors =
    (isStepsOnly ? ctxSelection.colors : config.colors).length
      ? isStepsOnly
        ? ctxSelection.colors
        : config.colors
      : DEFAULT_COLOR_MODE.colors;
  const paletteColors = paletteEdgeCase
    ? expandPaletteToCount(
        configuredPaletteColors,
        paletteEdgeCase === "more-values" ? 10 : 3,
        paletteFamily,
      )
    : configuredPaletteColors;
  const categoryLabels = previewCategoryLabels.length
    ? Array.from(new Set(previewCategoryLabels.filter(Boolean)))
    : Array.from({ length: 6 }, (_, i) => `Category ${i + 1}`);
  const typeSet = useContext(PaletteTypeSetContext);
  const offeredStyles =
    styles ?? (["Single", "Per Category", "Gradient", "Steps"] as PaletteStyle[]);
  const typeSetStyles = offeredStyles.filter((s) => PALETTE_TYPE_SETS[typeSet].includes(s));
  const allowedStyles = typeSetStyles.length ? typeSetStyles : offeredStyles;
  const typesInRow = typeSet !== "all" && typeSetStyles.length > 0;
  const style = isStepsOnly
    ? "Steps"
    : allowedStyles.includes(config.style)
      ? config.style
      : allowedStyles[0];

  useEffect(() => {
    if (domainMin == null || domainMax == null) return;
    const current = style === "Steps" ? sStops : gStops;
    const lo = current.length ? Math.min(...current.map((s) => s.value)) : NaN;
    const hi = current.length ? Math.max(...current.map((s) => s.value)) : NaN;
    if (style === "Steps") {
      const aligned =
        Math.abs(lo - domainMin) < 1e-6 &&
        hi <= domainMax + 1e-6 &&
        !isPlaceholderStops(current);
      if (aligned) return;
      const s = (
        current.length <= 2
          ? stepStops(paletteColors, paletteFamily, domainMin, domainMax)
          : remapStopValues(current, domainMin, domainMax)
      ).map((stop, i) =>
        current[i]?.opacityPinned ? { ...stop, opacity: current[i].opacity, opacityPinned: true } : stop,
      );
      setSStops(s);
      stopsPalette.current = config.paletteName;
      commit({ style: "Steps", stops: persistable(s) });
      return;
    }
    const aligned = Math.abs(lo - domainMin) < 1e-6 && Math.abs(hi - domainMax) < 1e-6;
    if (aligned && !isPlaceholderStops(current)) return;
    const g = gradientStops(
      paletteColors,
      paletteFamily,
      domainMin,
      domainMax,
      config.distribution,
      Math.max(2, gStops.length),
    ).map((s, i) =>
      gStops[i]?.opacityPinned ? { ...s, opacity: gStops[i].opacity, opacityPinned: true } : s,
    );
    setGStops(g);
    stopsPalette.current = config.paletteName;
    commit({ stops: persistable(g) });
    // Domain identity only — stop lists are rebuilt here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domainMin, domainMax]);

  const applyPreset = (preset: PalettePreset) => {
    const min = domainMin ?? 0;
    const max = domainMax ?? 100;
    const g = gradientStops(preset.colors, preset.type, min, max, config.distribution);
    const s = stepStops(preset.colors, preset.type, min, max);
    setGStops(g);
    setSStops(s);
    stopsPalette.current = preset.name;
    const opaque = preset.colors.filter((c) => !/^#[0-9a-f]{8}$/i.test(c));
    const representativeColor =
      preset.type === "Sequential"
        ? (preset.sequentialMode === "Opacity" ? opaque[opaque.length - 1] : undefined) ?? rampColorsFor(preset.colors, 1)[0]
        : preset.colors[preset.colors.length - 1] ?? config.color;
    commit({
      paletteName: preset.name,
      paletteFamily: preset.type as PaletteFamily,
      colors: preset.colors,
      color: representativeColor,
      categoryLabels: style === "Per Category" ? categoryLabels : config.categoryLabels,
      stops: persistable(style === "Steps" ? s : g),
    });
  };
  const paletteSelection: PaletteSelection = {
    name: config.paletteName,
    type: config.paletteFamily,
    colors: paletteColors,
  };
  const distribution = DISTRIBUTION_OPTIONS.includes(config.distribution as (typeof DISTRIBUTION_OPTIONS)[number])
    ? config.distribution
    : "Linear";
  const opacity = config.opacity;
  const stops = style === "Gradient" ? gStops : sStops;
  const setStops = style === "Gradient" ? setGStops : setSStops;
  const sorted = [...stops].sort((a, b) => a.value - b.value);
  const min = domainMin ?? sorted[0]?.value ?? 0;
  const max = domainMax ?? sorted[sorted.length - 1]?.value ?? 100;
  const span = Math.max(max - min, 1e-6);

  const trackBg =
    style === "Gradient"
      ? `linear-gradient(90deg, ${sorted
          .map((s) => `${withOpacity(s.color, s.opacity)} ${(((s.value - min) / span) * 100).toFixed(1)}%`)
          .join(", ")})`
      : `linear-gradient(90deg, ${sorted
          .map((s, i) => {
            const start = ((s.value - min) / span) * 100;
            const end = i < sorted.length - 1 ? ((sorted[i + 1].value - min) / span) * 100 : 100;
            return `${withOpacity(s.color, s.opacity)} ${start.toFixed(1)}% ${end.toFixed(1)}%`;
          })
          .join(", ")})`;

  const persistStops = (list: Stop[]) => {
    commit({
      stops: persistable(list),
      color: list[list.length - 1]?.color ?? config.color,
    });
  };

  const fadeOn = fade != null;
  const fadeKey = fade ? `${fade.strength}:${fade.curve}` : String(fade);
  const stopsKey = stops.map((s) => `${s.value}:${s.opacity}:${s.opacityPinned ? 1 : 0}`).join("|");
  const fadeWasOn = useRef(fadeOn);
  useEffect(() => {
    if (fade === undefined || style === "Single" || style === "Per Category") return;
    const turnedOff = fadeWasOn.current && !fadeOn;
    fadeWasOn.current = fadeOn;
    if (!fadeOn && !turnedOff) return;
    const values = stops.map((s) => s.value);
    const updated = applyValueOpacity(
      stops,
      { min: Math.min(...values), max: Math.max(...values) },
      fade,
    );
    if (updated === stops) return;
    setStops(updated);
    persistStops(updated);
    // Recompute only when the fade or the stops change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fadeKey, stopsKey, style]);

  const updateStop = (next: Stop) => {
    setStops((list) => {
      const updated = list.map((s) =>
        s.id !== next.id
          ? s
          : fadeOn && next.opacity !== s.opacity
            ? { ...next, opacityPinned: true }
            : next,
      );
      persistStops(updated);
      return updated;
    });
  };
  const removeStop = (id: number) =>
    setStops((list) => {
      if (list.length <= 2) return list;
      let updated = list.filter((s) => s.id !== id);
      if (paletteFamily === "Sequential") updated = respreadRampStops(list, updated, paletteColors);
      if (style === "Gradient") updated = redistributeStops(updated, min, max, distribution);
      persistStops(updated);
      return updated;
    });
  const addStop = () => {
    setStops((list) => {
      const value =
        style === "Steps"
          ? [...list.map((stop) => stop.value), max]
              .sort((a, b) => a - b)
              .reduce(
                (largest, boundary, index, boundaries) => {
                  if (index === 0) return largest;
                  const start = boundaries[index - 1];
                  const gap = boundary - start;
                  return gap >= largest.gap
                    ? { gap, value: niceNum(start + gap / 2, max - min) }
                    : largest;
                },
                { gap: -1, value: niceNum(min + (max - min) / 2, max - min) },
              ).value
          : niceNum(min + (max - min) / 2, max - min);
      const assigned = paletteColorAt(
        paletteColors,
        style === "Gradient" ? Math.max(list.length - 1, 0) : list.length,
      );
      let updated: Stop[] = [
        ...list,
        {
          id: nextId(),
          value,
          color: assigned.color,
          opacity: assigned.opacity,
        },
      ];
      if (paletteFamily === "Sequential") updated = respreadRampStops(list, updated, paletteColors);
      if (style === "Gradient") updated = redistributeStops(updated, min, max, distribution);
      persistStops(updated);
      return updated;
    });
  };
  const setStyle = (next: PaletteStyle) => {
    const recolor = restyle?.(config, next);
    let [g, s] = [gStops, sStops];
    if (next !== "Per Category" && recolor?.colors && stopsPalette.current !== recolor.paletteName) {
      const family = recolor.paletteFamily ?? paletteFamily;
      g = gradientStops(recolor.colors, family, domainMin ?? 0, domainMax ?? 100, config.distribution);
      s = stepStops(recolor.colors, family, domainMin ?? 0, domainMax ?? 100);
      setGStops(g);
      setSStops(s);
      stopsPalette.current = recolor.paletteName ?? config.paletteName;
    }
    const src = next === "Steps" ? s : g;
    commit({
      ...recolor,
      style: next,
      categoryLabels: next === "Per Category" ? categoryLabels : config.categoryLabels,
      sequentialBasis:
        next === "Gradient" || next === "Steps"
          ? "Value"
          : config.sequentialBasis,
      stops: persistable(src),
    });
  };

  // A dev type set can hide the chosen type: the palette falls back to the set's first, so the asset follows.
  const hiddenStyle = isFull && typesInRow && config.style !== style;
  useEffect(() => {
    if (hiddenStyle) setStyle(style);
    // Only when the set hides the current type.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hiddenStyle, style]);

  return (
    <div className={"cp" + (isSimple || isSwatch ? " cp--simple" : "") + (isSwatch ? " cp--swatch" : "")}>
      {(isFull || isStepsOnly) && (
        <div className="cp-field">
          {!isStepsOnly && <span className="cp-label">Color palette</span>}
          <PaletteSelector value={isStepsOnly ? ctxSelection : paletteSelection} onSelectPreset={applyPreset} />
        </div>
      )}

      {isSwatch && (
        <StopRow
          stop={{ id: 0, value: min, color, opacity }}
          colors={paletteColors}
          showValue={false}
          removable={false}
          onChange={(s) => {
            setColor(colorWithOpacityPercent(s.color, s.opacity));
            commit({ color: s.color, opacity: s.opacity });
          }}
          onRemove={() => {}}
        />
      )}

      {isFull && (
        <Field label="Palette type">
          <div className={"cp-type" + (typesInRow ? " cp-type--row" : "")}>
            {(allowedStyles).map((s) => {
              const Icon =
                s === "Single"
                  ? SinglePillIcon
                  : s === "Per Category"
                    ? PerCategoryPillsIcon
                    : s === "Gradient"
                      ? GradientPillIcon
                      : StepsDotsIcon;
              const label = s === "Single" && styles ? "Solid" : s;
              return (
                <button
                  key={s}
                  type="button"
                  className={"cp-type__btn" + (style === s ? " is-active" : "")}
                  aria-pressed={style === s}
                  onClick={() => setStyle(s)}
                >
                  <span>{label}</span>
                  <Icon className="cp-type__icon" />
                </button>
              );
            })}
          </div>
        </Field>
      )}

      {((isFull && style === "Single") || isSimple) && (
        <StopRow
          stop={{ id: 0, value: min, color: config.color || color, opacity }}
          colors={paletteColors}
          showValue={false}
          removable={false}
          onChange={(s) => {
            commit({ color: s.color, opacity: s.opacity });
            if (!onChange) setColor(isSimple ? colorWithOpacityPercent(s.color, s.opacity) : s.color);
          }}
          onRemove={() => {}}
        />
      )}

      {isFull && style === "Per Category" && categoryField}

      {isFull && style === "Per Category" && (
        <Field label="Category values">
          <div className="cp-category-colors">
            {categoryLabels.map((label, index) => {
              const storedColor = config.categoryColors[label];
              const assigned = paletteColorAt(paletteColors, index);
              const categoryColor = storedColor
                ? stripHexAlpha(storedColor)
                : assigned.color;
              const categoryOpacity =
                config.categoryOpacities[index] ??
                (storedColor ? opacityPercentFromColor(storedColor) : assigned.opacity);
              return (
                <div className="cp-category-color" key={label}>
                  <span className="cp-category-color__label" title={label}>
                    {label}
                  </span>
                  <StopRow
                    stop={{
                      id: index,
                      value: index,
                      color: categoryColor,
                      opacity: categoryOpacity,
                    }}
                    colors={paletteColors}
                    usedColors={categoryLabels.flatMap(
                      (otherLabel, otherIndex) =>
                        otherIndex === index
                          ? []
                          : [
                              config.categoryColors[otherLabel] ??
                                colorWithOpacityPercent(
                                  paletteColorAt(paletteColors, otherIndex).color,
                                  config.categoryOpacities[otherIndex] ??
                                    paletteColorAt(paletteColors, otherIndex).opacity,
                                ),
                            ],
                    )}
                    showValue={false}
                    removable={false}
                    onChange={(nextStop) => {
                      const categoryOpacities = [...config.categoryOpacities];
                      categoryOpacities[index] = nextStop.opacity;
                      commit({
                        categoryLabels,
                        categoryColors: {
                          ...config.categoryColors,
                          [label]: nextStop.color,
                        },
                        categoryOpacities,
                      });
                    }}
                    onRemove={() => {}}
                  />
                </div>
              );
            })}
          </div>
        </Field>
      )}

      {isFull && style === "Gradient" && (
        <>
          <Field label="Distribution">
            <Dropdown
              value={distribution}
              onChange={(v) => {
                const next = redistributeStops(sorted, min, max, v);
                setGStops(next);
                commit({ distribution: v, stops: persistable(next) });
              }}
              options={DISTRIBUTION_OPTIONS.map((o) => ({ value: o, label: o }))}
            />
          </Field>
          <Field label="Reverse direction" inline>
            <span
              role="switch"
              aria-checked={Boolean(config.gradientReverse)}
              className={"ia-mini-switch" + (config.gradientReverse ? " on" : "")}
              onClick={() => commit({ gradientReverse: !config.gradientReverse })}
            />
          </Field>
          <DataRangeEditor
            sorted={sorted}
            colors={paletteColors}
            min={min}
            max={max}
            span={span}
            trackBg={trackBg}
            removable={stops.length > 2}
            onChange={updateStop}
            onRemove={removeStop}
          />
          <button type="button" className="cp-add" onClick={addStop}>
            <PlusIcon width={16} height={16} />
            <span>Add Another Stop</span>
          </button>
        </>
      )}

      {((isFull && style === "Steps") || isStepsOnly) && (
        <>
          <DataRangeEditor
            sorted={sorted}
            colors={paletteColors}
            min={min}
            max={max}
            span={span}
            trackBg={trackBg}
            stepsStyle
            removable={stops.length > 2}
            onChange={updateStop}
            onRemove={removeStop}
          />
          <button type="button" className="cp-add" onClick={addStop}>
            <PlusIcon width={16} height={16} />
            <span>Add Another Stop</span>
          </button>
        </>
      )}
    </div>
  );
}
