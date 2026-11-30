// Shared 3D project scenes for the homepage options: the Treeees street from the shade study
// and a Fuyf garden party, both drawn with the ordered-dither house shader.
(function () {
  const vertexSource = `
attribute vec3 point;
attribute vec3 pigment;
attribute float material;
uniform float grow;
uniform float guests;
uniform float scale;
uniform float aspect;
uniform float azimuth;
uniform float lift;
varying vec3 world;
varying vec3 paint;
varying float surface;
void main() {
  world = point;
  if (material > 1.5 && material < 2.5) world.y *= grow;
  if (material > 2.5) {
    float present = clamp(guests - (material - 3.0), 0.0, 1.0);
    world.y *= present * (1.0 + 0.3 * sin(present * 3.14159));
  }
  float side = world.x * cos(azimuth) - world.z * sin(azimuth);
  float depth = world.x * sin(azimuth) + world.z * cos(azimuth);
  float up = world.y * .85 - depth * .55;
  gl_Position = vec4(side * scale / aspect, (up - lift) * scale, -.07 * depth, 1.0);
  paint = pigment;
  surface = material;
}`;

  const fragmentSource = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform float grow;
uniform float shade;
uniform float cell;
uniform vec2 sunSlope;
uniform vec3 inkTint;
uniform float inkAmount;
uniform vec3 pointer;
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
  if (shade > .5 && surface > .5 && surface < 1.5) {
    float cover = max(max(shadow(world.xz, -4.25), shadow(world.xz, -1.35)), max(shadow(world.xz, 1.55), shadow(world.xz, 4.4)));
    color = mix(color, mix(vec3(.59, .69, .34), inkTint, inkAmount * .6), cover);
  }
  // Near the pointer the grain grows into bigger pixels.
  float reach = distance(gl_FragCoord.xy, pointer.xy);
  float pitch = cell * (1.0 + floor(3.99 * (1.0 - smoothstep(pointer.z * .35, pointer.z, reach))));
  vec2 pixel = mod(floor(gl_FragCoord.xy / pitch), 4.0);
  float threshold = (4.0 * bayer2(mod(pixel, 2.0)) + bayer2(floor(pixel * .5)) + .5) / 16.0;
  vec3 dark = mix(color * .69, inkTint, inkAmount);
  gl_FragColor = vec4(threshold > .36 + .42 * light ? dark : min(vec3(1.), color * 1.16), 1.);
}`;

  function createBuilder() {
    const stream = [];
    function quad(first, second, third, fourth, color, material) {
      for (const point of [first, second, third, first, third, fourth]) stream.push(...point, ...color, material);
    }
    function box(left, near, width, length, height, color, { base = 0, material = 0 } = {}) {
      const far = near - length, right = left + width, top = base + height;
      const frontLeft = [left, base, near], frontRight = [right, base, near], backRight = [right, base, far], backLeft = [left, base, far];
      const highLeft = [left, top, near], highRight = [right, top, near], highBackRight = [right, top, far], highBackLeft = [left, top, far];
      quad(frontLeft, frontRight, highRight, highLeft, color, material);
      quad(frontRight, backRight, highBackRight, highRight, color, material);
      quad(backRight, backLeft, highBackLeft, highBackRight, color, material);
      quad(backLeft, frontLeft, highLeft, highBackLeft, color, material);
      quad(highLeft, highRight, highBackRight, highBackLeft, color, material);
    }
    function ball(centerX, centerY, centerZ, size, color, { material = 0, phase = 0, ripple = 0, rows = 12, columns = 24 } = {}) {
      const points = [];
      for (let row = 0; row <= rows; row++) {
        const latitude = row / rows * Math.PI;
        for (let column = 0; column <= columns; column++) {
          const longitude = column / columns * Math.PI * 2;
          const bulge = 1 + ripple * (.12 * Math.sin(longitude * 5 + phase) * Math.sin(latitude * 4) + .09 * Math.cos(longitude * 11 + latitude * 8));
          points.push([centerX + size * bulge * Math.sin(latitude) * Math.cos(longitude), centerY + size * (ripple ? .85 : 1) * Math.cos(latitude), centerZ + size * bulge * Math.sin(latitude) * Math.sin(longitude)]);
        }
      }
      for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
        const corner = row * (columns + 1) + column;
        const tone = ripple ? .06 * Math.sin(column * .9 + row * .54 + phase) : 0;
        quad(points[corner], points[corner + 1], points[corner + columns + 2], points[corner + columns + 1], [color[0] + tone, color[1] + tone, color[2]], material);
      }
    }
    return { stream, box, ball };
  }

  function buildStreet() {
    const { stream, box, ball } = createBuilder();
    box(-6.7, 3.35, 13.4, 6.75, .19, [.40, .40, .30], { base: -.23 });
    box(-6.65, 2.0, 13.3, 1.75, .10, [.86, .56, .34], { material: 1 });
    box(-6.65, -1.8, 13.3, 1.35, .12, [.90, .61, .39], { material: 1 });
    box(-6.65, .22, 13.3, 2.0, .025, [.61, .42, .31], { material: 1 });
    box(-6.65, 3.29, 13.3, 1.22, .075, [.71, .51, .32], { material: 1 });
    for (let index = 0; index < 10; index++) box(-6.25 + index * 1.35, -.73, .62, .064, .008, [.94, .79, .55], { base: .027 });
    for (let marker = 0; marker < 23; marker++) box(-6.05 + marker * .54, 1.68, .22, .067, .01, [.99, .88, .62], { base: .106 });
    for (let index = 0; index < 7; index++) {
      const left = -6.4 + index * 1.9;
      const height = [1.5, 2.32, 1.82, 2.65, 2.10, 1.6, 2.28][index];
      box(left, -2.08, 1.65, 1.22, height, [.77 - .045 * (index % 3), .52, .37]);
      box(left - .05, -2.04, 1.75, 1.31, .12, [.87, .59, .39], { base: height });
      for (let floor = .45; floor < height - .2; floor += .56) for (let pane = 0; pane < 3; pane++) {
        box(left + .18 + pane * .50, -2.071, .23, .028, .26, [.28, .29, .23], { base: floor });
      }
    }
    const staticVertices = stream.length / 7;
    [-4.25, -1.35, 1.55, 4.4].forEach((position, index) => {
      box(position - .105, 1.21, .21, .21, 2.12, [.52, .38, .22], { base: .10, material: 2 });
      ball(position, 2.19, .99, .86, [.44, .64, .27], { material: 2, phase: index, ripple: 1 });
      ball(position - .39, 2.42, 1.26, .59, [.44, .64, .27], { material: 2, phase: index + 1, ripple: 1 });
      ball(position + .37, 2.48, 1.08, .54, [.44, .64, .27], { material: 2, phase: index + 2, ripple: 1 });
    });
    return { geometry: new Float32Array(stream), staticVertices };
  }

  const partyColors = [[1, .42, .42], [.36, .56, 1], [1, .84, .2], [1, .42, .62], [.4, .78, .45], [.66, .52, .97], [.96, .62, .26], [.3, .78, .8]];

  function buildParty() {
    const { stream, box, ball } = createBuilder();
    box(-6.7, 3.35, 13.4, 6.75, .19, [.47, .64, .33], { base: -.23 });
    box(-5.2, 2.4, 10.4, 3.9, .05, [.93, .88, .76], { material: 1 });
    // The invitation stands at the back, big enough to read as a card.
    box(-2.4, -1.75, 4.8, .16, 3.1, [.97, .94, .86]);
    box(-2.05, -1.745, 4.1, .03, .5, [.78, .95, .35], { base: 2.2 });
    box(-2.05, -1.745, 2.7, .03, .17, [.25, .27, .22], { base: 1.62 });
    box(-2.05, -1.745, 3.4, .03, .17, [.25, .27, .22], { base: 1.25 });
    box(-2.05, -1.745, 1.5, .03, .4, [1, .42, .62], { base: .5 });
    // Bunting between two poles.
    box(-6.0, -1.5, .14, .14, 3.9, [.9, .86, .74]);
    box(5.86, -1.5, .14, .14, 3.9, [.9, .86, .74]);
    for (let flag = 0; flag < 17; flag++) {
      const along = (flag + .5) / 17;
      const hang = 3.75 - 2.6 * along * (1 - along);
      box(-5.86 + along * 11.6, -1.56, .42, .03, .42, partyColors[flag % partyColors.length], { base: hang - .42 });
    }
    // Table with a cake.
    box(-1.3, 1.9, 2.6, 1.0, .12, [.86, .56, .34], { base: .66 });
    for (const [left, near] of [[-1.2, 1.8], [1.08, 1.8], [-1.2, 1.02], [1.08, 1.02]]) box(left, near, .12, .12, .66, [.6, .4, .26]);
    box(-.45, 1.65, .9, .5, .34, [1, .62, .76], { base: .78 });
    box(-.3, 1.55, .6, .3, .22, [.97, .94, .86], { base: 1.12 });
    box(-.04, 1.44, .08, .08, .26, [1, .84, .2], { base: 1.34 });
    for (let index = 0; index < 30; index++) {
      box(-4.9 + ((index * 3.7) % 9.8), 2.2 - ((index * 1.9) % 3.5), .16, .16, .03, partyColors[index % partyColors.length], { base: .05 });
    }
    // Balloons.
    [[-4.6, -1.0, 2.9], [-3.9, -1.3, 3.4], [4.3, -1.1, 3.1], [4.9, -.8, 2.6]].forEach(([left, near, height], index) => {
      box(left - .015, near, .03, .03, height - .3, [.3, .32, .26], { base: .05 });
      ball(left, height, near, .42, partyColors[(index * 3 + 1) % partyColors.length]);
    });
    const staticVertices = stream.length / 7;
    // Guests arrive one at a time.
    const spots = [[-4.2, 1.5], [3.4, 1.9], [-2.6, .4], [2.2, .2], [-3.5, 2.2], [4.3, .6], [-1.9, 2.3], [1.9, 2.2]];
    spots.forEach(([left, near], index) => {
      const material = 3 + index;
      box(left, near, .58, .5, 1.1, partyColors[index % partyColors.length], { material });
      box(left + .07, near - .05, .44, .4, .44, [.98, .86, .72], { base: 1.13, material });
      box(left + .17, near - .13, .24, .22, .34, partyColors[(index + 3) % partyColors.length], { base: 1.57, material });
    });
    return { geometry: new Float32Array(stream), staticVertices };
  }

  function link(gl) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
      const stage = gl.createShader(type);
      gl.shaderSource(stage, source);
      gl.compileShader(stage);
      if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(stage));
      gl.attachShader(program, stage);
    }
    gl.linkProgram(program);
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
  }

  // kind: 'street' or 'party'. Returns a draw function, or null without WebGL.
  function create(canvas, kind, { inkTint = [0, 0, 0], inkAmount = 0, lift = .94, fit = .13 } = {}) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false });
    if (!gl?.getExtension('OES_standard_derivatives')) return null;
    const program = link(gl);
    if (!program) return null;
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    const { geometry } = kind === 'street' ? buildStreet() : buildParty();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, geometry, gl.STATIC_DRAW);
    for (const [attribute, count, offset] of [['point', 3, 0], ['pigment', 3, 12], ['material', 1, 24]]) {
      const location = gl.getAttribLocation(program, attribute);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, count, gl.FLOAT, false, 28, offset);
    }
    const names = ['grow', 'guests', 'scale', 'aspect', 'azimuth', 'lift', 'shade', 'cell', 'sunSlope', 'inkTint', 'inkAmount', 'pointer'];
    const locations = Object.fromEntries(names.map(name => [name, gl.getUniformLocation(program, name)]));
    gl.uniform1f(locations.shade, kind === 'street' ? 1 : 0);
    gl.uniform3f(locations.inkTint, ...inkTint);
    gl.uniform1f(locations.inkAmount, inkAmount);
    gl.uniform1f(locations.lift, lift);
    return ({ grow = 1, guests = 8, azimuth = .38, sun = [.47, -.36], cell = 2, pointer = [-999, -999, 0] } = {}) => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      const aspect = width / height;
      gl.viewport(0, 0, width, height);
      gl.uniform1f(locations.grow, grow);
      gl.uniform1f(locations.guests, guests);
      gl.uniform1f(locations.azimuth, azimuth);
      gl.uniform1f(locations.scale, Math.min(.19, aspect * fit));
      gl.uniform1f(locations.aspect, aspect);
      gl.uniform1f(locations.cell, cell * ratio);
      gl.uniform2f(locations.sunSlope, sun[0], sun[1]);
      gl.uniform3f(locations.pointer, pointer[0] * ratio, height - pointer[1] * ratio, pointer[2] * ratio);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, geometry.length / 7);
    };
  }

  window.yelsedScenes = { create };
})();
