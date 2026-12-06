import { ASSET_BASE } from "../host";

/** Map 3D assets live under `public/asset-builder/map3d`, behind the app's base path. */
export function publicUrl(path: string): string {
  if (!path.startsWith("/data/") && !path.startsWith("/assets/")) return path;
  return `${ASSET_BASE}map3d${path}`;
}
