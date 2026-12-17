/** The Points preview: the Proactive Security story's map and places, marked the way the settings say. */
import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { RiskMarkerLayer } from "../llumen-assistant/markers/RiskMarkerLayer";
import { mountCityBlocks } from "../llumen-assistant/markers/cityBlocks";
import { ShapeDrawing, SolidDrawing } from "../llumen-assistant/markers/markerDrawings";
import { securityCamera } from "../llumen-assistant/markers/securityScenario";
import { coverSand } from "../llumen-assistant/realEstate/estateMapLayers";
import { MAPBOX_STYLE, MAPBOX_TOKEN } from "../mapbox";
import { POINT_MARKERS, type PointsLegend, type PointsView } from "./pointsMarkers";
import { StageControls } from "./StageControls";

/** A little closer than the story opens, since the preview is smaller. */
const CLOSER = 0.35;
/** The buildings only show from here in, so a short preview never opens over bare streets. */
const MIN_OPENING_ZOOM = 13.3;
/** The places lie right of the view's middle, where the story has its panel; this share of the width brings them back. */
const ASIDE = 0.28;

function Legend({ title, design, items, ramp }: PointsLegend) {
  return (
    <div className="points-legend" role="group" aria-label={`Legend: ${title}`}>
      <p className="points-legend__title">{title}</p>
      {items?.map(({ label, color }) => (
        <div key={label} className="points-legend__item">
          <span style={{ color, display: "flex" }}>
            {design.kind === "3d" ? <SolidDrawing id={design.solid.shape} size={18} /> : <ShapeDrawing id={design.shape} size={18} />}
          </span>
          {label}
        </div>
      ))}
      {ramp ? (
        <>
          <div
            className="points-legend__ramp"
            style={ramp.steps ? undefined : { background: `linear-gradient(to right, ${ramp.colors.join(", ")})` }}
            aria-hidden="true"
          >
            {ramp.steps ? ramp.colors.map((color, i) => <i key={i} style={{ background: color }} />) : null}
          </div>
          <div className="points-legend__ends">
            <span>{ramp.from}</span>
            <span>{ramp.to}</span>
          </div>
        </>
      ) : null}
    </div>
  );
}

export function PointsMapStage({ view }: { view: PointsView }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<RiskMarkerLayer | null>(null);
  const viewRef = useRef(view);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    viewRef.current = view;
    markersRef.current?.setLook(view.look);
  }, [view]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const camera = securityCamera(container.clientHeight);
    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container,
      style: MAPBOX_STYLE,
      ...camera,
      zoom: Math.max(MIN_OPENING_ZOOM, camera.zoom + CLOSER),
      maxPitch: 85,
      antialias: true,
      attributionControl: false,
    });
    map.setPadding({ top: 0, right: Math.round(container.clientWidth * ASIDE), bottom: 0, left: 0 });
    mapRef.current = map;
    const markers = new RiskMarkerLayer(map, viewRef.current.look);
    markersRef.current = markers;
    let loaded = false;
    map.on("style.load", () => {
      coverSand(map);
      mountCityBlocks(map);
      markers.mount();
    });
    map.on("load", () => {
      loaded = true;
      markers.sync(POINT_MARKERS, 1);
      setReady(true);
    });
    map.on("error", ({ error: problem }) => {
      if (!loaded && /style|unauthorized|401|403/i.test(problem?.message ?? "")) setError(`Map style failed to load: ${problem.message}`);
    });
    map.on("mousemove", ({ point }) => {
      map.getCanvas().style.cursor = markers.hover(point) ? "pointer" : "";
    });
    map.on("mouseout", () => markers.hover(null));
    map.on("click", ({ point }) => markers.click(point));
    const resize = new ResizeObserver(() => map.resize());
    resize.observe(container);
    return () => {
      resize.disconnect();
      markers.dispose();
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  return (
    <div className="live-map-stage">
      <div ref={containerRef} className="live-map-stage__map" />
      <StageControls map={() => mapRef.current} disabled={!ready} />
      {view.legend && ready ? <Legend {...view.legend} /> : null}
      {!ready && !error ? <div className="live-map-stage__status">Loading map…</div> : null}
      {error ? <div className="live-map-stage__status live-map-stage__status--error">{error}</div> : null}
    </div>
  );
}
