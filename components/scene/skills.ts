import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  cyan,
  group,
  hoop,
  ink,
  lights,
  mesh,
  orbit,
  polished,
  randomSequence,
  segments,
  tau,
  type Model,
  type Spark,
} from "./materials";

export function code(): Model {
  const root = new T.Group(),
    tile = group(root);
  mesh(tile, new RoundedBoxGeometry(1.64, 1.34, 0.21, 5, 0.125), polished(0x507477, 0.68, 0.06));
  const glyph = ink(0xc3ffff);
  for (const sign of [-1, 1]) {
    for (const half of [-1, 1]) {
      const bar = mesh(
        tile,
        new RoundedBoxGeometry(0.418, 0.082, 0.06, 2, 0.023),
        glyph,
        sign * 0.425,
        half * 0.115,
        0.123,
      );
      bar.rotation.z = -sign * half * 0.65;
    }
  }
  mesh(tile, new RoundedBoxGeometry(0.09, 0.87, 0.06, 2, 0.018), glyph, 0, 0, 0.123).rotation.z = -0.24;
  lights(tile, [[0, 0, 0.19, 1.55, cyan]], 0.36, 0.002);
  return {
    root,
    update: ({ time, x, y, focus }) => {
      tile.rotation.set(
        0.08 + Math.sin(time * 0.78) * 0.15 + y * 0.28,
        -0.32 + Math.sin(time * 0.65) * 0.34 + x * 0.39 + focus * 0.28,
        0.14,
      );
    },
  };
}

export function cube(): Model {
  const root = new T.Group(),
    box = group(root);
  mesh(box, new RoundedBoxGeometry(1.21, 1.21, 1.21, 4, 0.052), polished(0x539cb0, 0.32, 0.52));
  const bar = new T.CylinderGeometry(0.013, 0.013, 1.21, 10);
  const flares: Spark[] = [];
  for (let i = 0; i < 3; i++)
    for (const a of [-0.595, 0.595])
      for (const b of [-0.595, 0.595]) {
        const color = a * b > 0 ? cyan : 0xffb4fc;
        const beam = mesh(box, bar, ink(color));
        beam.position.set(
          ...([
            [0, a, b],
            [a, 0, b],
            [a, b, 0],
          ][i] as [number, number, number]),
        );
        beam.rotation.set(i === 2 ? Math.PI / 2 : 0, 0, i === 0 ? Math.PI / 2 : 0);
        if (!i) for (const x of [-0.595, 0.595]) flares.push([x, a, b, 0.69, color]);
      }
  lights(box, flares, 0.94, 0.045);
  return {
    root,
    update: ({ time, x, y, focus }) => {
      box.rotation.set(
        0.41 + Math.sin(time * 0.73) * 0.19 + y * 0.45,
        0.77 + time * 0.34 + x * 0.52,
        0.11 + focus * 0.18,
      );
    },
  };
}

export function planet(): Model {
  const root = new T.Group(),
    sphere = group(root);
  mesh(sphere, new T.SphereGeometry(0.805, 48, 32), polished(0x154b5a, 0.74, 0.04));
  const random = randomSequence(720);
  const lines: number[] = [],
    chips: Spark[] = [];
  const point = (a: number, b: number) => new T.Vector3().setFromSphericalCoords(0.82, b, a);
  for (let i = 0; i < 112; i++) {
    let a = (Math.floor(random() * 34) * tau) / 34;
    let b = (Math.floor(random() * 16 + 1) * Math.PI) / 18;
    const end = point(a, b);
    chips.push([end.x, end.y, end.z, 0.12, cyan]);
    for (let j = 0; j < 3; j++) {
      const p = point(a, b);
      if (j % 2) b += Math.PI / 18;
      else a += tau / 34;
      lines.push(...p.toArray(), ...point(a, b).toArray());
    }
  }
  segments(sphere, lines, cyan, 0.85);
  lights(sphere, chips);
  const track = orbit(root, 1.09, cyan, 0.48, 2);
  track.track.rotation.set(1.28, 0, 0.12, "ZXY");
  return {
    root,
    update: ({ time, x, y, focus }) => {
      sphere.rotation.set(0.28 + y * 0.42, time * 0.32 + x * 0.65, -0.36 + focus * 0.21);
      track.travelers.rotation.z = time * 0.68;
    },
  };
}

export function torus(): Model {
  const root = new T.Group(),
    disc = group(root);
  mesh(disc, new T.TorusGeometry(0.735, 0.245, 48, 96), polished(0xa999ee, 1, 0.2));
  hoop(disc, 0.99, 0.006, 0xd5d2ff, 0.85);
  hoop(disc, 0.478, 0.006, 0xa6dafe, 0.8);
  return {
    root,
    update: ({ time, x, y, focus }) => {
      disc.rotation.set(
        0.86 + 0.25 * Math.sin(time * 0.9) + y * 0.5,
        x * 0.56,
        0.55 + Math.sin(time * 0.5) * 0.28 + focus * 0.32,
        "ZXY",
      );
    },
  };
}

export function orbits(): Model {
  const root = new T.Group();
  const arcs = [cyan, 0xbab4ff, 0xe8faff].map((color, i) => orbit(root, 1, color, 0.36 - i * 0.054, 4 - i));
  return {
    root,
    update: ({ time, x, y, aspect }) => {
      arcs.forEach(({ track, travelers }, i) => {
        track.scale.set(aspect * (0.97 - i * 0.055), 0.62 + i * 0.13, 1);
        track.rotation.set(
          0.59 + y * 0.16,
          0,
          ((i - 1) * 0.37) / aspect + (Math.sin(time * 0.3 + i) * 0.08) / aspect,
          "ZXY",
        );
        travelers.rotation.z = i * 2 + time * (0.2 + i * 0.05) + x * 0.19;
      });
    },
  };
}
