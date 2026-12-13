import * as T from "three";
import {
  cyan,
  gold,
  group,
  lights,
  mesh,
  polished,
  randomSequence,
  segments,
  tau,
  type Model,
  type Spark,
} from "./materials";

export function terrain(): Model {
  const root = new T.Group();
  const random = randomSequence(333);
  const dots: Spark[] = [],
    grid: number[] = [];
  const rows = 50,
    columns = 135;
  const floor = group(root);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const x = ((col + random() * 0.85) / columns - 0.5) * 2.85,
        z = ((row + random() * 0.85) / rows) * 2 - 1;
      const size = (random() > 0.97 ? 0.049 : 0.005 + random() * 0.02) * (1 - Math.abs(z) * 0.78);
      dots.push([x, 0, z, size, random() > 0.9 ? cyan : 0xadd9ff]);
    }
  }
  const sea = lights(floor, dots, 0.48, 0.23);
  const points = sea.geometry.getAttribute("position");
  for (let i = 0; i < 42; i++) {
    const x = (i / 42 - 0.5) * 2.9;
    grid.push(x * 0.58, -0.24, -1, x * 1.2, -0.24, 1);
    if (i % 2 === 0) grid.push(-1.7, -0.24, i / 21 - 1, 1.7, -0.24, i / 21 - 1);
  }
  segments(floor, grid, 0x84bde2, 0.08);
  const stems: number[] = [],
    ends: Spark[] = [];
  for (let i = 0; i < 72; i++) {
    const x = random() * 2.3 - 1.15,
      y = 0.06 + random() * 0.81;
    stems.push(x, -0.07, -0.5, x, y, -0.5);
    ends.push([x, y, -0.5, random() * 0.052, 0xc6dff7]);
  }
  const towers = group(root);
  segments(towers, stems, 0x81cdee, 0.056);
  lights(towers, ends, 0.55);
  return {
    root,
    update: ({ time, aspect, scroll, x }) => {
      floor.scale.x = towers.scale.x = aspect;
      floor.rotation.x = 0.39 + scroll * 0.19;
      floor.position.set(x * 0.041, -0.22 + scroll * 0.12, 0);
      for (let i = 0; i < points.count; i++) {
        const u = points.getX(i),
          v = points.getZ(i);
        points.setY(
          i,
          0.132 * Math.sin(u * 7 + v * 3 + time * 0.64) +
            0.093 * Math.sin(v * 5 - u * 4 - time * 0.79) +
            0.025 * Math.sin(u * 12 + time * 1.6),
        );
      }
      points.needsUpdate = true;
    },
  };
}

export function atmosphere(): Model {
  const root = new T.Group(),
    shards = group(root);
  const random = randomSequence(42);
  const mist: Spark[] = [];
  for (let i = 0; i < 440; i++) {
    mist.push([
      random() * 2.2 - 1.1,
      random() * 2.36 - 1.18,
      random() - 0.5,
      0.002 + random() ** 4 * 0.028,
      i % 8 ? 0xd3ecff : gold,
    ]);
  }
  const dust = lights(root, mist, 0.58, 0.2);
  const metal = polished(0x1e2d42, 0.65, 0.07);
  const crystal = new T.OctahedronGeometry(1);
  const positions = crystal.getAttribute("position");
  for (let i = 0; i < positions.count; i++) {
    const a = positions.getX(i),
      b = positions.getY(i),
      c = positions.getZ(i);
    positions.setXYZ(i, a * 0.42 + b * 0.29, b + 0.22 * a, c * 0.34 + 0.07 * b);
  }
  crystal.computeVertexNormals();
  const blocks = [
    [-0.948, 0.3, 0.085],
    [-0.91, -0.53, 0.039],
    [-0.75, 0.91, 0.046],
    [-0.35, -0.69, 0.045],
    [0.916, 0.38, 0.071],
    [0.94, -0.44, 0.105],
    [0.78, -0.79, 0.04],
    [0.32, 0.84, 0.065],
    [-0.8, 0.61, 0.06],
    [0.69, -0.61, 0.076],
    [0.13, 0.13, 0.035],
    [-0.12, 0.54, 0.038],
  ].map(([x, y, size], i) => {
    const item = mesh(shards, crystal, metal);
    const glint = lights(item, [[0.41, 0.22, 0.04, 0.8, i % 2 ? cyan : gold]], 0.85, 0.055);
    return { item, x, y, size, glint };
  });
  return {
    root,
    update: ({ time, scroll, x, y, aspect }) => {
      const beyond = Math.min(1, scroll * 1.52);
      dust.scale.set(aspect, 1, 1);
      dust.material.uniforms.opacity.value = 0.4 + beyond * 0.21 + Math.sin(time) * 0.1;
      dust.position.set(
        Math.cos(time * 0.21) * 0.037 + x * 0.014,
        Math.sin(time * 0.26) * 0.056 + Math.sin(scroll * 2) * 0.04 + y * 0.02,
        0,
      );
      blocks.forEach(({ item, x: u, y: v, size, glint }, i) => {
        const depth = (1 + Math.sin(i)) * 0.5;
        const drift = v + scroll * (0.32 + depth * 0.46) + Math.sin(time * 0.44 + i) * 0.054;
        const h = ((drift + 3.4) % 2.26) - 1.13;
        // Leave the portrait and live title unobstructed at the start of the page.
        const presence = Math.abs(u) > 0.9 ? 0.85 : Math.max(0, (beyond - 0.32) / 0.68);
        const scale = size * (1 + depth * 0.25) * presence * Math.min(1, aspect * 1.2);
        item.visible = scale > 0.002;
        item.scale.setScalar(scale);
        item.rotation.set(
          i + time * 0.25 + scroll,
          i * 1.74 + time * 0.39 + x * 0.52,
          i * 0.6 + time * 0.16 + scroll * 0.65,
        );
        item.position.set(
          aspect * (u + 0.026 * Math.cos(time * 0.35 + i)) + x * depth * 0.049,
          h + y * 0.038,
          -0.22,
        );
        glint.material.uniforms.opacity.value = Math.pow(0.5 + 0.5 * Math.cos(time * 1.5 + (i * tau) / 6), 4);
      });
    },
  };
}
