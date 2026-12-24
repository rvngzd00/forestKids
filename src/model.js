import {
  BoxGeometry,
  CylinderGeometry,
  SphereGeometry,
  Mesh,
  MeshStandardMaterial,
  Color,
  Float32BufferAttribute,
  Matrix4,
  Euler,
  Vector3,
  Quaternion,
  TorusGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const pine = "#285e49",
  mint = "#99b079",
  oak = "#db9c65",
  cream = "#fff0ce",
  blush = "#ffa97b",
  coral = "#e66738",
  nut = "#904b30",
  dark = "#383331",
  gold = "#ffb643",
  white = "#fffcf4";
const pi = Math.PI;
// Use a single vertex-coloured mesh per room, including the ball pit.
export function makeRoom(index) {
  const pieces = [];
  let seed = 5;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  function add(g, x, y, z, c, rotation = [0, 0, 0], scale = [1, 1, 1]) {
    const mesh = g.index ? g.toNonIndexed() : g;
    mesh.deleteAttribute("uv");
    mesh.applyMatrix4(
      new Matrix4().compose(
        new Vector3(x, y, z),
        new Quaternion().setFromEuler(new Euler(...rotation)),
        new Vector3(...scale),
      ),
    );
    const data = new Float32Array(mesh.attributes.position.count * 3);
    const color = new Color(c);
    for (let i = 0; i < data.length; i += 3) color.toArray(data, i);
    mesh.setAttribute("color", new Float32BufferAttribute(data, 3));
    pieces.push(mesh);
  }
  function box(x, y, z, w, h, d, c, r = 0.03, rot) {
    add(
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new BoxGeometry(w, h, d),
      x,
      y,
      z,
      c,
      rot,
    );
  }
  function cyl(x, y, z, r, h, c, top = r, rot, segments = 32) {
    add(new CylinderGeometry(top, r, h, segments), x, y, z, c, rot);
  }
  function ball(x, y, z, r, c, sy = 1, sz = 1) {
    add(new SphereGeometry(r, 14, 9), x, y, z, c, undefined, [1, sy, sz]);
  }
  function plant(x, y, z, s = 1) {
    cyl(x, y + 0.21 * s, z, 0.17 * s, 0.42 * s, coral, 0.25 * s);
    cyl(x, y + 0.4 * s, z, 0.27 * s, 0.095 * s, blush);
    for (let i = -2; i <= 2; i++)
      add(
        new SphereGeometry(0.12 * s, 10, 8),
        x + i * 0.115 * s,
        y + (0.76 - 0.06 * Math.abs(i)) * s,
        z + Math.sin(i * 3) * 0.52 * s,
        i % 2 ? pine : mint,
        [0, 0, -i * 0.45],
        [1, 3.7, 1],
      );
  }
  function arch(x, y, z, w, h, c) {
    box(x, y + (h - w * 0.5) / 2, z, w, h - w * 0.5, 0.09, c, 0.015);
    cyl(x, y + h - w * 0.5, z, w * 0.5, 0.085, c, w * 0.5, [pi / 2, 0, 0]);
  }
  function mountain(x, z, h, w, c) {
    for (const [top, size, col] of [
      [h, h, c],
      [h + 0.008, h * 0.22, cream],
    ]) {
      add(
        new CylinderGeometry(0, 1, size, 3),
        x,
        top - size / 2,
        z,
        col,
        [0, 0, 0],
        [(w * size) / h, 0.999, 0.14],
      );
    }
  }
  // Rounded wood and felt base
  box(0, -0.25, 0, 7.8, 0.46, 5.75, oak, 0.22);
  box(0, -0.04, 0, 7.78, 0.22, 5.71, index ? "#f1d0a6" : "#f9d6ad", 0.1);
  box(0, 1.8, -2.61, 7.65, 3.65, 0.23, index === 1 ? pine : "#ffe1bb", 0.11);
  box(0, 3.65, -2.61, 7.68, 0.17, 0.27, oak, 0.08);
  if (index === 0) {
    mountain(2.42, -2.34, 3.35, 1.63, mint);
    mountain(1.05, -2.23, 2.4, 1.31, pine);
    mountain(3, -2.1, 2.12, 1.03, pine);
    cyl(0.92, 2.98, -2.42, 0.37, 0.09, gold, 0.37, [pi / 2, 0, 0]);
    box(-1.85, 1.77, -2.24, 3.7, 3.48, 0.5, mint, 0.12);
    box(-1.85, 0.99, -1.69, 3.66, 1.92, 1.42, blush, 0.09);
    for (let i = 0; i < 2; i++) {
      let x = -2.72 + i * 1.72;
      arch(x, 1.88, -1.96, 1.48, 1.52, cream);
      arch(x, 1.9, -1.89, 1.27, 1.39, nut);
      arch(x, 1.93, -1.82, 1.13, 1.25, "#613c31");
    }
    for (let i = 0; i < 8; i++) {
      let h = 2 - i * 0.19;
      box(
        -2.72,
        h / 2,
        -1.55 + i * 0.39,
        1.39,
        h,
        0.48,
        i % 2 ? mint : blush,
        0.14,
      );
    }
    for (const [x, w] of [
      [-3.52, 0.23],
      [-1.88, 0.27],
      [-0.13, 0.24],
    ]) {
      for (let j = 0; j < 3; j++) {
        let h = 2.65 - j * 0.62;
        box(x, h / 2, -1.26 + j, w, h, 1.2, mint, 0.11);
        box(x, h + 0.014, -1.26 + j, w + 0.01, 0.095, 1.11, cream, 0.048);
      }
    }
    box(-1, 1.35, -0.18, 1.63, 0.18, 3.32, blush, 0.085, [0.48, 0, 0]);
    for (const x of [-1.7, -0.29])
      box(x, 1.55, -0.16, 0.19, 0.4, 3.38, cream, 0.09, [0.48, 0, 0]);
    box(1.67, 0.24, 0.02, 3.7, 0.32, 4.6, "#ffeac9", 0.14);
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 21; j++) {
        let x = i * 0.215 + 0.015,
          z = j * 0.213 - 2.08;
        if (z < 1.38 && x < 0.15) continue;
        add(
          new SphereGeometry(0.122, 8, 6),
          x + rand() * 0.05,
          0.48 + rand() * 0.135,
          z + rand() * 0.05,
          [white, white, cream, "#fefbfd", "#ffdabe"][Math.floor(rand() * 5)],
        );
      }
    for (const [y, c] of [
      [0.23, blush],
      [0.58, mint],
    ]) {
      box(0, y, 2.38, 7.39, 0.38, 0.42, c, 0.17);
      box(3.49, y, 0.08, 0.42, 0.38, 4.8, c, 0.155);
      box(-3.49, y, 1.39, 0.42, 0.38, 2.14, c, 0.15);
    }
    for (let i = 0; i < 4; i++)
      ball(
        -1.85 + i * 0.34,
        0.57 + rand() * 0.12,
        1.65,
        0.16,
        i === 1 ? gold : white,
      );
  }
  if (index === 1) {
    for (let i = 0; i < 11; i++)
      box(-3.52 + i * 0.21, 1.82, -2.43, 0.14, 3.53, 0.1, oak);
    box(-2.27, 0.53, -1.11, 1.91, 0.96, 2.11, dark, 0.1);
    box(-2.27, 1.99, -1.99, 1.91, 2.95, 0.31, coral, 0.12);
    box(-2.27, 2.33, -1.81, 1.61, 1.55, 0.09, cream);
    box(-2.27, 2.3, -1.72, 0.84, 0.64, 0.06, coral);
    box(-2.27, 2.3, -1.67, 0.68, 0.48, 0.06, cream);
    add(new TorusGeometry(0.47, 0.062, 8, 36), -2.27, 2.09, -1.21, coral, [
      pi / 2,
      0,
      0,
    ]);
    cyl(-2.27, 1.83, -1.21, 0.31, 0.52, white, 0.47, undefined, 10);
    for (let i = 0; i < 2; i++) {
      let x = -2.27 + (i - 0.5) * 1.76;
      box(x, 1.41, -1.04, 0.15, 0.93, 2.24, blush, 0.055, [0.3, 0, 0]);
      ball(x + (i ? -0.45 : 0.45), 1.27, -0.55, 0.34, coral);
    }
    for (let x of [-0.61, 2.61])
      for (let z of [1.73, -0.03]) box(x, 0.62, z, 0.32, 1.16, 0.32, nut);
    box(1, 1.12, 0.85, 4.2, 0.51, 2.64, pine, 0.12);
    box(1, 1.37, 0.85, 4.21, 0.11, 2.62, "#8bd8df", 0.05);
    box(1, 1.44, 0.85, 0.042, 0.016, 2.45, white, 0);
    for (let z of [2.12, -0.42])
      box(1, 1.5, z, 4.19, 0.17, 0.145, cream, 0.065);
    add(new TorusGeometry(0.48, 0.025, 8, 40), 1, 1.451, 0.85, white, [
      pi / 2,
      0,
      0,
    ]);
    for (let s of [-1, 1]) {
      for (let z of [1.69, 0.01])
        box(1 + s * 2, 1.5, z, 0.19, 0.17, 0.85, cream);
      cyl(1 + 1.4 * s, 1.48, 0.85 + 0.3 * s, 0.23, 0.12, coral);
      cyl(1 + 1.4 * s, 1.58, 0.85 + 0.3 * s, 0.1, 0.16, coral);
    }
    cyl(0.68, 1.48, 1.18, 0.14, 0.08, dark);
    plant(2.9, 0.05, -1.65, 1.55);
    for (let i = 0; i < 3; i++)
      mountain(
        i * 1.35 - 0.13,
        -2.32,
        2.85 + (i % 2) * 0.6,
        1.09,
        i % 2 ? oak : mint,
      );
  }
  if (index === 2) {
    arch(0.7, 0.12, -2.44, 3.51, 3.31, mint);
    box(0.7, 1.91, -2.21, 2.83, 0.12, 0.48, oak);
    plant(1.52, 1.97, -2.2, 0.78);
    plant(-0.11, 1.97, -2.2, 0.52);
    box(-3.2, 1.79, -0.56, 0.86, 3.39, 3.76, pine, 0.13);
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 10; j++)
        ball(
          -2.82 + rand() * 0.14,
          0.25 + i * 0.27,
          -2.17 + j * 0.35,
          0.25,
          [pine, mint, "#568543"][Math.floor(rand() * 3)],
        );
    for (const x of [-1.37, 2.04])
      for (let z of [-0.51, 1.17]) cyl(x, 0.67, z, 0.09, 1.19, nut);
    box(0.33, 1.25, 0.33, 4.1, 0.19, 2.1, oak, 0.09);
    box(0.33, 1.352, 0.33, 4.03, 0.024, 0.57, cream, 0.01);
    for (let i = -1; i <= 1; i++)
      for (let s of [-1, 1]) {
        let x = 0.33 + i * 1.28,
          z = 0.33 + 1.61 * s;
        cyl(x, 1.38, 0.33 + 0.63 * s, 0.33, 0.06, white);
        cyl(x + 0.39, 1.5, 0.33 + 0.42 * s, 0.1, 0.26, mint, 0.14);
        cyl(x, 0.65, z, 0.46, 0.18, mint);
        for (let a = 0; a < 3; a++)
          cyl(
            x + Math.cos(a * pi * 0.667) * 0.29,
            0.34,
            z + Math.sin(a * pi * 0.667) * 0.29,
            0.065,
            0.63,
            oak,
          );
      }
    for (let j = 0; j < 3; j++)
      cyl(0.33, 1.46 + j * 0.14, 0.33, 0.41, 0.153, j === 1 ? blush : white);
    box(0, 3.64, -1.38, 4.27, 0.1, 2.38, pine);
    for (let j = -1; j <= 1; j++) {
      cyl(0.33 + 0.17 * j, 1.96, 0.33, 0.039, 0.29, coral);
      ball(0.33 + 0.17 * j, 2.18, 0.33, 0.059, gold, 1.5);
      let x = 0.33 + j * 1.5;
      cyl(x, 3.32, -0.3, 0.018, 0.8, dark);
      ball(x, 2.81, -0.3, 0.27, gold);
      cyl(x, 3.06, -0.3, 0.49, 0.5, oak, 0.2);
    }
    plant(3.02, 0, -1.67, 1.43);
  }
  // Party garland
  for (let j = 0; j < 14; j++) {
    const x = -3.34 + j * 0.51;
    cyl(
      x,
      3.12 + x * x * 0.035,
      -1.99,
      0.001,
      0.34,
      [coral, gold, mint, cream][j % 4],
      0.225,
      [0, 0, 0],
      3,
    );
    box(x, 3.29 + x * x * 0.035, -2, 0.54, 0.032, 0.032, nut, 0, [
      0,
      0,
      x * 0.07,
    ]);
  }
  const geom = mergeGeometries(pieces);
  pieces.forEach((g) => g.dispose());
  return new Mesh(
    geom,
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }),
  );
}
