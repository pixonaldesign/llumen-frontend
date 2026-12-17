/** The buttons over a live map preview. */
import type { Map as MapboxMap } from "mapbox-gl";
import { Cursor, Minus, Plus } from "@phosphor-icons/react";

export function StageControls({ map, disabled }: { map: () => MapboxMap | null; disabled: boolean }) {
  return (
    <div className="live-map-stage__controls" role="group" aria-label="Map controls">
      <button
        type="button"
        className="live-map-stage__control"
        disabled={disabled}
        aria-label="Reset map orientation"
        onClick={() => map()?.easeTo({ bearing: 0, pitch: 0, duration: 420 })}
      >
        <Cursor size={18} weight="regular" aria-hidden />
      </button>
      <button
        type="button"
        className="live-map-stage__control"
        disabled={disabled}
        aria-label="Zoom in"
        onClick={() => map()?.zoomIn({ duration: 280 })}
      >
        <Plus size={18} weight="regular" aria-hidden />
      </button>
      <button
        type="button"
        className="live-map-stage__control"
        disabled={disabled}
        aria-label="Zoom out"
        onClick={() => map()?.zoomOut({ duration: 280 })}
      >
        <Minus size={18} weight="regular" aria-hidden />
      </button>
    </div>
  );
}
