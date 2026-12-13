import * as T from "three";

export const tau = Math.PI * 2;
export const cyan = 0x88faff;
export const gold = 0xffc581;
export type Frame = { time: number; scroll: number; x: number; y: number; focus: number; aspect: number };
export type Model = { root: T.Group; update: (frame: Frame) => void };

export function randomSequence(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export function group(parent: T.Object3D) {
  const node = new T.Group();
  parent.add(node);
  return node;
}

export function mesh<G extends T.BufferGeometry, M extends T.Material>(
  parent: T.Object3D,
  geometry: G,
  material: M,
  x = 0,
  y = 0,
  z = 0,
) {
  const object = new T.Mesh(geometry, material);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

export function solid(color: number) {
  return new T.MeshStandardMaterial({ color, metalness: 0.34, roughness: 0.39 });
}

export function ink(color: number, opacity = 1) {
  return new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });
}

// Analytical studio reflections keep small bevels legible without an HDR download.
export function polished(tint: number, opacity = 1, rainbow = 0.18) {
  return new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(tint) }, alpha: { value: opacity }, rainbow: { value: rainbow } },
    transparent: opacity < 1,
    depthWrite: opacity === 1,
    vertexShader: `
      varying vec3 N;
      void main() {
        N = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 N;
      uniform float alpha, rainbow;
      uniform vec3 tint;
      void main() {
        vec3 n = normalize(N);
        vec3 r = reflect(vec3(0.,0.,-1.), n);
        float rim = pow(1. - abs(n.z), 2.);
        float band = r.y + r.x*.42 + .12*sin(6.*r.z);
        float strip = 1.2*exp(-abs(band-.46)*15.) + .6*exp(-abs(band+.64)*25.);
        vec3 hue = .5+.5*cos(4.*r.x + r.z*3. + vec3(.2, 2.2, 4.));
        vec3 base = tint*(.14 + .8*pow(r.y*.5+.5, 2.) + .5*rim);
        vec3 light = mix(vec3(.7,.89,1.),vec3(1.,.72,.42), smoothstep(-.3,.9,r.x));
        vec3 col = base + hue*rainbow*(.1+rim) + light*(strip+.6*rim);
        col += 2.5*pow(max(0.,dot(r, normalize(vec3(-.6,.7,-.4)))), 34.);
        gl_FragColor = vec4(col, min(1.,alpha + rim*.55 + strip*.3));
        #include <colorspace_fragment>
      }`,
  });
}

export function segments(parent: T.Object3D, vertices: number[], color: number, opacity: number) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  const lines = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  parent.add(lines);
  return lines;
}

export function loop(parent: T.Object3D, points: T.Vector3[], color: number, opacity: number) {
  const line = new T.LineLoop(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
  );
  parent.add(line);
  return line;
}

export function hoop(parent: T.Object3D, radius: number, width: number, color: number, opacity = 1) {
  return mesh(parent, new T.TorusGeometry(radius, width, 6, 100), ink(color, opacity));
}

// Each point has a sharp core and soft halo in one draw call. Sizes are in local scene units.
export type Spark = [number, number, number, number, number];
export function lights(parent: T.Object3D, dots: Spark[], opacity = 1, softness = 0.16) {
  const geometry = new T.BufferGeometry();
  const positions: number[] = [],
    colors: number[] = [],
    sizes: number[] = [];
  for (const [x, y, z, size, color] of dots) {
    positions.push(x, y, z);
    colors.push(...new T.Color(color).toArray());
    sizes.push(size);
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("tint", new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("size", new T.Float32BufferAttribute(sizes, 1));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { opacity: { value: opacity }, softness: { value: softness }, pixels: { value: 1 } },
    vertexShader: `
      attribute float size;
      attribute vec3 tint;
      uniform float pixels;
      varying vec3 shade;
      void main() {
        shade = tint;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_PointSize = clamp(size * pixels * length(modelViewMatrix[0].xyz), 1., 450.);
      }`,
    fragmentShader: `
      varying vec3 shade;
      uniform float opacity, softness;
      void main() {
        float d = length(gl_PointCoord - .5)*2.;
        float core = 1. - smoothstep(softness*.45, softness, d);
        float a = core + .49*pow(max(1.-d,0.), 3.);
        gl_FragColor = vec4(shade + core*.26, a*opacity);
        #include <colorspace_fragment>
      }`,
  });
  const points = new T.Points(geometry, material);
  points.onBeforeRender = (renderer) => {
    material.uniforms.pixels.value = renderer.getPixelRatio();
  };
  parent.add(points);
  return points;
}

export function orbit(parent: T.Object3D, radius: number, color: number, opacity: number, count = 1) {
  const track = group(parent);
  loop(
    track,
    Array.from({ length: 144 }, (_, i) => {
      const a = (tau * i) / 144;
      return new T.Vector3(radius * Math.cos(a), radius * Math.sin(a), 0);
    }),
    color,
    opacity,
  );
  const travelers = group(track);
  const dust: Spark[] = [];
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < 15; j++) {
      const a = (i * tau) / count - j * 0.014;
      dust.push([radius * Math.cos(a), radius * Math.sin(a), 0, j ? 0.035 * (1 - j / 15) : 0.17, color]);
    }
  }
  lights(travelers, dust);
  return { track, travelers };
}
