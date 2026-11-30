import { fieldSettings, type FieldMode } from '~/config/field'
import { motion } from '~/config/motion'
import { measurePitch } from '~/lib/dither/bayer'
import { paletteAt, readDayKeys, toCssColor } from './palette'
import { createFieldPainter, createSkyPainter, supportsLiveField, type FieldFrame } from './renderer'
import { measureScene, placeSun, type Scene, type SunPlace } from './scene'
import { paintStillGround, paintStillSky } from './still'

export interface FieldOptions {
  fieldCanvas: HTMLCanvasElement
  skyCanvas: HTMLCanvasElement
  /** Receives what the field writes: `--horizon`, `--sky-tall`, `--fade-from`, `--fade-to`, `--field`. */
  page: HTMLElement
  /** Clouds stand still and the field is only drawn when the visitor scrolls, resizes or moves the sun. */
  reducedMotion: boolean
  /** Use the still field even when the shaders would run. */
  still: boolean
  /** Draw every frame and report how long a frame takes. */
  measure: boolean
  onDraw: (drawn: { scene: Scene; skyTop: string }) => void
  onFrameTime: (milliseconds: number) => void
}

export interface FieldEngine {
  mode: FieldMode
  /** Put the sun at a point in the window. */
  moveSun: (left: number, top: number) => void
  /** Move the sun by a number of pixels. */
  nudgeSun: (across: number, down: number) => void
  stop: () => void
}

const measuredFrames = 30

function putCells(canvas: HTMLCanvasElement, cells: Uint8ClampedArray, columns: number, rows: number, pitch: number) {
  canvas.width = columns
  canvas.height = rows
  canvas.style.width = `${columns * pitch}px`
  canvas.style.height = `${rows * pitch}px`
  canvas.getContext('2d')?.putImageData(new ImageData(cells as Uint8ClampedArray<ArrayBuffer>, columns, rows), 0, 0)
}

/** Starts the field on its two canvases and keeps it drawn until `stop`. */
export function startField(options: FieldOptions): FieldEngine {
  const { fieldCanvas, skyCanvas, page } = options
  // The tokens are read where the field stands, inside the themed layout. The theme reaches the root of the page a
  // moment later when the homepage is opened from a page without it.
  const tokens = getComputedStyle(fieldCanvas)
  const dayKeys = readDayKeys(token => tokens.getPropertyValue(token))
  const cell = parseFloat(tokens.getPropertyValue('--field-cell'))
  const middayAt = Number(tokens.getPropertyValue('--day-position-midday'))

  const mode: FieldMode = !options.still && supportsLiveField() ? 'live' : 'still'
  let paintField = mode === 'live' ? createFieldPainter(fieldCanvas) : null
  let paintSky = mode === 'live' ? createSkyPainter(skyCanvas) : null
  const drifts = mode === 'live' && !options.reducedMotion

  // innerHeight jumps when the address bar of a phone slides away; this probe keeps the height of the large viewport.
  const tallProbe = document.createElement('div')
  tallProbe.style.cssText = 'position: fixed; top: 0; left: 0; width: 0; height: 100lvh; visibility: hidden; pointer-events: none'
  document.body.append(tallProbe)
  const windowWidth = () => document.documentElement.clientWidth
  const narrowWindow = window.matchMedia(fieldSettings.narrowWindow)
  const windowHeight = () => tallProbe.offsetHeight || document.documentElement.clientHeight
  const pageScroll = () => (window.visualViewport ? window.visualViewport.pageTop - window.visualViewport.offsetTop : window.scrollY)

  const started = performance.now()
  let sunOverride: SunPlace | null = null
  let scene: Scene | null = null
  let pending = 0
  let driftTimer = 0
  let stopped = false
  let lastFrame = 0
  let frameTimes: number[] = []
  const written = { horizon: -1, skyTall: -1, fade: '', field: '', still: '' }

  function writeToPage(current: Scene, skyTall: number, scroll: number, fieldColor: string) {
    if (current.horizon !== written.horizon) page.style.setProperty('--horizon', `${(written.horizon = current.horizon)}px`)
    // Layout reads the tall sky of the opening, which only changes with the window. The live horizon changes with
    // every scroll, and a page that changes height while it scrolls runs away under the visitor.
    if (skyTall !== written.skyTall) page.style.setProperty('--sky-tall', `${(written.skyTall = skyTall)}px`)
    // Content fades out under the sky over the haze, measured in the page. At the very top nothing has gone under the
    // sky yet, so the haze only comes in over the first stretch of scrolling and the first lines of a low window stay whole.
    const fadeFrom = Math.round(scroll + current.horizon)
    const hazeShown = Math.min(1, scroll / (windowHeight() * fieldSettings.horizon.foldOver))
    const fadeTo = Math.round(fadeFrom + current.haze * hazeShown)
    if (`${fadeFrom} ${fadeTo}` !== written.fade) {
      written.fade = `${fadeFrom} ${fadeTo}`
      page.style.setProperty('--fade-from', `${fadeFrom}px`)
      page.style.setProperty('--fade-to', `${fadeTo}px`)
    }
    // A custom property on the page restyles all of it, so it is only written when the color really changes.
    if (fieldColor !== written.field) page.style.setProperty('--field', (written.field = fieldColor))
  }

  function paintStill(current: Scene, pitch: number, day: number) {
    const columns = Math.ceil(windowWidth() / pitch)
    const groundRows = Math.ceil(windowHeight() / pitch)
    const painted = `${pitch} ${columns} ${groundRows} ${current.sun.left} ${current.sun.top} ${current.horizon}`
    if (painted === written.still) return
    written.still = painted
    const sky = { ...paletteAt(dayKeys.sky, day), ...paletteAt(dayKeys.treeline, day) }
    const skyRows = Math.ceil(current.horizon / pitch)
    putCells(skyCanvas, paintStillSky({ columns, rows: skyRows, pitch, scene: current, palette: sky }), columns, skyRows, pitch)
    putCells(fieldCanvas, paintStillGround({ columns, rows: groundRows, pitch, scene: current, palette: paletteAt(dayKeys.grass, day) }), columns, groundRows, pitch)
  }

  function draw(now: number) {
    pending = 0
    if (stopped) return
    const finePitch = measurePitch(cell, window.devicePixelRatio)
    const scroll = pageScroll()
    const measured = {
      scroll,
      scrollRoom: document.documentElement.scrollHeight - windowHeight(),
      windowWidth: windowWidth(),
      windowHeight: windowHeight(),
      narrow: narrowWindow.matches,
      pitch: finePitch,
      sunOverride,
    }
    const current = measureScene(measured)
    scene = current
    // The still field shows one moment: midday, the light the tokens name for still pictures.
    const day = mode === 'live' ? current.day : middayAt
    const age = now - started
    const sharpening = drifts ? motion.fieldSharpening.find(step => age < step.until) : undefined

    if (mode === 'still') {
      paintStill(current, finePitch, day)
    } else if (paintField && paintSky) {
      const frame: FieldFrame = {
        scene: current,
        pitch: finePitch * (sharpening?.coarseness ?? 1),
        time: drifts ? now / 1000 : 0,
        windowWidth: windowWidth(),
        windowHeight: windowHeight(),
        scroll,
        pageWidth: document.documentElement.clientWidth,
        pageHeight: document.documentElement.scrollHeight,
      }
      paintField(frame, paletteAt(dayKeys.grass, day))
      paintSky(frame, { ...paletteAt(dayKeys.sky, day), ...paletteAt(dayKeys.treeline, day) })
    }

    writeToPage(current, measureScene({ ...measured, scroll: 0 }).horizon, scroll, toCssColor(paletteAt(dayKeys.grass, day).field))
    options.onDraw({ scene: current, skyTop: toCssColor(paletteAt(dayKeys.sky, day).field) })

    if (document.hidden) {
      // The time the page was out of sight is not a frame.
      lastFrame = 0
      return
    }
    if (options.measure) {
      if (lastFrame) frameTimes.push(now - lastFrame)
      lastFrame = now
      if (frameTimes.length === measuredFrames) {
        options.onFrameTime(frameTimes.reduce((sum, time) => sum + time, 0) / measuredFrames)
        frameTimes = []
      }
    }
    // The clouds move slowly, so at rest the field is drawn a few times a second. While it opens, or is measured, every frame.
    if (sharpening || options.measure) requestDraw()
    else if (drifts) driftTimer = window.setTimeout(requestDraw, fieldSettings.driftInterval)
  }

  function requestDraw() {
    if (pending || stopped) return
    window.clearTimeout(driftTimer)
    pending = requestAnimationFrame(draw)
  }

  // A phone that puts the page away, or a graphics chip that resets, drops the drawing context. Letting go of it the
  // polite way allows the browser to give it back; the shaders are then built again.
  const holdContext = (event: Event) => event.preventDefault()
  // The two canvases get their context back one after the other. A painter is only replaced by one that works, so the
  // field never falls back to painting on a canvas that cannot take a still picture.
  function rebuildPainters() {
    paintField = createFieldPainter(fieldCanvas) ?? paintField
    paintSky = createSkyPainter(skyCanvas) ?? paintSky
    requestDraw()
  }
  const liveCanvases = mode === 'live' ? [fieldCanvas, skyCanvas] : []
  for (const canvas of liveCanvases) {
    canvas.addEventListener('webglcontextlost', holdContext)
    canvas.addEventListener('webglcontextrestored', rebuildPainters)
  }

  const observer = new ResizeObserver(requestDraw)
  observer.observe(document.body)
  window.addEventListener('scroll', requestDraw, { passive: true })
  window.addEventListener('resize', requestDraw)
  document.addEventListener('visibilitychange', requestDraw)
  requestDraw()

  function moveSun(left: number, top: number) {
    if (!scene) return
    sunOverride = placeSun(left, top, windowWidth(), scene.horizon)
    requestDraw()
  }

  // Steps count from where the sun was last put, not from where it was last drawn: key presses can come faster than frames.
  function nudgeSun(across: number, down: number) {
    if (!scene) return
    const from = sunOverride ? { left: sunOverride.left * windowWidth(), top: sunOverride.top * scene.horizon } : scene.sun
    moveSun(from.left + across, from.top + down)
  }

  return {
    mode,
    moveSun,
    nudgeSun,
    stop() {
      stopped = true
      cancelAnimationFrame(pending)
      window.clearTimeout(driftTimer)
      observer.disconnect()
      for (const canvas of liveCanvases) {
        canvas.removeEventListener('webglcontextlost', holdContext)
        canvas.removeEventListener('webglcontextrestored', rebuildPainters)
      }
      window.removeEventListener('scroll', requestDraw)
      window.removeEventListener('resize', requestDraw)
      document.removeEventListener('visibilitychange', requestDraw)
      tallProbe.remove()
      for (const property of ['--horizon', '--sky-tall', '--fade-from', '--fade-to', '--field']) page.style.removeProperty(property)
    },
  }
}
