import * as T from "three";
import {
  cyan,
  gold,
  group,
  hoop,
  ink,
  lights,
  loop,
  mesh,
  orbit,
  polished,
  randomSequence,
  segments,
  tau,
  type Model,
  type Spark,
} from "./materials";

export function network(): Model {
  const root = new T.Group(),
    globe = group(root),
    nodes = group(globe);
  const random = randomSequence(131);
  const radius = 0.77;
  const geometry = new T.IcosahedronGeometry(radius, 2);
  mesh(nodes, geometry, polished(0x00404d, 0.19, 0.022));
  const frame = new T.EdgesGeometry(geometry);
  const wire = new T.LineSegments(
    frame,
    new T.LineBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
    }),
  );
  nodes.add(wire);
  const positions = geometry.getAttribute("position");
  const stars: Spark[] = [],
    nodesAt: T.Vector3[] = [];
  for (let i = 0; i < positions.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(positions, i);
    if (nodesAt.some((p) => p.distanceTo(v) < 0.001)) continue;
    nodesAt.push(v);
    stars.push([v.x, v.y, v.z, 0.1 + random() * 0.165, cyan]);
  }
  const connections: number[] = [];
  const dots: Spark[] = [];
  for (let i = 0; i < 540; i++) {
    const v = new T.Vector3().setFromSphericalCoords(
      radius * (random() * 0.65 + 0.31),
      Math.acos(random() * 2 - 1),
      tau * random(),
    );
    dots.push([v.x, v.y, v.z, random() * 0.086, random() < 0.1 ? gold : cyan]);
    if (i < 68) connections.push(...v.toArray(), ...nodesAt[i].toArray());
  }
  segments(nodes, connections, cyan, 0.26);
  lights(nodes, dots, 0.83);
  const twinkle = lights(nodes, stars);
  const ringData = [
    [0.87, 0.3],
    [0.86, -0.34],
    [0.93, 0.05],
  ];
  const rings = ringData.map(([radius, angle], i) => {
    const arc = orbit(globe, radius, gold, 1, 2);
    arc.track.rotation.set(1.37 + i * 0.1, 0, angle, "ZXY");
    hoop(arc.track, radius - 0.006, 0.0035, gold, 0.83);
    return arc;
  });
  const rays = group(globe);
  for (const color of [cyan, gold]) {
    const vertices: number[] = [],
      tips: Spark[] = [];
    for (let j = 0; j < 25; j++) {
      const a = ((j + random()) * tau) / 25;
      const vector = new T.Vector3(Math.cos(a), Math.sin(a), random() * 0.84 - 0.42).normalize();
      const start = vector.clone().multiplyScalar(0.76);
      const end = vector.clone().multiplyScalar(1.08 + random() * 0.48);
      vertices.push(...start.toArray(), ...end.toArray());
      tips.push([end.x, end.y, end.z, 0.076 + random() * 0.082, color]);
    }
    segments(rays, vertices, color, 0.47);
    lights(rays, tips, 0.9);
  }
  const base = group(root);
  base.position.y = -1.03;
  base.rotation.x = -1.35;
  for (let i = 0; i < 7; i++) {
    const r = [0.15, 0.31, 0.6, 0.66, 0.79, 1.08, 1.36][i];
    if (i < 5) hoop(base, r, 0.007, cyan, i % 2 ? 0.35 : 0.86);
    else
      loop(
        base,
        Array.from(
          { length: 128 },
          (_, k) => new T.Vector3(r * Math.cos((k * tau) / 128), r * Math.sin((k * tau) / 128), 0),
        ),
        cyan,
        0.21,
      );
  }
  const plinth = mesh(base, new T.CylinderGeometry(0.78, 0.85, 0.053, 90), ink(0x122433), 0, 0, -0.04);
  plinth.rotation.x = Math.PI / 2;
  const beacon = lights(
    base,
    [
      [0, 0, 0.02, 1.62, cyan],
      [0, 0, 0.04, 0.28, 0xffffff],
    ],
    1,
    0.06,
  );
  const particles: Spark[] = [];
  for (let i = 0; i < 78; i++)
    particles.push([random() * 0.62 - 0.31, random() * 0.46, random() * 0.22 - 0.11, 0.035 * random(), cyan]);
  const stream = lights(root, particles, 0.8);
  stream.position.y = -1.03;
  return {
    root,
    update: ({ time, x, y, scroll, focus }) => {
      nodes.rotation.set(0.45 + y * 0.32 + scroll * 0.52, time * 0.17 + x * 0.38, 0.2);
      globe.position.y = 0.075 + Math.sin(time * 1.1) * 0.034;
      globe.position.x = x * 0.037;
      rays.rotation.z = time * 0.024;
      rays.scale.setScalar(0.97 + 0.026 * Math.sin(time * 1.4) + 0.11 * focus);
      twinkle.material.uniforms.opacity.value = 0.91 + 0.09 * Math.sin(time * 2);
      beacon.material.uniforms.opacity.value = 0.83 + 0.15 * Math.sin(time * 2);
      stream.rotation.y = time * 0.84;
      rings.forEach(({ track, travelers }, i) => {
        track.position.y = Math.sin(time * 0.59 + i * 2.1) * 0.28;
        track.rotation.x = 1.3 + Math.cos(time * 0.43 + i) * 0.18;
        travelers.rotation.z = time * (0.75 + i * 0.27) + i * 2;
      });
    },
  };
}
