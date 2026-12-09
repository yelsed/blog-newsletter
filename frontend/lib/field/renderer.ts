import { fieldSettings } from '~/config/field'
import { fitCanvas } from './canvas'
import type { GrassTone, Palette, SkyTone, TreelineTone } from './palette'
import { shadowStretch, type ShadowMask } from './shadowMask'
import { skyRows, sunRadius, type Scene } from './scene'
import { fieldFragmentShader, fieldUniforms, skyFragmentShader, skyUniforms, vertexShader } from './shaders'

export interface FieldFrame {
  scene: Scene
  /** The width of one cell in CSS pixels. Coarser than the fine grid while the field opens. */
  pitch: number
  /** Seconds, for the drift of the clouds. */
  time: number
  windowWidth: number
  windowHeight: number
  scroll: number
  pageWidth: number
  pageHeight: number
  /** The radius of the horizon roller, and 0 for a flat horizon. */
  rollerRadius: number
  eyeDistance: number
  /** The pictures the shadows are sampled from. Left out, nothing casts a shadow. */
  shadows?: ShadowMask
}

export type FieldPainter = (frame: FieldFrame, palette: Palette<GrassTone>) => void
export type SkyPainter = (frame: FieldFrame, palette: Palette<SkyTone | TreelineTone>) => void

type Locations<Name extends string> = Record<Name, WebGLUniformLocation | null>

/** One full-canvas triangle and a fragment shader. Null when the shader does not compile on this device. */
function prepareProgram<Name extends string>(gl: WebGLRenderingContext, fragmentSource: string, names: readonly Name[]): Locations<Name> | null {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const stage = gl.createShader(type)
    if (!program || !stage) return null
    gl.shaderSource(stage, source)
    gl.compileShader(stage)
    if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS)) return null
    gl.attachShader(program, stage)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  return Object.fromEntries(names.map(name => [name, gl.getUniformLocation(program, name)])) as Locations<Name>
}

/**
 * Whether both shaders run on this device, tried on a canvas that is thrown away. A canvas that has once given
 * a WebGL context never gives a 2D one, so the real canvases are only touched when the live field will work.
 */
export function supportsLiveField(): boolean {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl')
  if (!gl) return false
  const supported = Boolean(prepareProgram(gl, fieldFragmentShader, fieldUniforms) && prepareProgram(gl, skyFragmentShader, skyUniforms))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return supported
}

/** The sky: a strip above the horizon that lies over the page. Null without WebGL. */
export function createSkyPainter(canvas: HTMLCanvasElement): SkyPainter | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false })
  const locations = gl && prepareProgram(gl, skyFragmentShader, skyUniforms)
  if (!gl || !locations) return null
  gl.clearColor(0, 0, 0, 0)

  return ({ scene, pitch, time, windowWidth }, palette) => {
    const side = scene.narrow ? 'narrow' : 'wide'
    const columns = Math.ceil(windowWidth / pitch)
    const rows = skyRows(scene, pitch)
    if (!fitCanvas(canvas, columns, rows, pitch)) return
    gl.viewport(0, 0, columns, rows)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(locations.cells, columns, rows)
    gl.uniform1f(locations.pitch, pitch)
    gl.uniform2f(locations.sun, scene.sun.left, scene.sun.top)
    gl.uniform1f(locations.horizon, scene.horizon)
    gl.uniform1f(locations.sunRadius, sunRadius(scene))
    gl.uniform1f(locations.glowSize, Math.min(fieldSettings.sun.skyGlow[side], scene.horizon * fieldSettings.sun.skyGlowShare))
    gl.uniform1f(locations.time, time)
    gl.uniform3f(locations.shadeColor, ...palette.shade)
    gl.uniform3f(locations.fieldColor, ...palette.field)
    gl.uniform3f(locations.glowColor, ...palette.glow)
    gl.uniform3f(locations.discColor, ...palette.disc)
    gl.uniform3f(locations.landColor, ...palette.land)
    gl.uniform3f(locations.leafColor, ...palette.leaf)
    gl.uniform1f(locations.wooded, 1)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

/** The field: a flat plane of ordered dither that lies in the page and scrolls with it. Null without WebGL. */
export function createFieldPainter(canvas: HTMLCanvasElement): FieldPainter | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  const locations = gl && prepareProgram(gl, fieldFragmentShader, fieldUniforms)
  if (!gl || !locations) return null

  // Three pictures of the page feed the shadows: what casts one, what stands up, and where small text keeps calm ground.
  // They start empty; the shadow mask fills them.
  const empty = new Uint8Array(4)
  const units = ['casters', 'standing', 'calmZones'] as const
  const upload = (name: (typeof units)[number], source: HTMLCanvasElement) => {
    if (!source.width || !source.height) return
    gl.activeTexture(gl.TEXTURE0 + units.indexOf(name))
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  }
  let uploaded = 0
  let uploadedStanding = 0
  units.forEach((name, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const setting of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, setting, gl.CLAMP_TO_EDGE)
    for (const setting of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, setting, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, empty)
    gl.uniform1i(locations[name], unit)
  })

  return ({ scene, pitch, time, windowWidth, windowHeight, scroll, pageWidth, pageHeight, rollerRadius, eyeDistance, shadows }, palette) => {
    const side = scene.narrow ? 'narrow' : 'wide'
    const columns = Math.ceil(windowWidth / pitch)
    const spare = Math.round(windowHeight * fieldSettings.spareShare)
    const rows = Math.ceil((windowHeight + spare * 2) / pitch) + 1
    if (!fitCanvas(canvas, columns, rows, pitch)) return
    const lowest = Math.max(0, Math.floor(pageHeight / pitch) - rows)
    const scrollCell = Math.min(lowest, Math.max(0, Math.floor((scroll - spare) / pitch)))
    const remainder = scroll - scrollCell * pitch
    canvas.style.transform = `translateY(${scrollCell * pitch}px)`
    if (shadows && uploaded !== shadows.version) {
      upload('casters', shadows.casters)
      upload('calmZones', shadows.calmZones)
      uploaded = shadows.version
    }
    if (shadows && uploadedStanding !== shadows.standingVersion) {
      upload('standing', shadows.standing)
      uploadedStanding = shadows.standingVersion
    }

    gl.viewport(0, 0, columns, rows)
    gl.uniform2f(locations.cells, columns, rows)
    gl.uniform1f(locations.pitch, pitch)
    gl.uniform1f(locations.scrollCell, scrollCell)
    gl.uniform2f(locations.sun, scene.sun.left, scene.sun.top + remainder)
    gl.uniform1f(locations.horizon, scene.horizon + remainder)
    gl.uniform1f(locations.glowSize, fieldSettings.sun.groundGlow[side])
    gl.uniform1f(locations.reach, fieldSettings.shadow.reach[side] * shadowStretch(scene.low))
    gl.uniform1f(locations.recede, scene.recede)
    // The shader reads a far zone of nothing as a flat field.
    gl.uniform1f(locations.farZone, rollerRadius)
    gl.uniform1f(locations.eyeDistance, eyeDistance)
    gl.uniform2f(locations.toward, ...scene.toward)
    gl.uniform1f(locations.time, time)
    gl.uniform2f(locations.pageSize, pageWidth, pageHeight)
    gl.uniform3f(locations.shadeColor, ...palette.shade)
    gl.uniform3f(locations.fieldColor, ...palette.field)
    gl.uniform3f(locations.glowColor, ...palette.glow)
    gl.uniform3f(locations.dryColor, ...palette.dry)
    gl.uniform1f(locations.wooded, 1)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
