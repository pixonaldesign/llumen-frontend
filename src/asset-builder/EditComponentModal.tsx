import { ASSET_BASE } from "./host";
import {
  lazy,
  Suspense,
  useState,
  useRef,
  useCallback,
  useLayoutEffect,
  useEffect,
  useMemo,
} from "react";
import {
  CheckCircle,
  Info,
  Play,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  CloseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  SearchIcon,
  ChevronDownIcon,
} from "./icons";
import { charts } from "./chartModel";
import type { Opt } from "./chartModel";
import {
  fieldsForVisual,
  isFeatureTabOn,
  isFieldVisible,
  isTabVisible,
  settingsNavSections,
  subCategoriesForVisual,
  withConditionalRequired,
} from "./visualSettingsCatalog";
import ChartPreview from "./ChartPreview";
import { liveMapScene, type LiveMapScene } from "./liveMapScene";
import { migrateFillPatternConfig } from "./fillPatternSettings";
import DataSourceQueryPreview from "./DataSourceQueryPreview";
import DataSourceDataProfile from "./DataSourceDataProfile";
import HighlightedSourceSql from "./HighlightedSourceSql";
import { ColorPaletteProvider } from "./ColorPalette";
import { MAP_SEQUENTIAL_MODES, SEQUENTIAL_MODES, type PaletteCardinalityEdgeCase, type PaletteTypeSet } from "./colorPaletteModel";
import { getSettingsTabIcon } from "./visualIcons";
import { derivePreviewSeries, mapMeasureColumn, mappedMeasureColumn } from "./derivePreviewSeries";
import { heatmapSettings, valueFade } from "./heatmapSettings";
import { waterSurfaceSettings } from "./waterSurfaceSettings";
import {
  FieldDatasetContext,
  MOCK_DATASET,
  numericExtent,
  numericPercentileExtent,
} from "./mockDataset";
import { CATEGORY_KEY, useMapDummyData } from "./mapDummyData";
import {
  asColorMode,
  expandPaletteToCount,
} from "./previewTheme";
import DataSourceStep, { type DataSourceSummary } from "./DataSourceStep";
import FiltersStep from "./FiltersStep";
import DeepDiveStep from "./DeepDiveStep";
import AccessStep from "./AccessStep";
import GeneralInfoStep, { type GeneralInfo } from "./GeneralInfoStep";
import VisualTypePicker from "./VisualTypePicker";
import SelectedVisualBar from "./SelectedVisualBar";
import { visualTypeByChartId, visualTypeById } from "./visualCatalog";
import type { VisualType } from "./visualCatalog";
import {
  type Config,
  defaultFor,
  isPaletteField,
  isUntouchedPlumePalette,
  isValueFilled,
  keyOf,
  LEGACY_SETTING_KEYS,
  sectionHasErrors,
  categoryKeyOf,
  hasStartingColors,
  isSeedPalette,
  seededPalette,
  storeKeyOf,
  waterSurfaceModeDefault,
  withPaletteCardinalityEdgeCase,
} from "./settingValues";
import { FlagsSettings } from "./FlagSettings";
import { AssetInformationModal, type PreviewSize } from "./AssetInformationModal";
import { GroupCard, HoverTip } from "./FieldControls";

const LazyLiveMapStage = lazy(() =>
  import("./LiveMapStage").then((m) => ({ default: m.LiveMapStage })),
);

function LiveMapPreview({ scene }: { scene: LiveMapScene }) {
  return (
    <Suspense fallback={<div className="live-map-stage live-map-stage--empty">Loading map…</div>}>
      <LazyLiveMapStage scene={scene} />
    </Suspense>
  );
}

/** Settings the user changed; a palette still on its starting look counts as untouched. */
function liveMapExplicit(config: Record<string, unknown>, visualId: string): Record<string, unknown> {
  const paletteField = fieldsForVisual(visualId).find(isPaletteField);
  if (!paletteField) return config;
  const key = keyOf(paletteField);
  if (config[key] === undefined) return config;
  const untouched =
    visualId === "heatmap"
      ? // Its stops are the colors on the map, so they count too.
        JSON.stringify(config[key]) === JSON.stringify(seededPalette(paletteField, visualId))
      : isSeedPalette(paletteField, visualId, config[key]);
  if (!untouched) return config;
  const rest = { ...config };
  delete rest[key];
  return rest;
}

type VizPhase = "picker" | "settings";

type PreviewMode = "asset" | "data" | "source";
type DataPreviewMode = "results" | "profile";

function PreviewModeToggle({
  value,
  onChange,
}: {
  value: PreviewMode;
  onChange: (mode: PreviewMode) => void;
}) {
  return (
    <div className="ia-toggle-group preview__asset-mode-toggle" role="tablist" aria-label="Preview mode">
      {(["asset", "data"] as PreviewMode[]).map((mode) => (
        <button
          key={mode}
          type="button"
          role="tab"
          aria-selected={value === mode}
          className={"ia-toggle-group__item" + (value === mode ? " is-active" : "")}
          onClick={() => onChange(mode)}
        >
          {mode[0].toUpperCase() + mode.slice(1)}
        </button>
      ))}
    </div>
  );
}

type WizardStepId =
  | "data-source"
  | "viz-mapping"
  | "filters"
  | "deep-dive"
  | "access"
  | "general-info";

const FILTERS_STEP_ENABLED = false;

const ALL_WIZARD_STEPS: { id: WizardStepId; label: string }[] = [
  { id: "data-source", label: "Source" },
  { id: "viz-mapping", label: "Visualization & Mapping" },
  { id: "filters", label: "Filters" },
  { id: "deep-dive", label: "Deep Dive" },
  { id: "access", label: "Access" },
  { id: "general-info", label: "General Info" },
];

const WIZARD_STEPS = ALL_WIZARD_STEPS.filter(
  (step) => FILTERS_STEP_ENABLED || step.id !== "filters",
);

type WizardStepperDesign = "rail" | "legacy";

/** Set to "legacy" to restore the numbered stepper with the travelling bottom light. */
const WIZARD_STEPPER_DESIGN = "rail" as WizardStepperDesign;
const legacyStepper = WIZARD_STEPPER_DESIGN === "legacy";

type WizardStepState = "disabled" | "active" | "selected";

function wizardStepState(index: number, currentStep: number, maxUnlockedStep: number): WizardStepState {
  if (index > maxUnlockedStep) return "disabled";
  if (index === currentStep) return "selected";
  return "active";
}

const TAB_STATUS_INCOMPLETE = "There are required fields that are empty";
const TAB_STATUS_COMPLETE = "All required fields are filled";

/* ---------- modal ---------- */
export default function EditComponentModal({
  onClose,
  componentName,
  componentCategory,
  startAtVisualPicker = false,
  creating = false,
}: {
  onClose?: () => void;
  componentName?: string;
  componentCategory?: string;
  startAtVisualPicker?: boolean;
  creating?: boolean;
}) {
  const [activeChart, setActiveChart] = useState("bar");
  const [selectedVisualId, setSelectedVisualId] = useState<string | null>(
    startAtVisualPicker ? null : "vertical-bar",
  );
  const [vizPhase, setVizPhase] = useState<VizPhase>(startAtVisualPicker ? "picker" : "settings");
  const [activeSubCategory, setActiveSubCategory] = useState("Mapping");
  const [currentStep, setCurrentStep] = useState(startAtVisualPicker ? 0 : 1);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(startAtVisualPicker ? 0 : 1);
  const [completedStepIds, setCompletedStepIds] = useState<Set<WizardStepId>>(
    () => new Set(),
  );
  const [query, setQuery] = useState("");
  const [advancedSettingsOpen, setAdvancedSettingsOpen] = useState(false);
  const [devMenuOpen, setDevMenuOpen] = useState(false);
  const [paletteEdgeCase, setPaletteEdgeCase] =
    useState<PaletteCardinalityEdgeCase>(null);
  const [paletteTypeSet, setPaletteTypeSet] = useState<PaletteTypeSet>("all");
  const devMenuRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<PreviewSize>("medium");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("asset");
  const [dataPreviewMode, setDataPreviewMode] = useState<DataPreviewMode>("results");
  const [storedConfig, setConfig] = useState<Config>({});
  // Saved configs may still carry the old fill-pattern names; every read sees them migrated.
  const config = useMemo(() => migrateFillPatternConfig(storedConfig), [storedConfig]);
  const [dataSourceConfigured, setDataSourceConfigured] = useState(false);
  const [dataSourceTypeSelected, setDataSourceTypeSelected] = useState(false);
  const [selectedDatabaseId, setSelectedDatabaseId] = useState<string | null>(null);
  const [dataSourceSummary, setDataSourceSummary] =
    useState<DataSourceSummary | null>(null);
  const [dataSourceQuery, setDataSourceQuery] = useState("");
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [deepDiveHasTabs, setDeepDiveHasTabs] = useState(false);
  const [deepDivePreviewOpen, setDeepDivePreviewOpen] = useState(false);
  const [assetInfoOpen, setAssetInfoOpen] = useState(false);
  const [generalInfo, setGeneralInfo] = useState<GeneralInfo>({
    name: componentName ?? "",
    description: "",
    insight: "",
    aiContext: "",
    location: [],
    tags: [],
    updateFrequency: "",
    customUpdateFrequency: "",
    scheduleAutoRefresh: false,
    category: componentCategory ?? "",
  });

  const chart = charts[activeChart];
  const selectedVisual = selectedVisualId ? visualTypeById(selectedVisualId) : null;
  const displayVisual = selectedVisual ?? visualTypeByChartId(activeChart);
  const displayVisualId = displayVisual?.id ?? "vertical-bar";

  const baseVisualFields = useMemo(() => fieldsForVisual(displayVisualId), [displayVisualId]);
  const subCategories = useMemo(() => subCategoriesForVisual(displayVisualId), [displayVisualId]);
  useEffect(() => {
    const fieldKeys = baseVisualFields.filter((field) => field.type === "field").map(keyOf);
    setConfig((current) => {
      if (!fieldKeys.some((key) => key in current)) return current;
      const next = { ...current };
      fieldKeys.forEach((key) => delete next[key]);
      return next;
    });
  }, [baseVisualFields]);

  useEffect(() => {
    const mapped =
      activeSubCategory === "Area styling" || activeSubCategory === "Area Styling"
        ? "Colors"
        : activeSubCategory;
    if (mapped !== activeSubCategory && subCategories.includes(mapped)) {
      setActiveSubCategory(mapped);
      return;
    }
    if (!subCategories.includes(activeSubCategory)) {
      setActiveSubCategory(subCategories[0] ?? "Mapping");
    }
  }, [displayVisualId, subCategories, activeSubCategory]);

  useEffect(() => {
    let handledOnKeyDown = false;
    const isAdvancedShortcut = (e: KeyboardEvent) => {
      const isO = e.code === "KeyO" || e.key === "o" || e.key === "O" || e.key === "\u000f";
      if (!isO) return false;
      const cmd = e.metaKey || e.getModifierState("Meta");
      const ctrl = e.ctrlKey || e.getModifierState("Control");
      return cmd && ctrl;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isAdvancedShortcut(e) || e.repeat) return;
      e.preventDefault();
      e.stopPropagation();
      handledOnKeyDown = true;
      setAdvancedSettingsOpen((open) => !open);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const isO = e.code === "KeyO" || e.key === "o" || e.key === "O" || e.key === "\u000f";
      if (!isO) return;
      if (handledOnKeyDown) {
        handledOnKeyDown = false;
        return;
      }
      if (!isAdvancedShortcut(e)) return;
      e.preventDefault();
      e.stopPropagation();
      setAdvancedSettingsOpen((open) => !open);
    };
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("keyup", onKeyUp, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("keyup", onKeyUp, true);
    };
  }, []);

  useEffect(() => {
    if (!devMenuOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (devMenuRef.current?.contains(target)) return;
      setDevMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDevMenuOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [devMenuOpen]);

  const getVal = (o: Opt) => {
    const currentKey = storeKeyOf(o, displayVisualId);
    const legacyKey = LEGACY_SETTING_KEYS[currentKey];
    const v = config[currentKey] ?? (legacyKey !== undefined ? config[legacyKey] : undefined);
    // Categories always come from some column, so this field is never empty.
    const alwaysFilled = o.type === "field" && (o.level === "required" || keyOf(o) === CATEGORY_KEY);
    if (alwaysFilled && !isValueFilled(o, v)) {
      return defaultFor(o, displayVisualId);
    }
    const modeDefault = waterSurfaceModeDefault(displayVisualId, config["Surface Style::Mode"], o);
    if (v === undefined || (o.group === "Color" && o.name === "Palette" && isUntouchedPlumePalette(v))) {
      return modeDefault !== undefined ? modeDefault : defaultFor(o, displayVisualId);
    }
    return v;
  };
  const setVal = (o: Opt, v: unknown) =>
    setConfig((c) => {
      const storeKey = storeKeyOf(o, displayVisualId);
      const next: Config = { ...c, [storeKey]: v };
      const palette = baseVisualFields.find(isPaletteField);
      if (!palette) return next;
      const paletteKey = keyOf(palette);
      if (storeKey === categoryKeyOf(displayVisualId) && c[paletteKey] !== undefined) {
        // These follow the old column's order, so they would land on the wrong categories.
        next[paletteKey] = { ...asColorMode(c[paletteKey]), categoryLabels: [], categoryOpacities: [] };
      }
      return next;
    });
  const visualFields = useMemo(
    () =>
      withConditionalRequired(baseVisualFields, (group, name) => {
        const field = baseVisualFields.find((o) => o.group === group && o.name === name);
        return field ? getVal(field) : "";
      }),
    // getVal is rebuilt every render but only reads config and displayVisualId.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [baseVisualFields, config, displayVisualId],
  );

  const cfg = (group: string, name: string, fallback: unknown) => {
    if (group === "__dev" && name === "Palette edge case") {
      return paletteEdgeCase ?? fallback;
    }
    const field = visualFields.find((o) => o.group === group && o.name === name);
    const configured = field
      ? getVal(field)
      : config[`${group}::${name}`] ?? fallback;
    if (
      paletteEdgeCase &&
      name === "Palette" &&
      (group === "Colors" || group === "Color")
    ) {
      const mode = asColorMode(configured);
      const visualValueCount =
        paletteEdgeCase === "more-values" ? 10 : 3;
      const colors = expandPaletteToCount(
        mode.colors,
        visualValueCount,
        mode.paletteFamily,
      );
      const orderedStops = [...mode.stops].sort(
        (first, second) => first.value - second.value,
      );
      const stopMin = orderedStops[0]?.value ?? 0;
      const stopMax =
        orderedStops[orderedStops.length - 1]?.value ?? 100;
      const stops =
        mode.style === "Gradient" || mode.style === "Steps"
          ? colors.map((color, index) => ({
              value:
                stopMin +
                (index / Math.max(colors.length - 1, 1)) *
                  (stopMax - stopMin),
              color,
              opacity: mode.opacity,
            }))
          : mode.stops;
      return {
        ...mode,
        colors,
        stops,
        categoryLabels: Array.from(
          { length: visualValueCount },
          (_, index) => `Category ${index + 1}`,
        ),
      };
    }
    return configured;
  };

  const mapDummy = useMapDummyData(
    displayVisualId,
    displayVisualId === "water-surfaces" ? waterSurfaceSettings(cfg).mode : null,
  );

  const getValByKey = (group: string, name: string) => {
    const field = visualFields.find((o) => o.group === group && o.name === name);
    if (!field) return "";
    return getVal(field);
  };

  const navSections = settingsNavSections(displayVisualId, getValByKey);
  const visibleTabsKey = navSections.flatMap((section) => section.tabs).join("\n");

  useEffect(() => {
    const visibleTabs = visibleTabsKey.split("\n");
    if (subCategories.includes(activeSubCategory) && !visibleTabs.includes(activeSubCategory)) {
      setActiveSubCategory(visibleTabs[0] ?? "Mapping");
    }
  }, [visibleTabsKey, subCategories, activeSubCategory]);

  const normalizedSettingsQuery = query.trim().toLowerCase();
  const searchingVisualSettings = normalizedSettingsQuery.length > 0;
  const tabFields = visualFields.filter((o) => o.group === activeSubCategory);
  const settingsSearchResults = searchingVisualSettings
    ? visualFields.filter(
        (o) =>
          (o.level !== "advanced" || advancedSettingsOpen) &&
          isFieldVisible(o, getValByKey) &&
          isTabVisible(displayVisualId, o.group, getValByKey) &&
          `${o.group} ${o.name} ${o.desc}`.toLowerCase().includes(normalizedSettingsQuery),
      )
    : [];

  const mappingFields = visualFields.filter((o) => o.group === "Mapping");

  const resolvedConfig = useMemo(() => {
    const next: Config = { ...config };
    for (const o of visualFields) {
      const k = keyOf(o);
      if (
        next[k] === undefined ||
        (o.type === "field" && o.level === "required" && !isValueFilled(o, next[k]))
      ) {
        next[k] = defaultFor(o, displayVisualId);
      }
    }
    if (next[CATEGORY_KEY] !== undefined) next[CATEGORY_KEY] = next[categoryKeyOf(displayVisualId)];
    return next;
  }, [config, visualFields, displayVisualId]);

  const previewSeries = useMemo(
    () =>
      withPaletteCardinalityEdgeCase(
        derivePreviewSeries({
          visualId: displayVisualId,
          chartId: activeChart,
          config: resolvedConfig,
          title: generalInfo.name,
          insight: generalInfo.insight || generalInfo.description,
          dataset: mapDummy?.dataset,
          geo: mapDummy?.geo,
        }),
        paletteEdgeCase,
      ),
    [
      mapDummy,
      displayVisualId,
      activeChart,
      resolvedConfig,
      generalInfo.name,
      generalInfo.description,
      generalInfo.insight,
      paletteEdgeCase,
    ],
  );

  const paletteCategoryLabels = useMemo(() => {
    // An arc's ends are places, not categories, so arcs read theirs from the rows.
    const arcRows = mapDummy?.geo.arc ? mapDummy.dataset.rows : null;
    const picked = String(resolvedConfig[CATEGORY_KEY] ?? "");
    const arcCategory = arcRows?.[0] && picked in arcRows[0] ? picked : (mapDummy?.geo.category ?? "");
    const candidates = arcRows
      ? arcRows.map((row) => row[arcCategory])
      : previewSeries.groups?.length
      ? previewSeries.groups.map((group) => group.name)
      : previewSeries.mapPoints?.some((point) => point.category)
        ? previewSeries.mapPoints.map((point) => point.category)
        : previewSeries.polar?.some((point) => point.colorCategory || point.direction)
          ? previewSeries.polar.map((point) => point.colorCategory || point.direction)
          : previewSeries.scatterPoints?.some((point) => point.category)
            ? previewSeries.scatterPoints.map((point) => point.category ?? "")
            : previewSeries.colorCategories?.length
              ? previewSeries.colorCategories
              : previewSeries.labels?.length
                ? previewSeries.labels
                : previewSeries.ranges?.length
                  ? previewSeries.ranges.map((range) => range.label)
                  : previewSeries.availability?.length
                    ? previewSeries.availability.map((row) => row.label)
                    : previewSeries.kpiTiles?.length
                      ? previewSeries.kpiTiles.map((tile) => tile.status)
                      : previewSeries.markTips?.map((tip) => tip.category) ?? [];
    return Array.from(
      new Set(candidates.map((candidate) => String(candidate).trim()).filter(Boolean)),
    );
  }, [previewSeries, mapDummy, resolvedConfig]);

  const isHeatmap = displayVisualId === "heatmap";
  const isWaterSurfaces = displayVisualId === "water-surfaces";
  const isMapLayer = visualTypeById(displayVisualId)?.category === "map-layer";
  const waterMode = isWaterSurfaces ? waterSurfaceSettings(cfg).mode : null;
  const clipOutliers =
    (isHeatmap && heatmapSettings(cfg).clipOutliers) ||
    (isWaterSurfaces && waterMode !== "Spill" && waterSurfaceSettings(cfg).clipOutliers);
  const colorDataRange = useMemo(() => {
    const measure = mapDummy
      ? mapMeasureColumn(resolvedConfig, mapDummy.dataset, mapDummy.geo)
      : mappedMeasureColumn(resolvedConfig);
    return clipOutliers
      ? numericPercentileExtent(measure, 10, 99, mapDummy?.dataset)
      : numericExtent(measure, mapDummy?.dataset);
  }, [resolvedConfig, clipOutliers, mapDummy]);
  const liveScene = liveMapScene(displayVisualId, cfg, liveMapExplicit(config, displayVisualId), {
    table: mapDummy,
    categories: paletteCategoryLabels,
    range: colorDataRange,
  });
  const fadeSetting = isMapLayer && waterMode !== "Spill" ? valueFade(cfg) : undefined;
  const fadeKey = fadeSetting ? `${fadeSetting.strength}:${fadeSetting.curve}` : String(fadeSetting);
  const valueOpacity = useMemo(
    () => fadeSetting,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fadeKey],
  );

  const goNext = () => {
    if (currentStep >= WIZARD_STEPS.length - 1) return;
    const completedStepId = WIZARD_STEPS[currentStep]?.id;
    if (completedStepId) {
      setCompletedStepIds((current) => {
        const next = new Set(current);
        next.add(completedStepId);
        return next;
      });
    }
    const next = currentStep + 1;
    setCurrentStep(next);
    setMaxUnlockedStep((m) => Math.max(m, next));
  };

  const goPrev = () => {
    if (currentStep <= 0) return;
    setCurrentStep(currentStep - 1);
  };

  const handlePrev = () => {
    if (isVizStep && vizPhase === "settings") {
      setSelectedVisualId(null);
      setVizPhase("picker");
      return;
    }
    goPrev();
  };

  const handleNext = () => {
    if (isDataSourceStep && (!dataSourceConfigured || dataSourceLoading)) {
      return;
    }
    if (WIZARD_STEPS[currentStep]?.id === "general-info") {
      if (generalInfoIncomplete) {
        return;
      }
      onClose?.();
      return;
    }
    if (isVizStep && vizPhase === "settings" && sectionHasErrors(mappingFields, getVal, visualFields)) {
      return;
    }
    goNext();
  };

  /** Which visual each palette setting was last seeded for. */
  const paletteSeedRef = useRef<Record<string, string>>({});
  const selectVisual = (visual: VisualType) => {
    const paletteField = fieldsForVisual(visual.id).find(isPaletteField);
    if (paletteField) {
      const paletteKey = keyOf(paletteField);
      const seededFor = paletteSeedRef.current[paletteKey];
      const seededField = seededFor ? fieldsForVisual(seededFor).find(isPaletteField) : undefined;
      paletteSeedRef.current[paletteKey] = visual.id;
      setConfig((current) => {
        const chosen = current[paletteKey];
        // A palette the user picked follows them to the next visual; a starting one does not.
        const untouched =
          chosen === undefined ||
          (visualTypeById(seededFor ?? "")?.category === "map-layer" && hasStartingColors(chosen)) ||
          (seededFor && seededField && isSeedPalette(seededField, seededFor, chosen));
        return {
          ...current,
          // Each map layer has its own table, so the last one's category column does not carry over.
          [CATEGORY_KEY]: seededFor === visual.id ? current[CATEGORY_KEY] : undefined,
          [paletteKey]: seededPalette(paletteField, visual.id, untouched ? undefined : chosen),
        };
      });
    }
    setSelectedVisualId(visual.id);
    setActiveChart(visual.chartId);
    setActiveSubCategory("Mapping");
    setQuery("");
    setVizPhase("settings");
  };

  const returnToVisualPicker = () => {
    setSelectedVisualId(null);
    setVizPhase("picker");
  };

  const selectStep = (index: number) => {
    if (index > maxUnlockedStep) return;
    setCurrentStep(index);
  };

  const wizardStepId = WIZARD_STEPS[currentStep]?.id ?? "viz-mapping";
  const isDataSourceStep = wizardStepId === "data-source";
  const isVizStep = wizardStepId === "viz-mapping";
  const isFiltersStep = wizardStepId === "filters";
  const isDeepDiveStep = wizardStepId === "deep-dive";
  const isAccessStep = wizardStepId === "access";
  const isGeneralInfoStep = wizardStepId === "general-info";
  const isDataSourcePicker = isDataSourceStep && !dataSourceTypeSelected;
  const isPreviewVizOnly = isDeepDiveStep || isAccessStep || isGeneralInfoStep;
  const isVizPicker = isVizStep && vizPhase === "picker";
  const isVizSettings = isVizStep && vizPhase === "settings";
  const mappingIncomplete = sectionHasErrors(mappingFields, getVal, visualFields);
  const hasCompletedVisual =
    vizPhase === "settings" && Boolean(selectedVisualId) && !mappingIncomplete;
  /** A map visual previews its own table; everything else shares the query's rows. */
  const sampleDataset = isDataSourceStep && !hasCompletedVisual ? null : (mapDummy?.dataset ?? null);
  const rowCount = (sampleDataset?.rows.length ?? 1467).toLocaleString("en-US");
  const generalInfoIncomplete =
    !generalInfo.name.trim() ||
    !generalInfo.description.trim() ||
    generalInfo.tags.length === 0;

  useEffect(() => {
    if (!dataSourceConfigured || dataSourceLoading) return;
    const visualizationStep = WIZARD_STEPS.findIndex((step) => step.id === "viz-mapping");
    setMaxUnlockedStep((current) => Math.max(current, visualizationStep));
  }, [dataSourceConfigured, dataSourceLoading]);

  useEffect(() => {
    if (!isVizSettings || !selectedVisualId || mappingIncomplete) return;
    setMaxUnlockedStep(WIZARD_STEPS.length - 1);
  }, [isVizSettings, mappingIncomplete, selectedVisualId]);

  useEffect(() => {
    if (!isDataSourceStep || !hasCompletedVisual) return;
    setPreviewMode("asset");
  }, [hasCompletedVisual, isDataSourceStep]);

  const nextDisabled =
    (isDataSourceStep && (!dataSourceConfigured || dataSourceLoading)) ||
    isVizPicker ||
    (isVizSettings && mappingIncomplete) ||
    (isGeneralInfoStep && generalInfoIncomplete) ||
    currentStep >= WIZARD_STEPS.length;
  const displayVisualLabel = displayVisual?.label ?? chart.name;
  const displayVisualCategory = displayVisual?.category ?? "chart";
  const showChartPreview = !isDataSourceStep && !isVizPicker;
  const liveMapFillsPreview =
    liveScene !== null &&
    !(isDeepDiveStep && deepDiveHasTabs) &&
    (isDataSourceStep
      ? hasCompletedVisual && previewMode === "asset"
      : showChartPreview && (previewMode === "asset" || isPreviewVizOnly));

  const stepperRef = useRef<HTMLElement>(null);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [stepGlow, setStepGlow] = useState({ x: 0, width: 0 });

  const updateStepGlow = useCallback(() => {
    const stepper = stepperRef.current;
    const step = stepRefs.current[currentStep];
    if (!stepper || !step) return;
    const stepperRect = stepper.getBoundingClientRect();
    const stepRect = step.getBoundingClientRect();
    setStepGlow({
      x: stepRect.left - stepperRect.left,
      width: stepRect.width,
    });
  }, [currentStep]);

  useLayoutEffect(() => {
    updateStepGlow();
    const stepper = stepperRef.current;
    if (!stepper) return;
    const ro = new ResizeObserver(updateStepGlow);
    ro.observe(stepper);
    window.addEventListener("resize", updateStepGlow);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateStepGlow);
    };
  }, [updateStepGlow]);

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <FieldDatasetContext.Provider value={mapDummy?.dataset ?? MOCK_DATASET}>
      <ColorPaletteProvider
        dataRange={colorDataRange}
        categoryLabels={paletteCategoryLabels}
        edgeCase={paletteEdgeCase}
        typeSet={paletteTypeSet}
        sequentialModes={isMapLayer ? MAP_SEQUENTIAL_MODES : SEQUENTIAL_MODES}
        valueOpacity={valueOpacity}
      >
      <div className="modal">
        {/* Header */}
        <header className="modal__header">
          <div className="modal__heading">
            <h2 className="modal__title">{creating ? "Create Asset" : "Edit Asset"}</h2>
            {(generalInfo.name || generalInfo.category) && (
              <p className="modal__subtitle">
                {[generalInfo.name, generalInfo.category].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <div className="modal__header-actions">
            <div className="modal__dev-menu-wrap" ref={devMenuRef}>
              <button
                type="button"
                className={
                  "modal__dev-hint" +
                  (advancedSettingsOpen ? " is-on" : "") +
                  (devMenuOpen ? " is-open" : "")
                }
                aria-haspopup="menu"
                aria-expanded={devMenuOpen}
                onClick={() => setDevMenuOpen((open) => !open)}
              >
                <span>For Dev only</span>
                <ChevronDownIcon width={16} height={16} aria-hidden="true" />
              </button>
              {devMenuOpen && (
                <div className="modal__dev-menu cp-picker-menu" role="menu">
                  <div className="dropdown-menu__inner">
                    <span className="modal__dev-menu-label">Developer options</span>
                    <button
                      type="button"
                      className="modal__dev-menu-option"
                      role="menuitemcheckbox"
                      aria-checked={advancedSettingsOpen}
                      onClick={() => setAdvancedSettingsOpen((open) => !open)}
                    >
                      <span className="modal__dev-menu-copy">
                        <strong>Advanced settings</strong>
                        <small>
                          Show advanced visual controls
                          <kbd>Cmd + Ctrl + O</kbd>
                        </small>
                      </span>
                      <span
                        className={"ia-mini-switch" + (advancedSettingsOpen ? " on" : "")}
                        aria-hidden="true"
                      />
                    </button>
                    <span className="modal__dev-menu-separator" />
                    <span className="modal__dev-menu-label">Palette edge cases</span>
                    {[
                      {
                        id: "more-values" as const,
                        title: "More values than colors",
                        description: "10 visual values · expand palette as needed",
                      },
                      {
                        id: "fewer-values" as const,
                        title: "Fewer values than colors",
                        description: "3 visual values · preserve extra colors",
                      },
                    ].map((option) => {
                      const active = paletteEdgeCase === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          className={
                            "modal__dev-menu-option" +
                            (active ? " is-active" : "")
                          }
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() =>
                            setPaletteEdgeCase((current) =>
                              current === option.id ? null : option.id,
                            )
                          }
                        >
                          <span className="modal__dev-menu-copy">
                            <strong>{option.title}</strong>
                            <small>{option.description}</small>
                          </span>
                          <span
                            className={
                              "modal__dev-menu-radio" +
                              (active ? " is-on" : "")
                            }
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                    <span className="modal__dev-menu-separator" />
                    <span className="modal__dev-menu-label">Palette types</span>
                    {[
                      {
                        id: "all" as const,
                        title: "All four types",
                        description: "Single · Per Category · Gradient · Steps",
                      },
                      {
                        id: "no-category" as const,
                        title: "Without Per Category",
                        description: "Single · Gradient · Steps in one row",
                      },
                      {
                        id: "category-steps" as const,
                        title: "Per Category and Steps",
                        description: "Both types in one row",
                      },
                    ].map((option) => {
                      const active = paletteTypeSet === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          className={
                            "modal__dev-menu-option" +
                            (active ? " is-active" : "")
                          }
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => setPaletteTypeSet(option.id)}
                        >
                          <span className="modal__dev-menu-copy">
                            <strong>{option.title}</strong>
                            <small>{option.description}</small>
                          </span>
                          <span
                            className={
                              "modal__dev-menu-radio" +
                              (active ? " is-on" : "")
                            }
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <button className="icon-btn" aria-label="Close" onClick={onClose}>
              <CloseIcon width={18} height={18} />
            </button>
          </div>
        </header>

        <nav
          ref={stepperRef}
          className={"wizard-stepper wizard-stepper--" + WIZARD_STEPPER_DESIGN}
          aria-label="Asset setup steps"
        >
          {legacyStepper && (
            <div
              className="wizard-stepper__glow"
              aria-hidden="true"
              style={{
                transform: `translate(${stepGlow.x}px, 50%)`,
                width: stepGlow.width,
              }}
            >
              <div className="wizard-stepper__glow-bloom" />
            </div>
          )}
          {WIZARD_STEPS.map((step, i) => {
            const state = wizardStepState(i, currentStep, maxUnlockedStep);
            const complete =
              step.id === "data-source"
                ? dataSourceConfigured && !dataSourceLoading
                : step.id === "viz-mapping"
                  ? hasCompletedVisual
                  : step.id === "general-info"
                    ? !generalInfoIncomplete
                    : completedStepIds.has(step.id);
            return (
              <div key={step.id} className="wizard-stepper__slot">
                {legacyStepper && i > 0 && (
                  <span className="wizard-stepper__sep" aria-hidden="true">
                    <ArrowRightIcon width={14} height={14} />
                  </span>
                )}
                <button
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                  type="button"
                  className={
                    "wizard-step wizard-step--" +
                    state +
                    (complete ? " wizard-step--complete" : "")
                  }
                  disabled={state === "disabled"}
                  aria-current={state === "selected" ? "step" : undefined}
                  onClick={() => selectStep(i)}
                >
                  <span className="wizard-step__marker">
                    {legacyStepper ? (
                      i + 1
                    ) : (
                      <span className="wizard-step__dot" aria-hidden="true" />
                    )}
                  </span>
                  <span className="wizard-step__label">{step.label}</span>
                </button>
              </div>
            );
          })}
        </nav>

        <div
          className={
            "modal__body" +
            (isVizPicker ? " modal__body--viz-picker" : "") +
            (isDataSourcePicker ? " modal__body--single-pane" : "")
          }
        >
          <section className={"settings" + (isVizPicker ? " settings--viz-picker" : "")}>
            <div className="data-source-step-host" hidden={!isDataSourceStep}>
              <DataSourceStep
                onConfigurationChange={setDataSourceConfigured}
                onSourceTypeChange={setDataSourceTypeSelected}
                onSelectedDatabaseChange={setSelectedDatabaseId}
                onSourceSummaryChange={setDataSourceSummary}
                onQueryPreviewChange={setDataSourceQuery}
                onLoadingChange={setDataSourceLoading}
              />
            </div>
            {isVizPicker ? (
              <div className="settings__content settings__content--viz-picker">
                <VisualTypePicker
                  selectedId={selectedVisualId}
                  databaseId={selectedDatabaseId}
                  onSelect={selectVisual}
                />
              </div>
            ) : (
              <>
            {isVizStep && (
              <SelectedVisualBar
                label={displayVisualLabel}
                visualId={displayVisualId}
                category={displayVisualCategory}
                onChange={returnToVisualPicker}
              />
            )}

            <div
              hidden={isDataSourceStep}
              className={
                "settings__content" +
                (isDataSourceStep ? " settings__content--data-source" : "") +
                (isDataSourceStep && dataSourceQuery.trim()
                  ? " settings__content--query-fill"
                  : "") +
                (isFiltersStep ? " settings__content--filters" : "") +
                (isDeepDiveStep ? " settings__content--deep-dive" : "") +
                (isAccessStep ? " settings__content--access" : "") +
                (isGeneralInfoStep ? " settings__content--general-info" : "")
              }
            >
              {isFiltersStep && <FiltersStep />}

              {isDeepDiveStep && (
                <DeepDiveStep
                  onHasTabsChange={setDeepDiveHasTabs}
                  previewOpen={deepDivePreviewOpen}
                  onPreviewClose={() => setDeepDivePreviewOpen(false)}
                />
              )}

              {isAccessStep && <AccessStep />}

              {isGeneralInfoStep && (
                <GeneralInfoStep
                  value={generalInfo}
                  onChange={setGeneralInfo}
                  onFillWithAI={(instructions) =>
                    setGeneralInfo({
                      name: chart.name,
                      description:
                        instructions ||
                        `Shows ${chart.name.toLowerCase()} using the configured data source and visualization settings.`,
                      insight:
                        generalInfo.insight ||
                        `Monitor ${chart.name.toLowerCase()} to identify meaningful changes and trends.`,
                      aiContext: generalInfo.aiContext,
                      location: generalInfo.location,
                      tags:
                        generalInfo.tags.length > 0
                          ? generalInfo.tags
                          : [componentCategory || "Analytics"],
                      updateFrequency: generalInfo.updateFrequency,
                      customUpdateFrequency: generalInfo.customUpdateFrequency,
                      scheduleAutoRefresh: generalInfo.scheduleAutoRefresh,
                      category: generalInfo.category || componentCategory || "Operations",
                    })
                  }
                />
              )}

              {isVizStep && (
                <>
                  <div className="settings__subbar">
                    <p className="settings__subbar-label">Visual Settings</p>
                    <div className="settings__search-wrap">
                      <label className="settings__search">
                        <SearchIcon className="settings__search-ico" width={20} height={20} aria-hidden="true" />
                        <input
                          className="settings__search-input"
                          type="search"
                          role="combobox"
                          aria-expanded={searchingVisualSettings}
                          aria-controls="visual-settings-search-menu"
                          placeholder="Search options…"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                        />
                        {query && (
                          <button
                            type="button"
                            className="settings__search-clear"
                            aria-label="Clear search"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => setQuery("")}
                          >
                            <CloseIcon width={14} height={14} strokeWidth={1} aria-hidden="true" />
                          </button>
                        )}
                      </label>
                      {searchingVisualSettings && (
                        <div
                          id="visual-settings-search-menu"
                          className="settings-search-menu"
                          role="listbox"
                          aria-label="Visual settings search results"
                        >
                          <div className="dropdown-menu__inner">
                            {settingsSearchResults.map((item) => (
                              <button
                                type="button"
                                className="settings-search-menu__item"
                                role="option"
                                aria-selected="false"
                                key={`${item.group}:${item.name}`}
                                onClick={() => {
                                  setActiveSubCategory(item.group);
                                  setQuery("");
                                }}
                              >
                                <span>{item.group}</span>
                                <ArrowRightIcon width={12} height={12} aria-hidden="true" />
                                <strong>{item.name}</strong>
                              </button>
                            ))}
                            {settingsSearchResults.length === 0 && (
                              <div className="settings-search-menu__empty">
                                No visual settings match “{query.trim()}”.
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="vs-panel">
                    <nav className="vs-panel__nav" aria-label="Visual settings">
                      {navSections.map((section) => (
                        <div key={section.id} className="vs-nav-section">
                          <div className="vs-nav-section__head">
                            <p className="vs-nav-section__label">{section.label}</p>
                            <span className="vs-nav-section__rule" aria-hidden="true" />
                          </div>
                          {section.tabs.map((label) => {
                            const selected = activeSubCategory === label;
                            const catFields = visualFields.filter((o) => o.group === label);
                            const hasRequiredFields = catFields.some((o) => o.level === "required");
                            const hasErrors = sectionHasErrors(catFields, getVal, visualFields);
                            const TabIcon = getSettingsTabIcon(label);
                            const featureOn = isFeatureTabOn(label, getValByKey, catFields);
                            return (
                              <button
                                key={label}
                                type="button"
                                className={"vs-tab" + (selected ? " is-selected" : "")}
                                aria-current={selected ? "true" : undefined}
                                onClick={() => {
                                  setActiveSubCategory(label);
                                  setQuery("");
                                }}
                              >
                                <span className="vs-tab__main">
                                  <TabIcon className="vs-tab__icon" size={16} weight="regular" aria-hidden="true" />
                                  <span className="vs-tab__label">{label}</span>
                                </span>
                                {(featureOn !== null || hasRequiredFields) && (
                                <span className="vs-tab__meta">
                                  {featureOn !== null && (
                                    <span className={"vs-tab__state" + (featureOn ? " is-on" : "")}>
                                      {featureOn ? "On" : "Off"}
                                    </span>
                                  )}
                                  {hasRequiredFields && (
                                    hasErrors ? (
                                      <HoverTip label={TAB_STATUS_INCOMPLETE} className="vs-tab__alert">
                                        <WarningCircle size={20} weight="fill" aria-hidden="true" />
                                      </HoverTip>
                                    ) : (
                                      <HoverTip label={TAB_STATUS_COMPLETE} className="vs-tab__complete">
                                        <CheckCircle size={20} weight="fill" aria-hidden="true" />
                                      </HoverTip>
                                    )
                                  )}
                                </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </nav>
                    <div className="vs-panel__content">
                      {activeSubCategory === "Flags" ? (
                        <FlagsSettings items={tabFields} getVal={getVal} setVal={setVal} />
                      ) : tabFields.length === 0 ? (
                        <div className="ia-empty">No options for this visual in this section.</div>
                      ) : (
                        <div className="ia-stack">
                          <GroupCard
                            key={`${displayVisualId}:${activeSubCategory}`}
                            items={tabFields}
                            advancedOpen={advancedSettingsOpen}
                            getVal={getVal}
                            setVal={setVal}
                            getValByKey={getValByKey}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {!isDataSourceStep &&
                !isVizStep &&
                !isFiltersStep &&
                !isDeepDiveStep &&
                !isAccessStep &&
                !isGeneralInfoStep && (
                <div className="ia-empty">{WIZARD_STEPS[currentStep]?.label} — coming soon.</div>
              )}
            </div>
              </>
            )}
          </section>

          {!isVizPicker && !isDataSourcePicker && (
          <section className={"preview" + (liveMapFillsPreview ? " preview--live-map" : "")}>
            {liveMapFillsPreview && liveScene && (
              <div className="preview__live-map">
                <LiveMapPreview scene={liveScene} />
              </div>
            )}
            {isDataSourceStep ? (
              <>
                {hasCompletedVisual && (
                  <div className="preview__head">
                    <PreviewModeToggle value={previewMode} onChange={setPreviewMode} />
                  </div>
                )}

                {hasCompletedVisual && previewMode === "asset" ? (
                  liveMapFillsPreview ? null : <div className="preview__stage preview__stage--viz">
                    <div className="preview__size-toggle">
                      <div className="seg-toggle" role="group" aria-label="Preview size">
                        {(["small", "medium", "large"] as PreviewSize[]).map((s) => (
                          <button
                            key={s}
                            type="button"
                            className={"seg-toggle__btn" + (size === s ? " is-active" : "")}
                            onClick={() => setSize(s)}
                          >
                            {s[0].toUpperCase() + s.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="preview__chart-slot">
                      <div className={"chart-card chart-card--" + size}>
                        <ChartPreview
                          type={chart.preview}
                          chartId={activeChart}
                          visualId={displayVisualId}
                          cfg={cfg}
                          series={previewSeries}
                          chartTitle={generalInfo.name || undefined}
                          size={size}
                        />
                      </div>
                    </div>
                  </div>
                ) : hasCompletedVisual && previewMode === "source" ? (
                  <div className="preview__stage preview__stage--source" role="tabpanel">
                    <div className="asset-source-preview">
                      <div className="asset-source-preview__eyebrow">Database connection</div>
                      <div className="asset-source-preview__connection">
                        <img
                          className="asset-source-preview__icon"
                          src={`${ASSET_BASE}figma/source-types/database.svg?v=2`}
                          alt=""
                          width="30"
                          height="30"
                          draggable={false}
                          aria-hidden="true"
                        />
                        <span className="asset-source-preview__connection-copy">
                          <strong>Production MySQL</strong>
                          <small>mysql.prod.company.com:3306 - production_db</small>
                        </span>
                        <span className="asset-source-preview__status">
                          <span aria-hidden="true">●</span>
                          Connection established
                        </span>
                      </div>
                      <div className="asset-source-preview__query-head">
                        <h3>Query</h3>
                        <button type="button" className="ds-query__generate">
                          <Play size={13} weight="fill" aria-hidden="true" />
                          Run Query
                        </button>
                      </div>
                      <pre className="asset-source-preview__query">
                        <code>
                          <HighlightedSourceSql value={dataSourceQuery} />
                        </code>
                      </pre>
                    </div>
                  </div>
                ) : (
                  <>
                    {!dataSourceLoading && dataSourceConfigured && dataSourceQuery.trim() && (
                      <div className="preview__data-tabs" role="tablist" aria-label="Data preview">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={dataPreviewMode === "results"}
                          className={
                            "preview__data-tab" +
                            (dataPreviewMode === "results" ? " is-active" : "")
                          }
                          onClick={() => setDataPreviewMode("results")}
                        >
                          Data ({rowCount} rows)
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={dataPreviewMode === "profile"}
                          className={
                            "preview__data-tab" +
                            (dataPreviewMode === "profile" ? " is-active" : "")
                          }
                          onClick={() => setDataPreviewMode("profile")}
                        >
                          Data Profile
                        </button>
                      </div>
                    )}
                    {dataSourceLoading ? (
                      <div className="preview__empty preview__empty--loading" role="status" data-demo-loading>
                        <span className="preview__loading-spinner" aria-hidden="true" />
                        <p className="preview__empty-title">Loading query results...</p>
                      </div>
                    ) : dataSourceConfigured ? (
                      dataSourceQuery.trim() ? (
                        dataPreviewMode === "results" ? (
                          <div className="preview__stage preview__stage--query" role="tabpanel">
                            <DataSourceQueryPreview dataset={sampleDataset} />
                          </div>
                        ) : (
                          <div className="preview__stage preview__stage--profile" role="tabpanel">
                            <DataSourceDataProfile />
                          </div>
                        )
                      ) : (
                        <div className="preview__empty">
                          <p className="preview__empty-title">Query will show here</p>
                          <p className="preview__empty-copy">
                            This data source does not have a generated query.
                          </p>
                        </div>
                      )
                    ) : (
                      <div className="preview__empty">
                        <p className="preview__empty-title">No data</p>
                        <p className="preview__empty-copy">
                          Select and configure a source to get data.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </>
            ) : showChartPreview ? (
              <>
                <div className="preview__head">
                  {isPreviewVizOnly ? (
                    <div className="preview__head-row">
                      <h3 className="preview__title">Chart Preview</h3>
                    </div>
                  ) : (
                    <PreviewModeToggle value={previewMode} onChange={setPreviewMode} />
                  )}
                </div>

                {previewMode === "asset" || isPreviewVizOnly ? (
                  liveMapFillsPreview ? null : <div className="preview__stage preview__stage--viz">
                    <div className="preview__size-toggle">
                      <div className="seg-toggle" role="group" aria-label="Preview size">
                        {(["small", "medium", "large"] as PreviewSize[]).map((s) => (
                          <button
                            key={s}
                            type="button"
                            className={"seg-toggle__btn" + (size === s ? " is-active" : "")}
                            onClick={() => setSize(s)}
                          >
                            {s[0].toUpperCase() + s.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="preview__chart-slot">
                      <div
                        className={
                          "chart-card chart-card--" +
                          size +
                          (isDeepDiveStep && deepDiveHasTabs
                            ? " chart-card--deep-dive-preview"
                            : "")
                        }
                        role={isDeepDiveStep && deepDiveHasTabs ? "button" : undefined}
                        tabIndex={isDeepDiveStep && deepDiveHasTabs ? 0 : undefined}
                        aria-label={
                          isDeepDiveStep && deepDiveHasTabs
                            ? "Open Deep Dive preview"
                            : undefined
                        }
                        onClick={() => {
                          if (isDeepDiveStep && deepDiveHasTabs) {
                            setDeepDivePreviewOpen(true);
                          }
                        }}
                        onKeyDown={(event) => {
                          if ((event.target as HTMLElement).closest("button")) {
                            return;
                          }
                          if (
                            isDeepDiveStep &&
                            deepDiveHasTabs &&
                            (event.key === "Enter" || event.key === " ")
                          ) {
                            event.preventDefault();
                            setDeepDivePreviewOpen(true);
                          }
                        }}
                      >
                        {isDeepDiveStep && deepDiveHasTabs && (
                          <button
                            type="button"
                            className="chart-card__deep-dive-info"
                            aria-label="View asset information"
                            onClick={(event) => {
                              event.stopPropagation();
                              setAssetInfoOpen(true);
                            }}
                          >
                            <Info size={14} weight="regular" aria-hidden="true" />
                          </button>
                        )}
                        <ChartPreview
                          type={chart.preview}
                          chartId={activeChart}
                          visualId={displayVisualId}
                          cfg={cfg}
                          series={previewSeries}
                          chartTitle={generalInfo.name || undefined}
                          size={size}
                        />
                      </div>
                    </div>
                  </div>
                ) : previewMode === "data" ? (
                  <>
                    <div className="preview__data-tabs" role="tablist" aria-label="Asset data">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={dataPreviewMode === "results"}
                        className={
                          "preview__data-tab" +
                          (dataPreviewMode === "results" ? " is-active" : "")
                        }
                        onClick={() => setDataPreviewMode("results")}
                      >
                        Data ({rowCount} rows)
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={dataPreviewMode === "profile"}
                        className={
                          "preview__data-tab" +
                          (dataPreviewMode === "profile" ? " is-active" : "")
                        }
                        onClick={() => setDataPreviewMode("profile")}
                      >
                        Data Profile
                      </button>
                    </div>
                    {dataPreviewMode === "results" ? (
                      <div className="preview__stage preview__stage--query" role="tabpanel">
                        <DataSourceQueryPreview dataset={sampleDataset} />
                      </div>
                    ) : (
                      <div className="preview__stage preview__stage--profile" role="tabpanel">
                        <DataSourceDataProfile />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="preview__stage preview__stage--source" role="tabpanel">
                    <div className="asset-source-preview">
                      <div className="asset-source-preview__eyebrow">Database connection</div>
                      <div className="asset-source-preview__connection">
                        <img
                          className="asset-source-preview__icon"
                          src={`${ASSET_BASE}figma/source-types/database.svg?v=2`}
                          alt=""
                          width="30"
                          height="30"
                          draggable={false}
                          aria-hidden="true"
                        />
                        <span className="asset-source-preview__connection-copy">
                          <strong>Production MySQL</strong>
                          <small>mysql.prod.company.com:3306 - production_db</small>
                        </span>
                        <span className="asset-source-preview__status">
                          <span aria-hidden="true">●</span>
                          Connection established
                        </span>
                      </div>
                      <div className="asset-source-preview__query-head">
                        <h3>Query</h3>
                        <button type="button" className="ds-query__generate">
                          <Play size={13} weight="fill" aria-hidden="true" />
                          Run Query
                        </button>
                      </div>
                      <pre className="asset-source-preview__query">
                        <code>
                          <HighlightedSourceSql value={dataSourceQuery} />
                        </code>
                      </pre>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="preview__empty">
                <p className="preview__empty-title">Chart Preview</p>
                <p className="preview__empty-copy">Select a visualization to see a live preview.</p>
              </div>
            )}
          </section>
          )}

          <footer className="settings__footer">
            <button
              type="button"
              className="pg-btn pg-btn--secondary pg-btn--icon-left"
              disabled={currentStep === 0 && !(isVizStep && vizPhase === "settings")}
              onClick={handlePrev}
            >
              <ArrowLeftIcon className="pg-btn__icon" width={20} height={20} aria-hidden="true" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              className={
                "pg-btn pg-btn--primary" +
                (isGeneralInfoStep ? " pg-btn--create" : " pg-btn--icon-right")
              }
              disabled={nextDisabled}
              onClick={handleNext}
            >
              <span>{isGeneralInfoStep ? "Create asset" : "Next"}</span>
              {!isGeneralInfoStep && (
                <ArrowRightIcon className="pg-btn__icon" width={20} height={20} aria-hidden="true" />
              )}
            </button>
          </footer>
        </div>
      </div>
      {assetInfoOpen && (
        <AssetInformationModal
          onClose={() => setAssetInfoOpen(false)}
          visualLabel={displayVisualLabel}
          chartName={chart.name}
          size={size}
          source={dataSourceSummary}
          config={resolvedConfig}
          generalInfo={generalInfo}
        />
      )}
      </ColorPaletteProvider>
      </FieldDatasetContext.Provider>
    </div>
  );
}
