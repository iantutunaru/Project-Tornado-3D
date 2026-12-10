// The meshes the cues and the goal marker draw with (cues.ts, TOR-T12-Q41, Q6): the outline hull, the pin and the
// pillar. View only.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Part } from './models.ts';

/** A model's outline hull: its parts' positions in one geometry, welded so each corner has one smooth normal (Synty's
 * flat faces split their corners, and a hull pushed along split normals tears open at every edge). One draw a model. */
export function outlineGeometry(parts: readonly Part[]): THREE.BufferGeometry {
  const bare = parts.map((p) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', p.geometry.getAttribute('position'));
    if (p.geometry.index) g.setIndex(p.geometry.index);
    return g;
  });
  const merged = mergeGeometries(bare, false)!;
  const welded = mergeVertices(merged, 1e-3);
  welded.computeVertexNormals();
  return welded;
}

/** The outline: the hull's back faces, each corner pushed out along its normal by `thick` times its distance from the
 * camera, so the line keeps about the same width on screen at every size step. A thing shrunk to nothing (lifted) is
 * sent off screen, since its normal would have no length. Unlit, in one colour. */
export function outlineMaterial(color: number, thick: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uThick: { value: thick } },
    side: THREE.BackSide,
    vertexShader: /* glsl */ `
      uniform float uThick;
      void main() {
        mat4 im = mat4(1.0);
        #ifdef USE_INSTANCING
        im = instanceMatrix;
        #endif
        float s = length(im[0].xyz);
        if (s < 1e-3) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        vec4 mv = modelViewMatrix * im * vec4(position, 1.0);
        vec3 n = normalize(mat3(modelViewMatrix) * mat3(im) * normal);
        mv.xyz += n * uThick * -mv.z * min(s, 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() { gl_FragColor = vec4(uColor, 1.0); }`,
  });
}

/** The wall ring (cues.ts, TOR-T20-Q8): a flat band round a box of half sides hx, hz on the ground plane (x, z), from
 * `gap` outside it to `gap + width`, its corners rounded; black, its alpha 1 at the inner edge and 0 at the outer (a
 * colour attribute of four, so the material's vertexColors draws it as alpha). Lies at y 0; the caller lifts it. */
export function wallRingGeometry(hx: number, hz: number, gap: number, width: number, arc = 5): THREE.BufferGeometry {
  // One contour round the box at distance d: each corner an arc of `arc` segments about the box's corner.
  const contour = (d: number): [number, number][] => {
    const pts: [number, number][] = [];
    const cs: [number, number, number][] = [[hx, hz, 0], [-hx, hz, Math.PI / 2], [-hx, -hz, Math.PI], [hx, -hz, (3 * Math.PI) / 2]];
    for (const [cx, cz, a0] of cs) {
      for (let k = 0; k <= arc; k++) {
        const a = a0 + (k / arc) * (Math.PI / 2);
        pts.push([cx + d * Math.cos(a), cz + d * Math.sin(a)]);
      }
    }
    return pts;
  };
  const inner = contour(gap);
  const outer = contour(gap + width);
  const n = inner.length;
  const pos: number[] = [];
  const col: number[] = [];
  for (let k = 0; k < n; k++) {
    pos.push(inner[k][0], 0, inner[k][1], outer[k][0], 0, outer[k][1]);
    col.push(0, 0, 0, 1, 0, 0, 0, 0);
  }
  const idx: number[] = [];
  for (let k = 0; k < n; k++) {
    const a = 2 * k;
    const b = 2 * ((k + 1) % n);
    // The material draws both sides, so the winding does not matter.
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  g.setIndex(idx);
  return g;
}

/** The pin: an upside-down four-sided gem, 1 m tall, its point at the origin, white and unlit with a darker lower half
 * so it keeps its shape on pale ground. */
export function pinGeometry(): THREE.BufferGeometry {
  const top = new THREE.ConeGeometry(0.42, 0.35, 4, 1).translate(0, 0.825, 0);
  const point = new THREE.ConeGeometry(0.42, 0.65, 4, 1).rotateX(Math.PI).translate(0, 0.325, 0);
  const shade = (g: THREE.BufferGeometry, v: number) => {
    const n = g.getAttribute('position').count;
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n * 3).fill(v), 3));
    return g;
  };
  return mergeGeometries([shade(top.toNonIndexed(), 1), shade(point.toNonIndexed(), 0.5)], false)!;
}

export function pinMaterial(color: number): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({ color, vertexColors: true, fog: false });
}

/** The pillar: an open cylinder 1 m tall and 1 m across, added to what is behind it. Its light fades from the foot to
 * nothing at the top (TOR-T12-Q71), or with `foot` set rises from that share at the foot to full near the top, fading
 * only over its last 15% so the open end shows no hard rim (TOR-T12-Q78). */
export function pillarGeometry(): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0);
}

export function pillarMaterial(color: number, strength: number, foot?: number): THREE.ShaderMaterial {
  const rise = foot !== undefined;
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uFoot: { value: foot ?? 0 } },
    defines: rise ? { RISE: '' } : {},
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying float vH;
      void main() {
        vH = position.y;
        mat4 im = mat4(1.0);
        #ifdef USE_INSTANCING
        im = instanceMatrix;
        #endif
        gl_Position = projectionMatrix * modelViewMatrix * im * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uStrength, uFoot;
      varying float vH;
      void main() {
        float h = clamp(vH, 0.0, 1.0);
        #ifdef RISE
        float a = mix(uFoot, 1.0, h) * (1.0 - smoothstep(0.85, 1.0, h)) * uStrength;
        #else
        float a = pow(1.0 - h, 1.6) * uStrength;
        #endif
        gl_FragColor = vec4(uColor * a, 1.0);
      }`,
  });
}
