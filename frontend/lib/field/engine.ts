import { fieldSettings, type FieldMode } from '~/config/field'
import { motion } from '~/config/motion'
import { measurePitch } from '~/lib/dither/bayer'
import { fitCanvas } from './canvas'
import { paletteAt, readDayKeys, toCssColor } from './palette'
import { createFieldPainter, createSkyPainter, supportsLiveField, type FieldFrame } from './renderer'
import { measureScene, placeSun, skyRows, type Scene, type SunPlace } from './scene'
import { paintStillGround, paintStillSky } from './still'

export interface FieldOptions {
  fieldCanvas: HTMLCanvasElement
  skyCanvas: HTMLCanvasElement
  /** The element the content stands in. Receives what the layout reads: `--sky-tall`, `--fade-from`, `--fade-to`. */
  stage: HTMLElement
  /** The root of the page. Receives `--field`, the color behind everything. */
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
  /** The visitor switched reduced motion on or off. Answers whether the clouds drift now. */
  setReducedMotion: (reduced: boolean) => boolean
  stop: () => void
}

const measuredFrames = 30

function putCells(canvas: HTMLCanvasElement, cells: Uint8ClampedArray, columns: number, rows: number, pitch: number) {
  if (!fitCanvas(canvas, columns, rows, pitch)) return
  canvas.getContext('2d')?.putImageData(new ImageData(cells as Uint8ClampedArray<ArrayBuffer>, columns, rows), 0, 0)
}

/** Starts the field on its two canvases and keeps it drawn until `stop`. */
export function startField(options: FieldOptions): FieldEngine {
  const { fieldCanvas, skyCanvas, stage, page } = options
  // The tokens are read where the field stands, inside the themed layout. The theme reaches the root of the page a
  // moment later when the homepage is opened from a page without it.
  const tokens = getComputedStyle(fieldCanvas)
  const dayKeys = readDayKeys(token => tokens.getPropertyValue(token))
  const cell = parseFloat(tokens.getPropertyValue('--field-cell'))
  const middayAt = Number(tokens.getPropertyValue('--day-position-midday'))

  // Each canvas is drawn by its shader when it has one and painted still when it has not. A canvas that was refused a
  // context can still take a still picture, so one failing never leaves the other blank.
  const shaders = !options.still && supportsLiveField()
  let paintField = shaders ? createFieldPainter(fieldCanvas) : null
  let paintSky = shaders ? createSkyPainter(skyCanvas) : null
  const liveCanvases = [...(paintField ? [fieldCanvas] : []), ...(paintSky ? [skyCanvas] : [])]
  // The ground decides what the field is called: it is the part that scrolls with the page.
  const mode: FieldMode = paintField ? 'live' : 'still'
  let drifts = mode === 'live' && !options.reducedMotion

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
  const written = { skyTall: -1, fade: '', field: '', stillSky: '', stillGround: '' }

  function writeToPage(current: Scene, skyTall: number, scroll: number, fieldColor: string) {
    // Layout reads the tall sky of the opening, which only changes with the window. The live horizon changes with
    // every scroll, and a page that changes height while it scrolls runs away under the visitor.
    if (skyTall !== written.skyTall) stage.style.setProperty('--sky-tall', `${(written.skyTall = skyTall)}px`)
    // Content fades out under the sky over the haze, measured in the page. At the very top nothing has gone under the
    // sky yet, so the haze only comes in over the first stretch of scrolling and the first lines of a low window stay whole.
    const fadeFrom = Math.round(scroll + current.horizon)
    const hazeShown = Math.min(1, scroll / (windowHeight() * fieldSettings.horizon.foldOver))
    const fadeTo = Math.round(fadeFrom + current.haze * hazeShown)
    if (`${fadeFrom} ${fadeTo}` !== written.fade) {
      written.fade = `${fadeFrom} ${fadeTo}`
      stage.style.setProperty('--fade-from', `${fadeFrom}px`)
      stage.style.setProperty('--fade-to', `${fadeTo}px`)
    }
    // A custom property on the root restyles the whole page, so the one that lives there is only written when it changes.
    if (fieldColor !== written.field) page.style.setProperty('--field', (written.field = fieldColor))
  }

  function paintSkyStill(current: Scene, pitch: number, day: number) {
    const columns = Math.ceil(windowWidth() / pitch)
    const rows = skyRows(current, pitch)
    const painted = `${pitch} ${columns} ${rows} ${current.sun.left} ${current.sun.top} ${day}`
    if (painted === written.stillSky) return
    written.stillSky = painted
    const palette = { ...paletteAt(dayKeys.sky, day), ...paletteAt(dayKeys.treeline, day) }
    putCells(skyCanvas, paintStillSky({ columns, rows, pitch, scene: current, palette }), columns, rows, pitch)
  }

  // The ground is the large picture, so it is painted for the folded sky once and kept while the sky folds and the sun
  // rises or sinks. Only a new window, or the sun moving sideways, paints it again.
  function paintGroundStill(current: Scene, pitch: number, day: number) {
    const columns = Math.ceil(windowWidth() / pitch)
    const rows = Math.ceil(windowHeight() / pitch)
    const painted = `${pitch} ${columns} ${rows} ${current.sun.left} ${day}`
    if (painted === written.stillGround) return
    written.stillGround = painted
    const folded = { ...current, horizon: fieldSettings.horizon.slim[current.narrow ? 'narrow' : 'wide'] }
    putCells(fieldCanvas, paintStillGround({ columns, rows, pitch, scene: folded, palette: paletteAt(dayKeys.grass, day) }), columns, rows, pitch)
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

    if (paintField) paintField(frame, paletteAt(dayKeys.grass, day))
    else paintGroundStill(current, finePitch, day)
    if (paintSky) paintSky(frame, { ...paletteAt(dayKeys.sky, day), ...paletteAt(dayKeys.treeline, day) })
    else paintSkyStill(current, finePitch, day)

    writeToPage(current, measureScene({ ...measured, scroll: 0 }).horizon, scroll, toCssColor(paletteAt(dayKeys.grass, day).field))
    const barDay = Math.round(day * fieldSettings.barColorSteps) / fieldSettings.barColorSteps
    options.onDraw({ scene: current, skyTop: toCssColor(paletteAt(dayKeys.sky, barDay).field) })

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
  // The canvases get their context back one after the other. A painter is only replaced by one that works: a canvas
  // that once had a context cannot take a still picture.
  function rebuildPainters() {
    if (paintField) paintField = createFieldPainter(fieldCanvas) ?? paintField
    if (paintSky) paintSky = createSkyPainter(skyCanvas) ?? paintSky
    requestDraw()
  }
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
    setReducedMotion(reduced) {
      drifts = mode === 'live' && !reduced
      requestDraw()
      return drifts
    },
    stop() {
      stopped = true
      cancelAnimationFrame(pending)
      window.clearTimeout(driftTimer)
      observer.disconnect()
      window.removeEventListener('scroll', requestDraw)
      window.removeEventListener('resize', requestDraw)
      document.removeEventListener('visibilitychange', requestDraw)
      tallProbe.remove()
      for (const canvas of liveCanvases) {
        canvas.removeEventListener('webglcontextlost', holdContext)
        canvas.removeEventListener('webglcontextrestored', rebuildPainters)
        // A browser keeps only so many drawing contexts alive; this one is handed back now, not when memory is tidied.
        canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
      }
      for (const property of ['--sky-tall', '--fade-from', '--fade-to']) stage.style.removeProperty(property)
      page.style.removeProperty('--field')
    },
  }
}
