import { streetSettings } from '~/config/projects'

/**
 * The street of Treeees: a strip of pavement, houses and four trees, drawn in 3D with the ordered dither of the field.
 * The model comes from the shade study; its light is the sun of the page.
 */

type Point = readonly [number, number, number]
type Pigment = readonly [number, number, number]

/** What a surface is, for the shaders: something that only stands there, ground the shadows fall on, or a tree that grows. */
const surface = { still: 0, ground: 1, tree: 2 } as const
type Surface = (typeof surface)[keyof typeof surface]

/** Where the four trees stand along the street. The shader lays a shadow beside each. */
const treePlaces = [-4.25, -1.35, 1.55, 4.4] as const
const houseHeights = [1.5, 2.32, 1.82, 2.65, 2.1, 1.6, 2.28] as const
/** Numbers per corner: three for the place, three for the pigment, one for the surface. */
const numbersPerCorner = 7

const vertexSource = `
attribute vec3 point;
attribute vec3 pigment;
attribute float material;
uniform float grow;
uniform float scale;
uniform float aspect;
uniform float azimuth;
uniform float lift;
varying vec3 world;
varying vec3 paint;
varying float surface;
void main() {
  world = point;
  if (material > 1.5) world.y *= grow;
  float side = world.x * cos(azimuth) - world.z * sin(azimuth);
  float depth = world.x * sin(azimuth) + world.z * cos(azimuth);
  float up = world.y * .85 - depth * .55;
  gl_Position = vec4(side * scale / aspect, (up - lift) * scale, -.07 * depth, 1.0);
  paint = pigment;
  surface = material;
}`

const fragmentSource = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform float grow;
uniform float cell;
uniform vec2 sunSlope;
varying vec3 world;
varying vec3 paint;
varying float surface;
float bayer2(vec2 square) { return square.y < 1.0 ? square.x * 2.0 : 3.0 - square.x * 2.0; }
float shadow(vec2 ground, float treeX) {
  vec2 center = vec2(treeX, 1.1) - sunSlope * 2.15 * grow;
  vec2 footprint = (ground - center) / vec2(1.08, .92);
  return (1.0 - smoothstep(.74, 1.06, length(footprint))) * grow;
}
void main() {
  vec3 normal = normalize(cross(dFdx(world), dFdy(world)));
  float light = max(0.0, dot(normal, normalize(vec3(sunSlope.x, 1., sunSlope.y))));
  vec3 color = paint * (.62 + .44 * light);
  if (surface > .5 && surface < 1.5) {
    float cover = max(max(shadow(world.xz, ${treePlaces[0].toFixed(2)}), shadow(world.xz, ${treePlaces[1].toFixed(2)})), max(shadow(world.xz, ${treePlaces[2].toFixed(2)}), shadow(world.xz, ${treePlaces[3].toFixed(2)})));
    color = mix(color, vec3(.59, .69, .34), cover);
  }
  vec2 pixel = mod(floor(gl_FragCoord.xy / cell), 4.0);
  float threshold = (4.0 * bayer2(mod(pixel, 2.0)) + bayer2(floor(pixel * .5)) + .5) / 16.0;
  gl_FragColor = vec4(threshold > .36 + .42 * light ? color * .69 : min(vec3(1.), color * 1.16), 1.);
}`

/** The corners of every triangle of the street, as the shaders read them. The same every time. */
export function buildStreet(): Float32Array {
  const stream: number[] = []
  function quad(first: Point, second: Point, third: Point, fourth: Point, pigment: Pigment, material: Surface) {
    for (const point of [first, second, third, first, third, fourth]) stream.push(...point, ...pigment, material)
  }
  function box(left: number, near: number, width: number, length: number, height: number, pigment: Pigment, { base = 0, material = surface.still as Surface } = {}) {
    const far = near - length
    const right = left + width
    const top = base + height
    const frontLeft: Point = [left, base, near]
    const frontRight: Point = [right, base, near]
    const backRight: Point = [right, base, far]
    const backLeft: Point = [left, base, far]
    const highLeft: Point = [left, top, near]
    const highRight: Point = [right, top, near]
    const highBackRight: Point = [right, top, far]
    const highBackLeft: Point = [left, top, far]
    quad(frontLeft, frontRight, highRight, highLeft, pigment, material)
    quad(frontRight, backRight, highBackRight, highRight, pigment, material)
    quad(backRight, backLeft, highBackLeft, highBackRight, pigment, material)
    quad(backLeft, frontLeft, highLeft, highBackLeft, pigment, material)
    quad(highLeft, highRight, highBackRight, highBackLeft, pigment, material)
  }
  // A crown of leaves: a ball with a rippled skin, so its dither does not lie in rings.
  function crown(centerX: number, centerY: number, centerZ: number, size: number, pigment: Pigment, phase: number) {
    const rings = 12
    const slices = 24
    const points: Point[] = []
    for (let ring = 0; ring <= rings; ring++) {
      const latitude = (ring / rings) * Math.PI
      for (let slice = 0; slice <= slices; slice++) {
        const longitude = (slice / slices) * Math.PI * 2
        const bulge = 1 + 0.12 * Math.sin(longitude * 5 + phase) * Math.sin(latitude * 4) + 0.09 * Math.cos(longitude * 11 + latitude * 8)
        points.push([centerX + size * bulge * Math.sin(latitude) * Math.cos(longitude), centerY + size * 0.85 * Math.cos(latitude), centerZ + size * bulge * Math.sin(latitude) * Math.sin(longitude)])
      }
    }
    for (let ring = 0; ring < rings; ring++) {
      for (let slice = 0; slice < slices; slice++) {
        const corner = ring * (slices + 1) + slice
        const tone = 0.06 * Math.sin(slice * 0.9 + ring * 0.54 + phase)
        quad(points[corner]!, points[corner + 1]!, points[corner + slices + 2]!, points[corner + slices + 1]!, [pigment[0] + tone, pigment[1] + tone, pigment[2]], surface.tree)
      }
    }
  }

  // The slab everything stands on, then the pavements, the road and the verge, which take the shadows.
  box(-6.7, 3.35, 13.4, 6.75, 0.19, [0.4, 0.4, 0.3], { base: -0.23 })
  box(-6.65, 2.0, 13.3, 1.75, 0.1, [0.86, 0.56, 0.34], { material: surface.ground })
  box(-6.65, -1.8, 13.3, 1.35, 0.12, [0.9, 0.61, 0.39], { material: surface.ground })
  box(-6.65, 0.22, 13.3, 2.0, 0.025, [0.61, 0.42, 0.31], { material: surface.ground })
  box(-6.65, 3.29, 13.3, 1.22, 0.075, [0.71, 0.51, 0.32], { material: surface.ground })
  // The stripes down the middle of the road, and the kerb stones.
  for (let stripe = 0; stripe < 10; stripe++) box(-6.25 + stripe * 1.35, -0.73, 0.62, 0.064, 0.008, [0.94, 0.79, 0.55], { base: 0.027 })
  for (let stone = 0; stone < 23; stone++) box(-6.05 + stone * 0.54, 1.68, 0.22, 0.067, 0.01, [0.99, 0.88, 0.62], { base: 0.106 })
  houseHeights.forEach((height, house) => {
    const left = -6.4 + house * 1.9
    box(left, -2.08, 1.65, 1.22, height, [0.77 - 0.045 * (house % 3), 0.52, 0.37])
    box(left - 0.05, -2.04, 1.75, 1.31, 0.12, [0.87, 0.59, 0.39], { base: height })
    for (let floor = 0.45; floor < height - 0.2; floor += 0.56) {
      for (let pane = 0; pane < 3; pane++) box(left + 0.18 + pane * 0.5, -2.071, 0.23, 0.028, 0.26, [0.28, 0.29, 0.23], { base: floor })
    }
  })
  treePlaces.forEach((place, tree) => {
    box(place - 0.105, 1.21, 0.21, 0.21, 2.12, [0.52, 0.38, 0.22], { base: 0.1, material: surface.tree })
    crown(place, 2.19, 0.99, 0.86, [0.44, 0.64, 0.27], tree)
    crown(place - 0.39, 2.42, 1.26, 0.59, [0.44, 0.64, 0.27], tree + 1)
    crown(place + 0.37, 2.48, 1.08, 0.54, [0.44, 0.64, 0.27], tree + 2)
  })
  return new Float32Array(stream)
}

/** The direction of the light on the street, from the direction shadows fall in the field and how low the sun stands. */
export function streetSun(toward: readonly [number, number], low: number): [number, number] {
  const { azimuth, slope } = streetSettings
  const [side, depth] = toward
  const length = slope.high + (slope.low - slope.high) * low
  return [(side * Math.cos(azimuth) + depth * Math.sin(azimuth)) * length, (-side * Math.sin(azimuth) + depth * Math.cos(azimuth)) * length]
}

export interface StreetFrame {
  /** How far the trees have grown, from 0 to 1. */
  grow: number
  sun: readonly [number, number]
}

/** Prepares the street on a canvas. Answers how to draw a frame, or null where WebGL cannot do it. */
export function createStreet(canvas: HTMLCanvasElement): ((frame: StreetFrame) => void) | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false })
  if (!gl?.getExtension('OES_standard_derivatives')) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)
  const geometry = buildStreet()
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, geometry, gl.STATIC_DRAW)
  const bytesPerCorner = numbersPerCorner * Float32Array.BYTES_PER_ELEMENT
  for (const [attribute, count, offset] of [['point', 3, 0], ['pigment', 3, 3], ['material', 1, 6]] as const) {
    const location = gl.getAttribLocation(program, attribute)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, count, gl.FLOAT, false, bytesPerCorner, offset * Float32Array.BYTES_PER_ELEMENT)
  }
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const locations = { grow: uniform('grow'), scale: uniform('scale'), aspect: uniform('aspect'), azimuth: uniform('azimuth'), lift: uniform('lift'), cell: uniform('cell'), sunSlope: uniform('sunSlope') }
  gl.uniform1f(locations.lift, streetSettings.lift)
  gl.uniform1f(locations.azimuth, streetSettings.azimuth)

  return ({ grow, sun }) => {
    const density = Math.min(window.devicePixelRatio || 1, streetSettings.densest)
    const width = Math.round(canvas.clientWidth * density)
    const height = Math.round(canvas.clientHeight * density)
    if (width < 1 || height < 1) return
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const aspect = width / height
    gl.viewport(0, 0, width, height)
    gl.uniform1f(locations.grow, grow)
    gl.uniform1f(locations.scale, Math.min(streetSettings.largestScale, aspect * streetSettings.fit))
    gl.uniform1f(locations.aspect, aspect)
    gl.uniform1f(locations.cell, streetSettings.cell * density)
    gl.uniform2f(locations.sunSlope, sun[0], sun[1])
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, geometry.length / numbersPerCorner)
  }
}
