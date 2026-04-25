/**
 * Shaders GLSL utilisés par les ShaderMaterial d'oeuvres (transition d'image, effet wave).
 *
 * vertex : déformation du plan via simplex noise 3D (uIndex < 3) ou sinus (uIndex >= 6).
 * fragment : transition entre deux textures (uCurrTex/uNextTex) pilotée par uProg,
 *            avec gestion de l'uFlip pour les murs orientés inversement.
 */

export const OEUVRE_TRANSITION_VERTEX_SHADER = /* glsl */ `
        precision mediump float;
        varying vec2 vUv;
        varying float wave;
        uniform float uTime;
        uniform float uProg;
        uniform float uFlip;
        uniform float uIndex;
        vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
        vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
        float snoise(vec3 v) {
          const vec2 C = vec2(1.0/6.0, 1.0/3.0);
          const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
          vec3 i = floor(v + dot(v, C.yyy));
          vec3 x0 = v - i + dot(i, C.xxx);
          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min(g.xyz, l.zxy);
          vec3 i2 = max(g.xyz, l.zxy);
          vec3 x1 = x0 - i1 + C.xxx;
          vec3 x2 = x0 - i2 + C.yyy;
          vec3 x3 = x0 - D.yyy;
          i = mod289(i);
          vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
          float n_ = 0.142857142857;
          vec3 ns = n_ * D.wyz - D.xzx;
          vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_);
          vec4 x = x_ * ns.x + ns.yyyy;
          vec4 y = y_ * ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);
          vec4 b0 = vec4(x.xy, y.xy);
          vec4 b1 = vec4(x.zw, y.zw);
          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));
          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
          vec3 p0 = vec3(a0.xy, h.x);
          vec3 p1 = vec3(a0.zw, h.y);
          vec3 p2 = vec3(a1.xy, h.z);
          vec3 p3 = vec3(a1.zw, h.w);
          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
          p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
        }
        void main() {
          vec3 pos = position;
          if (uIndex < 3.0) {
            pos.z += snoise(vec3(pos.x * 4.0 + uTime, pos.y, 0.0)) * uProg;
            wave = pos.z;
            pos.z *= 3.0;
          } else if (uIndex < 6.0) {
            wave = 0.0;
          } else {
            pos.z += sin(pos.y * 5.0 + uTime) * 2.0 * uProg;
            wave = pos.z;
          }
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `;

export const OEUVRE_TRANSITION_FRAGMENT_SHADER = /* glsl */ `
        precision mediump float;
        varying vec2 vUv;
        varying float wave;
        uniform sampler2D uCurrTex;
        uniform sampler2D uNextTex;
        uniform float uTime;
        uniform float uProg;
        uniform float uIndex;
        uniform float uFlip;
        void main() {
          vec2 uv = vUv;
          // uFlip retourne les deux textures : le mesh mur arrière est orienté en sens inverse
          vec2 uvCurr = uFlip > 0.5 ? vec2(1.0 - uv.x, uv.y) : uv;
          vec2 dUv   = uFlip > 0.5 ? vec2(1.0 - uv.x, uv.y) : uv;
          vec3 finalColor;
          if (uIndex < 6.0) {
            float count = 10.0;
            float smoothness = 0.5;
            float pr = smoothstep(-smoothness, 0.0, dUv.y - (1.0 - uProg) * (1.0 + smoothness));
            float s = 1.0 - step(pr, fract(count * dUv.y));
            vec4 currTex = texture2D(uCurrTex, uvCurr);
            vec4 nextTex = texture2D(uNextTex, dUv);
            finalColor = mix(currTex.rgb, nextTex.rgb, s);
          } else {
            uvCurr.y += wave * 0.05;
            float r = texture2D(uCurrTex, uvCurr).r;
            float g = texture2D(uCurrTex, uvCurr).g;
            float b = texture2D(uCurrTex, uvCurr + vec2(0.0, -0.02) * uProg).b;
            finalColor = vec3(r, g, b);
          }
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `;
