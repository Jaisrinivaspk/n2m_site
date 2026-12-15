/**
 * Hero background shader.
 *
 * A dark brushed-metal field with heat flowing across it in the brand ramp
 * (black → deep red → red → ember → amber), cut by motorsport speed streaks
 * that drift to the right. The pointer adds a warm bloom that the flow bends
 * around, so the surface feels like it reacts to you rather than looping.
 */

export const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Fullscreen clip-space quad — independent of the camera.
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2  uRes;
  uniform vec2  uMouse;      // 0..1, already smoothed on the CPU
  uniform float uIntensity;  // 0..1 entrance fade

  varying vec2 vUv;

  // --- simplex noise (Ashima / webgl-noise, 2D) --------------------------
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                       -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                            + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
                            dot(x12.zw, x12.zw)), 0.0);
    m = m * m; m = m * m;
    vec3 x  = 2.0 * fract(p * C.www) - 1.0;
    vec3 h  = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * snoise(p);
      p *= 2.02;
      amp *= 0.5;
    }
    return v;
  }

  // Brand heat ramp. Weighted heavily toward the dark end: red only appears
  // in the top third of the range and amber only at the very peaks, so the
  // surface reads as dark metal catching light rather than molten rock.
  vec3 ramp(float t) {
    t = clamp(t, 0.0, 1.0);
    vec3 c0 = vec3(0.022, 0.022, 0.029); // void
    vec3 c1 = vec3(0.055, 0.047, 0.055); // graphite
    vec3 c2 = vec3(0.140, 0.034, 0.040); // oxblood
    vec3 c3 = vec3(0.560, 0.080, 0.070); // deep red
    vec3 c4 = vec3(0.960, 0.300, 0.060); // ember

    vec3 c = mix(c0, c1, smoothstep(0.00, 0.42, t));
    c = mix(c, c2, smoothstep(0.42, 0.66, t));
    c = mix(c, c3, smoothstep(0.66, 0.86, t));
    c = mix(c, c4, smoothstep(0.86, 1.00, t));
    return c;
  }

  void main() {
    // Aspect-corrected coordinates so the flow never stretches.
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);

    float t = uTime * 0.055;

    // Pointer bloom.
    vec2 m = (uMouse - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    float mDist = length(p - m);
    float bloom = exp(-mDist * 2.6);

    // Domain-warped flow: noise displacing the lookup of more noise. The warp
    // is kept gentle — heavy warping turns this into swirled marble, which is
    // the wrong material entirely.
    vec2 q = vec2(fbm(p * 0.62 + vec2(0.0, t)),
                  fbm(p * 0.62 + vec2(5.2, 1.3 - t)));

    vec2 r = vec2(fbm(p * 0.80 + 1.25 * q + vec2(1.7 - t * 1.1, 9.2)),
                  fbm(p * 0.80 + 1.25 * q + vec2(8.3, 2.8 + t * 0.9)));

    float heat = fbm(p * 0.70 + 1.15 * r + vec2(t * 0.55, 0.0));
    heat = heat * 0.5 + 0.5;

    // Concentrate the glow in the lower-right corner, well clear of the
    // headline, and let the rest of the frame fall away to near black.
    vec2 focus = vec2(0.58, -0.22);
    float fall = 1.0 - smoothstep(0.08, 1.45, length(p - focus));
    heat = mix(0.16, heat * 1.12, fall);
    heat += bloom * 0.18;

    // Brushed-metal micro-grain.
    heat += snoise(vec2(p.x * 220.0, p.y * 7.0)) * 0.022;

    // Speed streaks drifting right, thinned by the flow itself.
    float lane = p.y * 22.0 + fbm(p * 1.4 + t) * 2.0;
    float streak = smoothstep(0.90, 1.0, sin(lane - uTime * 1.1) * 0.5 + 0.5);
    streak *= smoothstep(0.48, 0.88, heat) * fall * 0.42;

    vec3 col = ramp(heat);
    col += vec3(1.0, 0.62, 0.20) * streak;
    col += vec3(1.0, 0.34, 0.12) * bloom * 0.12;

    // Vignette, then clamp the floor so it is never pure black.
    float vig = 1.0 - smoothstep(0.40, 1.35, length((uv - 0.5) * 2.0));
    col *= mix(0.30, 1.0, vig);
    col = max(col, vec3(0.021, 0.021, 0.027));

    // Dither to stop banding across the large dark gradient.
    float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (dither - 0.5) / 255.0;

    gl_FragColor = vec4(col * uIntensity, 1.0);
  }
`;
