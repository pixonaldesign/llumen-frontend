import { copyFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import { bundle } from '@remotion/bundler'
import { renderMedia, selectComposition } from '@remotion/renderer'
import { chromium } from 'playwright'
import { compositionId, writeEntry } from './entry.ts'
import { resolveZooms } from './remotion/camera.ts'
import { writeStatus } from './status.ts'
import type { DemoTrack } from './track.ts'

/** Reuse Playwright's Chromium rather than having Remotion download a second browser. */
export const remotionBrowser = () => ({ browserExecutable: chromium.executablePath(), chromeMode: 'chrome-for-testing' as const })

/**
 * Composites `raw.mp4` with the cursor, camera and keycaps into `final.mp4`, using any edits saved in Studio. With
 * nothing to draw over the footage, `final.mp4` is `raw.mp4`, so it is copied rather than rendered frame by frame.
 */
export async function render(track: DemoTrack, outDir: string) {
  const { file, props } = writeEntry(track)
  const output = path.join(outDir, 'final.mp4')
  const keycaps = props.keycaps && track.events.some((event) => event.type === 'key')
  if (!props.cursor && !keycaps && props.inset === 0 && !resolveZooms(track, props.zooms).length) {
    writeStatus(track.name, { phase: 'compositing', message: 'No overlays; copying the footage' }, true)
    copyFileSync(path.join(outDir, 'raw.mp4'), output)
    return output
  }
  writeStatus(track.name, { phase: 'compositing', message: 'Bundling the composition' }, true)
  const serveUrl = await bundle({ entryPoint: file, publicDir: outDir })
  const browser = remotionBrowser()
  const composition = await selectComposition({ serveUrl, id: compositionId(track.name), ...browser })
  await renderMedia({
    serveUrl,
    composition,
    inputProps: composition.props,
    ...browser,
    /* Remotion draws on the CPU by default; ANGLE uses the GPU and falls back to SwiftShader without one. */
    chromiumOptions: { gl: 'angle' },
    concurrency: Math.max(1, Math.floor(availableParallelism() * 0.75)),
    codec: 'h264',
    crf: 16,
    x264Preset: 'veryfast',
    outputLocation: output,
    onProgress: ({ progress }) => writeStatus(track.name, { phase: 'compositing', message: 'Rendering final.mp4', progress }),
  })
  return output
}
