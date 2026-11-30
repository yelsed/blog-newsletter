/**
 * The two fragment shaders of the field, as approved in the design (option D). One full-canvas triangle each;
 * every screen cell is one fragment, and everything is drawn in ordered dither from three or four tones.
 */

export const vertexShader = 'attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }'

export const fieldUniforms = [
  'cells', 'pitch', 'scrollCell', 'sun', 'horizon', 'glowSize', 'reach', 'recede', 'farZone', 'eyeDistance', 'toward', 'time',
  'pageSize', 'shadeColor', 'fieldColor', 'glowColor', 'dryColor', 'wooded', 'casters', 'standing', 'calmZones',
] as const

export const skyUniforms = [
  'cells', 'pitch', 'sun', 'horizon', 'sunRadius', 'glowSize', 'time', 'shadeColor', 'fieldColor', 'glowColor', 'discColor',
  'landColor', 'leafColor', 'wooded',
] as const

/** The ground: light under the sun, shadows of everything in the caster mask, slow clouds, straw and loose blades. */
export const fieldFragmentShader = `
precision highp float;
uniform vec2 cells;
uniform float pitch;
uniform float scrollCell;
uniform vec2 sun;
uniform float horizon;
uniform float glowSize;
uniform float reach;
uniform float recede;
uniform float farZone;
uniform float eyeDistance;
uniform vec2 toward;
uniform float time;
uniform vec2 pageSize;
uniform sampler2D casters;
uniform sampler2D standing;
uniform sampler2D calmZones;
uniform vec3 shadeColor;
uniform vec3 fieldColor;
uniform vec3 glowColor;
uniform vec3 dryColor;
uniform float wooded;
float bayer2(vec2 square) { return square.y < 1.0 ? square.x * 2.0 : 3.0 - square.x * 2.0; }
float hash(vec2 corner) { return fract(sin(dot(corner, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 position) {
  vec2 corner = floor(position);
  vec2 blend = fract(position);
  blend = blend * blend * (3.0 - 2.0 * blend);
  return mix(mix(hash(corner), hash(corner + vec2(1.0, 0.0)), blend.x), mix(hash(corner + vec2(0.0, 1.0)), hash(corner + vec2(1.0, 1.0)), blend.x), blend.y);
}
void main() {
  vec2 cell = vec2(floor(gl_FragCoord.x), cells.y - 1.0 - floor(gl_FragCoord.y));
  vec2 view = (cell + 0.5) * pitch;
  vec2 page = vec2(view.x, view.y + scrollCell * pitch);
  // The field is a wide belt that runs up the screen and turns over a roller whose top is the horizon. It is seen in true perspective
  // from a point in front of the horizon line. This finds where on the belt each screen cell looks; content is placed by the same projection.
  float ahead = view.y - horizon;
  float turned = 0.0;
  if (farZone > 0.0 && ahead < farZone) {
    float least = 0.0;
    float most = 1.5708;
    for (int attempt = 0; attempt < 12; attempt++) {
      float guess = (least + most) * 0.5;
      float landed = farZone * (1.0 - sin(guess)) * eyeDistance / (eyeDistance + farZone * (1.0 - cos(guess)));
      if (landed > ahead) least = guess; else most = guess;
    }
    turned = (least + most) * 0.5;
    float size = eyeDistance / (eyeDistance + farZone * (1.0 - cos(turned)));
    float middle = cells.x * pitch * 0.5;
    page.y += farZone * (1.0 - turned) - ahead;
    page.x = middle + (view.x - middle) / size;
  }
  // The ground starts at the horizon. Light pools under the sun and the far ground is hazy.
  float depth = max(view.y - horizon, 0.0);
  float aside = sun.x - view.x;
  float glow = exp(-aside * aside / (glowSize * glowSize)) * exp(-depth / (glowSize * 1.5));
  float farHaze = exp(-depth / 130.0);

  // Everything in the caster mask throws a shadow. The sun is far away, so all shadows run parallel.
  float shadow = 0.0;
  vec2 grain = mod(vec2(cell.x, cell.y + scrollCell), 4.0);
  float jitter = (4.0 * bayer2(mod(grain, 2.0)) + bayer2(floor(grain * 0.5))) / 16.0;
  for (int index = 0; index < 28; index++) {
    float along = (float(index) + jitter) / 28.0;
    float cover = texture2D(casters, (page + toward * reach * along) / pageSize).a;
    shadow = max(shadow, cover * (1.0 - along * 0.8));
  }

  // Slow clouds: soft patches of shade that drift over the field.
  float drift = noise(vec2(page.x / 430.0, page.y / 430.0 * (1.0 + 2.5 * farHaze)) + vec2(time * 0.021, time * 0.008));
  // Far away the ground loses its detail: shadows fade out first, then light and cloud, until only haze is left.
  // Flowers stand up: their shadow is drawn hinged at the foot. Small text keeps a calm patch of ground, without shadow or speckle.
  float calm = texture2D(calmZones, page / pageSize).a;
  shadow = max(shadow, texture2D(standing, page / pageSize).a * 0.92);
  shadow *= (farZone > 0.0 ? smoothstep(0.0, 40.0, depth) : smoothstep(recede * 0.3, recede, depth)) * (1.0 - calm);
  float level = 0.5 + 0.5 * glow - 0.5 * shadow * (1.0 - 0.45 * glow) - 0.13 * smoothstep(0.52, 0.86, drift);
  if (farZone <= 0.0) level = mix(level, 0.5, exp(-depth / 40.0));
  level = mix(level, 0.5, calm);
  // The top of the roller faces the sky, so the ground catches more light as it turns over.
  level += 0.24 * sin(turned) * sin(turned);

  vec2 pixel = mod(vec2(cell.x, cell.y + scrollCell), 4.0);
  float threshold = (4.0 * bayer2(mod(pixel, 2.0)) + bayer2(floor(pixel * 0.5)) + 0.5) / 16.0;
  // Wooded scene: the ground is grass with wide, flat patches of dry straw and loose darker blades.
  vec3 ground = fieldColor;
  if (wooded > 0.5) {
    float strawPatch = noise(vec2(page.x / 280.0, page.y / 95.0) + 40.0) * 0.7 + noise(vec2(page.x / 75.0, page.y / 28.0)) * 0.3;
    if (smoothstep(0.54, 0.7, strawPatch) * (1.0 - calm) > threshold) ground = dryColor;
  }
  vec3 color = level < 0.5 ? (level * 2.0 > threshold ? ground : shadeColor) : ((level - 0.5) * 2.0 > threshold ? glowColor : ground);
  if (wooded > 0.5 && calm < 0.5 && level < 0.8 && hash(floor(page / pitch)) > 0.972) color = shadeColor;

  gl_FragColor = vec4(color, 1.0);
}
`

/** The sky above the horizon: the sun, its glow, clouds and the tree line. */
export const skyFragmentShader = `
precision highp float;
uniform vec2 cells;
uniform float pitch;
uniform vec2 sun;
uniform float horizon;
uniform float sunRadius;
uniform float glowSize;
uniform float time;
uniform vec3 shadeColor;
uniform vec3 fieldColor;
uniform vec3 glowColor;
uniform vec3 discColor;
uniform vec3 landColor;
uniform vec3 leafColor;
uniform float wooded;
float bayer2(vec2 square) { return square.y < 1.0 ? square.x * 2.0 : 3.0 - square.x * 2.0; }
float hash(vec2 corner) { return fract(sin(dot(corner, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 position) {
  vec2 corner = floor(position);
  vec2 blend = fract(position);
  blend = blend * blend * (3.0 - 2.0 * blend);
  return mix(mix(hash(corner), hash(corner + vec2(1.0, 0.0)), blend.x), mix(hash(corner + vec2(0.0, 1.0)), hash(corner + vec2(1.0, 1.0)), blend.x), blend.y);
}
float peaks(float along, float scale, float seed) {
  float broad = noise(vec2(along / scale, seed));
  float sharp = 1.0 - abs(2.0 * noise(vec2(along / (scale * 0.4), seed + 4.0)) - 1.0);
  return broad * 0.65 + sharp * 0.35;
}
void main() {
  vec2 cell = vec2(floor(gl_FragCoord.x), cells.y - 1.0 - floor(gl_FragCoord.y));
  vec2 view = (cell + 0.5) * pitch;
  vec2 pixel = mod(cell, 4.0);
  float threshold = (4.0 * bayer2(mod(pixel, 2.0)) + bayer2(floor(pixel * 0.5)) + 0.5) / 16.0;
  float away = distance(sun, view);
  float glow = exp(-away * away / (glowSize * glowSize));
  float low = view.y / horizon;
  float clouds = smoothstep(0.52, 0.8, noise(vec2(view.x / 230.0 + time * 0.03, view.y / 58.0)) * 0.7 + noise(vec2(view.x / 90.0 + time * 0.045, view.y / 30.0)) * 0.3);
  float level = 0.1 + 0.55 * low * low + 0.55 * glow + 0.32 * clouds;
  vec3 color = level < 0.5 ? (level * 2.0 > threshold ? fieldColor : shadeColor) : ((level - 0.5) * 2.0 > threshold ? glowColor : fieldColor);
  float rim = (1.0 - smoothstep(sunRadius * 0.7, sunRadius * 1.3, away)) * (1.0 - 0.85 * clouds);
  if (rim > threshold) color = discColor;
  // Two ranges of far mountains stand in front of the sun. Their feet fade into the haze.
  float rise = min(horizon * 0.5, 88.0);
  if (wooded > 0.5) {
    // A far wood with pointed tops, and nearer trees that stand tall at the left and fall away into the distance.
    float teeth = 1.0 - abs(2.0 * fract(view.x / 15.0 + noise(vec2(view.x / 50.0, 7.0))) - 1.0);
    float farWood = horizon - rise * (0.2 + 0.12 * noise(vec2(view.x / 90.0, 3.0)) + 0.08 * teeth);
    float side = view.x / (cells.x * pitch);
    float mass = 0.26 + 0.74 * pow(1.0 - side, 2.6) + 0.3 * smoothstep(0.88, 1.0, side);
    float crowns = 0.55 * noise(vec2(view.x / 34.0, 9.0)) + 0.45 * noise(vec2(view.x / 11.0, 5.0));
    float nearWood = horizon - rise * 1.55 * mass * (0.45 + 0.55 * crowns);
    if (view.y > nearWood) {
      float lit = clamp(1.0 - (view.y - nearWood) / (rise * 0.45), 0.0, 1.0) * noise(vec2(view.x / 7.0, view.y / 7.0));
      color = lit > 0.4 + 0.3 * threshold ? leafColor : landColor;
    } else if (view.y > farWood) color = threshold < 0.82 ? landColor : fieldColor;
    gl_FragColor = vec4(color, 1.0);
    return;
  }
  float farTop = horizon - rise * (0.3 + 0.7 * peaks(view.x, 210.0, 3.0));
  float nearTop = horizon - rise * 0.5 * (0.25 + 0.75 * peaks(view.x + 500.0, 120.0, 9.0));
  if (view.y > nearTop) color = threshold < 0.92 - 0.8 * (view.y - nearTop) / (horizon - nearTop) ? shadeColor : fieldColor;
  else if (view.y > farTop) color = threshold < 0.5 - 0.38 * (view.y - farTop) / (horizon - farTop) ? shadeColor : fieldColor;
  gl_FragColor = vec4(color, 1.0);
}
`
