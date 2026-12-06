import { spawn, spawnSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import type { Frame } from './replay.ts'
import { writeStatus } from './status.ts'

/** Remotion ships ffmpeg per platform, so nothing needs installing system-wide. */
function ffmpegBinary() {
  const require = createRequire(import.meta.url)
  const base = `@remotion/compositor-${process.platform}-${process.arch}`
  /* Windows' package carries the toolchain in its name; Linux has -gnu and -musl builds. */
  for (const name of [base, `${base}-msvc`, `${base}-gnu`, `${base}-musl`]) {
    try {
      const pkg = require.resolve(`${name}/package.json`)
      const bin = path.join(path.dirname(pkg), process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg')
      if (existsSync(bin)) return { bin, dir: path.dirname(bin) }
    } catch {
      /* Not installed for this platform; try the next name, then ffmpeg on PATH. */
    }
  }
  return { bin: 'ffmpeg', dir: '' }
}

/**
 * Whether ffmpeg can open an NVIDIA encoder for frames like `sample`. Tried on a real frame because Remotion's ffmpeg
 * has no test sources, and because NVENC refuses frames past 4096 px.
 */
function nvencWorks(bin: string, env: NodeJS.ProcessEnv, sample: string) {
  const args = ['-hide_banner', '-loglevel', 'error', '-i', sample, '-frames:v', '1', '-c:v', 'h264_nvenc', '-pix_fmt', 'yuv420p', '-f', 'null', '-']
  return spawnSync(bin, args, { env, stdio: 'ignore', timeout: 15000 }).status === 0
}

/**
 * Screencast frames arrive only when the page repaints, at uneven times. Each unique frame is listed once with how long
 * it stays on screen, and ffmpeg repeats it to a constant frame rate, so no JPEG is decoded twice. Encodes on the GPU
 * when there is an NVIDIA encoder, else with x264.
 */
export async function encode(name: string, frames: Frame[], duration: number, fps: number, output: string) {
  const { bin, dir } = ffmpegBinary()
  const env = dir ? { ...process.env, DYLD_LIBRARY_PATH: dir, LD_LIBRARY_PATH: dir } : process.env
  const lines = ['ffconcat version 1.0']
  frames.forEach((frame, i) => {
    const until = frames[i + 1]?.t ?? Math.max(duration, frame.t + 1 / fps)
    if (until <= frame.t) return
    lines.push(`file '${frame.file.split(path.sep).join('/')}'`, `duration ${(until - frame.t).toFixed(6)}`)
  })
  /* The concat demuxer ignores the last entry's duration unless the file is listed again. */
  lines.push(`file '${frames[frames.length - 1].file.split(path.sep).join('/')}'`)
  const list = path.join(path.dirname(frames[0].file), 'frames.ffconcat')
  writeFileSync(list, `${lines.join('\n')}\n`)

  /* Both near-lossless: this is the master the composite is made from. */
  const codec = nvencWorks(bin, env, frames[0].file)
    ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-tune', 'hq', '-rc', 'vbr', '-cq', '12', '-b:v', '0']
    : ['-c:v', 'libx264', '-preset', 'fast', '-crf', '10']
  const ffmpeg = spawn(
    bin,
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-nostats',
      '-progress', 'pipe:1',
      '-f', 'concat',
      '-safe', '0',
      '-i', list,
      '-fps_mode', 'cfr',
      '-r', String(fps),
      '-t', duration.toFixed(3),
      ...codec,
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      output,
    ],
    { env, stdio: ['ignore', 'pipe', 'inherit'] },
  )
  const total = Math.ceil(duration * fps)
  ffmpeg.stdout.on('data', (chunk: Buffer) => {
    const done = Number(/frame=(\d+)/.exec(chunk.toString())?.[1])
    if (done) writeStatus(name, { phase: 'encoding', message: `Frame ${done} of ${total} (${codec[1]})`, progress: Math.min(1, done / total) })
  })
  await new Promise<void>((resolve, reject) => {
    ffmpeg.on('error', reject)
    ffmpeg.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with ${code}`))))
  })
}
