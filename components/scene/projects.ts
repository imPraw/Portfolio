import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  cyan,
  gold,
  group,
  hoop,
  ink,
  lights,
  mesh,
  polished,
  randomSequence,
  segments,
  solid,
  tau,
  type Model,
  type Spark,
} from "./materials";

type Block = [number, number, number, number, number, number, number];
function boxes(parent: T.Object3D, blocks: Block[], luminous = false) {
  const batch = new T.InstancedMesh(
    new T.BoxGeometry(),
    luminous ? ink(0xffffff) : solid(0xffffff),
    blocks.length,
  );
  const matrix = new T.Matrix4();
  blocks.forEach(([x, y, z, w, h, d, color], i) => {
    batch.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, y, z));
    batch.setColorAt(i, new T.Color(color));
  });
  parent.add(batch);
  return batch;
}

export function city(): Model {
  const root = new T.Group(),
    district = group(root);
  const random = randomSequence(73);
  const towers: Block[] = [],
    signs: Block[] = [],
    glints: Spark[] = [];
  const towersAt = [
    [-0.4, -0.48, 0.83],
    [-0.11, -0.47, 1.07],
    [0.28, -0.44, 0.68],
    [0.53, -0.35, 0.36],
    [-0.53, -0.17, 0.49],
    [-0.29, -0.16, 0.35],
    [0.29, -0.12, 0.47],
    [0.55, -0.05, 0.25],
    [-0.52, 0.23, 0.25],
    [-0.28, 0.32, 0.55],
    [0.26, 0.38, 0.24],
    [0.5, 0.48, 0.15],
  ];
  mesh(district, new RoundedBoxGeometry(1.51, 0.09, 1.51, 2, 0.036), polished(0x263f72), 0, -0.055);
  towers.push([0, 0, 0, 1.46, 0.035, 1.46, 0x111c33]);
  towersAt.forEach(([x, z, h], i) => {
    const w = 0.16 + random() * 0.052;
    const neon = [0x72edff, 0x85b8ff, 0xffa8d9, gold][i % 4];
    towers.push(
      [x, h / 2, z, w, h, w, 0x213157],
      [x, h + 0.018, z, w * 0.77, 0.036, w * 0.77, 0x30445d],
      [x, 0.05, z, w + 0.04, 0.08, w + 0.04, 0x293352],
    );
    signs.push([x, h - 0.022, z, w + 0.007, 0.012, w + 0.007, neon]);
    if (h > 0.56) {
      towers.push([x, h + 0.09, z, 0.009, 0.18, 0.009, 0x8ac9f2]);
      glints.push([x, h + 0.19, z, 0.145, neon]);
      signs.push([x + w * 0.51, h / 2, z + 0.063, 0.01, h, 0.008, neon]);
    }
    for (let floor = 0.12; floor < h - 0.06; floor += 0.044) {
      for (let col = -1; col <= 1; col++) {
        signs.push([
          x + col * 0.047,
          floor,
          z + w * 0.505,
          0.034,
          0.013,
          0.004,
          random() < 0.47 ? neon : 0x365786,
        ]);
        signs.push([
          x + w * 0.505,
          floor,
          z + col * 0.047,
          0.004,
          0.013,
          0.033,
          random() < 0.28 ? 0xffc299 : 0x324a75,
        ]);
      }
    }
    if (i % 3 === 0) {
      signs.push([x, h * 0.55, z + w * 0.52, w * 0.85, 0.078, 0.01, 0xf189a4]);
      glints.push([x, h * 0.55, z + w * 0.54, 0.39, 0xff739b]);
    }
  });
  for (let i = 0; i < 4; i++) {
    const offset = i < 2 ? -0.055 + i * 0.046 : 0.092 + (i - 2) * 0.042;
    const shade = i % 2 ? 0xff8246 : 0xffd891;
    signs.push(
      [offset, 0.023, 0, 0.013, 0.012, 1.46, shade],
      [0, 0.025, offset, 1.46, 0.012, 0.013, i % 2 ? cyan : 0x76bfff],
    );
  }
  boxes(district, towers);
  boxes(district, signs, true);
  lights(district, glints, 0.84);
  const packets = Array.from({ length: 8 }, (_, i) => lights(district, [[0, 0, 0, 0.21, i % 2 ? gold : cyan]]));
  return {
    root,
    update: ({ time, x, y, scroll, focus }) => {
      district.rotation.set(
        0.39 + y * 0.13 + scroll * 0.23,
        -0.65 + Math.sin(time * 0.35) * 0.13 + x * 0.4 + focus * 0.16,
        0,
      );
      district.position.y = -0.32 + 0.02 * Math.sin(time);
      packets.forEach((packet, i) => {
        const p = (((time * 0.31 + i * 0.27) % 1) - 0.5) * 1.4;
        packet.position.set(i % 2 ? p : 0.092, 0.046, i % 2 ? -0.055 : -p);
      });
    },
  };
}

export function wave(): Model {
  const root = new T.Group(),
    grid = group(root);
  const n = 17;
  const bars = new T.InstancedMesh(
    new T.BoxGeometry(0.068, 1, 0.068),
    new T.MeshStandardMaterial({
      metalness: 0.26,
      roughness: 0.32,
      emissive: 0x151840,
    }),
    n * n,
  );
  grid.add(bars);
  const caps = new T.InstancedMesh(new T.BoxGeometry(0.069, 0.007, 0.069), ink(0xffffff), n * n);
  grid.add(caps);
  const color = new T.Color();
  const mat = new T.Matrix4();
  for (let i = 0; i < n * n; i++) {
    const mix = (0.54 * (i % n) + 0.46 * (n - 1 - Math.floor(i / n))) / (n - 1);
    color.setHSL(0.43 + 0.45 * mix, 0.88, 0.64);
    bars.setColorAt(i, color);
    caps.setColorAt(i, color.clone().lerp(new T.Color(0xffffff), 0.55));
  }
  mesh(grid, new RoundedBoxGeometry(1.45, 0.045, 1.45, 2, 0.02), polished(0x42868e), 0, -0.025);
  return {
    root,
    update: ({ time, x, y, scroll, focus }) => {
      grid.rotation.set(0.51 + y * 0.19 + scroll * 0.27, -0.69 + x * 0.33 + Math.sin(time * 0.4) * 0.16, 0);
      grid.position.y = -0.21;
      for (let i = 0; i < n * n; i++) {
        const u = (i % n) - 8,
          v = Math.floor(i / n) - 8;
        const distance = Math.hypot(u + Math.sin(time) * 2, v);
        const ripple = Math.sin(distance * 0.66 - time * 2.6 + Math.cos(u * 0.65)) * 0.5 + 0.5;
        const peak = Math.pow(Math.abs(Math.sin(u * 1.37 + time) * Math.sin(v * 0.89 - time * 0.7)), 14);
        const h =
          0.044 +
          (1 + focus * 0.25) *
            (0.59 * ripple * Math.exp(-distance * 0.144) + 0.6 * peak + 0.31 * Math.exp(-distance * 0.31));
        bars.setMatrixAt(i, mat.makeScale(1, h, 1).setPosition(u * 0.083, h / 2, v * 0.083));
        caps.setMatrixAt(i, mat.makeTranslation(u * 0.083, h, v * 0.083));
      }
      bars.instanceMatrix.needsUpdate = caps.instanceMatrix.needsUpdate = true;
    },
  };
}

export function lattice(): Model {
  const root = new T.Group(),
    shell = group(root);
  const geometry = new T.IcosahedronGeometry(0.82, 0);
  const points = geometry.getAttribute("position");
  const corners: T.Vector3[] = [];
  for (let i = 0; i < points.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(points, i);
    if (corners.every((v) => v.distanceTo(p) > 0.001)) corners.push(p);
  }
  mesh(shell, geometry, polished(0x426692, 0.135, 0.11));
  const edges = new T.EdgesGeometry(geometry);
  const rim = new T.LineSegments(edges, new T.LineBasicMaterial({ color: 0xffebb5 }));
  shell.add(rim);
  const chords: number[] = [];
  for (const a of corners)
    for (const b of corners) {
      if (a.x < b.x && a.distanceTo(b) > 1.15) chords.push(...a.toArray(), ...b.toArray());
    }
  segments(shell, chords, 0xffdfa0, 0.48);
  lights(
    shell,
    corners.map((p) => [p.x, p.y, p.z, 0.2, gold]),
  );
  const inner = mesh(shell, new T.DodecahedronGeometry(0.46), ink(0xfce6be, 0.87));
  inner.material.wireframe = true;
  mesh(shell, new T.OctahedronGeometry(0.22), polished(0xffa851));
  lights(shell, [[0, 0, 0.3, 1.36, gold]], 0.54, 0.012);
  return {
    root,
    update: ({ time, x, y, scroll, focus }) => {
      shell.rotation.set(0.33 + time * 0.11 + y * 0.4 + scroll, time * 0.22 + x * 0.55 + focus * 0.3, 0.14);
      inner.rotation.y = -time * 0.24;
    },
  };
}

export function chess(): Model {
  const root = new T.Group(),
    board = group(root);
  const tiles: Block[] = [];
  mesh(board, new RoundedBoxGeometry(1.49, 0.09, 1.49, 2, 0.036), polished(0x5b423e), 0, -0.05, 0);
  for (let i = 0; i < 64; i++) {
    const x = i % 8,
      z = Math.floor(i / 8);
    tiles.push([(x - 3.5) * 0.178, 0, (z - 3.5) * 0.178, 0.177, 0.016, 0.177, (x + z) % 2 ? 0x392840 : 0xdf976e]);
  }
  boxes(board, tiles);
  const ivory = solid(0xffdfb6),
    ebony = polished(0x261a33);
  const profile = [
    [0, 0],
    [0.08, 0],
    [0.081, 0.028],
    [0.06, 0.042],
    [0.031, 0.115],
    [0.06, 0.134],
    [0.029, 0.16],
    [0, 0.16],
  ];
  const piece = new T.LatheGeometry(
    profile.map((p) => new T.Vector2(...p)),
    20,
  );
  const pawn = new T.SphereGeometry(0.062, 16, 10);
  for (let i = 0; i < 2; i++) {
    const mat = i ? ivory : ebony;
    for (let j = 0; j < 8; j++) {
      const x = (j - 3.5) * 0.178,
        z = i && j === 4 ? 0.267 : i ? 0.445 : -0.445;
      mesh(board, piece, mat, x, 0.01, z);
      mesh(board, pawn, mat, x, 0.203, z);
    }
    const king = group(board);
    king.position.set(0.089, 0.01, i ? 0.623 : -0.623);
    mesh(king, piece, mat).scale.y = 2.15;
    mesh(king, new T.CylinderGeometry(0.083, 0.045, 0.09, 16), mat, 0, 0.36);
    mesh(king, new T.BoxGeometry(0.032, 0.14, 0.03), mat, 0, 0.46);
    mesh(king, new T.BoxGeometry(0.113, 0.03, 0.03), mat, 0, 0.477);
  }
  const ring = hoop(board, 0.117, 0.009, gold);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0.089, 0.024, 0.267);
  return {
    root,
    update: ({ time, x, y, scroll, focus }) => {
      board.rotation.set(
        0.55 + y * 0.14 + scroll * 0.25,
        -0.64 + Math.sin(time * 0.45) * 0.19 + x * 0.4 + focus * 0.18,
        0,
      );
      board.position.y = -0.14;
    },
  };
}
