import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const ink = '#252334';
export const pearl = '#fff3df';
export const foam = '#f8f9ed';
export const mint = '#55c9ad';
export const apricot = '#ff9968';
export const gold = '#ffcc5f';
export const blue = '#79aaff';
export const rose = '#f5809b';
export const palettes = [mint, apricot, gold, blue, rose, '#af9cf3', '#6ed9ed', '#b8d36c'];

function put(group, geometry, tone, x, y, z, rotation = 0) {
  const material = new THREE.MeshPhysicalMaterial({
    color: tone,
    roughness: 0.42,
    metalness: 0.05,
    clearcoat: 0.26,
    clearcoatRoughness: 0.31,
  });
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.rotation.z = rotation;
  group.add(object);
  return object;
}

export function ball(group, tone, x, y, z, sx, sy = sx, sz = sx, rotation = 0) {
  const object = put(group, new THREE.SphereGeometry(1, 20, 14), tone, x, y, z, rotation);
  object.scale.set(sx, sy, sz);
  return object;
}

export function box(group, tone, x, y, z, w, h, d, radius = 0.09, rotation = 0) {
  return put(group, new RoundedBoxGeometry(w, h, d, 2, radius), tone, x, y, z, rotation);
}

export function rod(group, tone, from, to, radius, tip = radius) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const direction = end.clone().sub(start);
  const center = start.clone().lerp(end, 0.5);
  const object = put(
    group,
    new THREE.CylinderGeometry(tip, radius, direction.length(), 18),
    tone,
    center.x,
    center.y,
    center.z,
  );
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return object;
}

export function disk(group, tone, x, y, z, radius, depth = 0.16, sides = 36) {
  const object = put(
    group,
    new THREE.CylinderGeometry(radius, radius, depth, sides),
    tone,
    x,
    y,
    z,
  );
  object.rotation.x = Math.PI / 2;
  return object;
}

export function ring(group, tone, x, y, z, radius, tube = 0.06, rotation = 0) {
  return put(group, new THREE.TorusGeometry(radius, tube, 10, 40), tone, x, y, z, rotation);
}

export function tubing(group, tone, points, radius = 0.06) {
  const path = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  return put(group, new THREE.TubeGeometry(path, 20, radius, 8), tone, 0, 0, 0);
}

export function line(group, tone, points, radius = 0.05) {
  for (let i = 0; i < points.length - 1; i++) rod(group, tone, points[i], points[i + 1], radius);
  for (const point of points) ball(group, tone, ...point, radius);
}

export function prism(group, tone, points, x, y, z, depth = 0.16, bevel = 0.05, rotation = 0) {
  const face = new THREE.Shape(points.map(([px, py]) => new THREE.Vector2(px, py)));
  face.closePath();
  const geometry = new THREE.ExtrudeGeometry(face, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 12,
  });
  geometry.translate(0, 0, -depth / 2);
  return put(group, geometry, tone, x, y, z, rotation);
}

export function star(group, tone, x, y, z, size, points = 5, rotation = 0) {
  const polygon = Array.from({ length: points * 2 }, (_, i) => {
    const angle = Math.PI / 2 + (i * Math.PI) / points;
    const r = i % 2 ? size * 0.49 : size;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  });
  return prism(group, tone, polygon, x, y, z, 0.15, size * 0.08, rotation);
}

export function heart(group, tone, x, y, z, size, rotation = 0) {
  const points = Array.from({ length: 40 }, (_, i) => {
    const t = (i * Math.PI * 2) / 40;
    return [
      Math.sin(t) ** 3 * size,
      ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16) *
        size,
    ];
  });
  return prism(group, tone, points, x, y, z, 0.12, size * 0.09, rotation);
}

export function glyph(group, value, x, y, z, w, h, tone = foam, font = 'monospace') {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.font = 'bold 92px ' + font;
  ctx.fillStyle = tone;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, 240, 68, 460);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

export function palette(id) {
  let hash = 0;
  for (const char of id) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return {
    accent: palettes[hash % palettes.length],
    detail: palettes[(hash + 3) % palettes.length],
    pose: (((hash >>> 6) % 281) - 140) * 0.0008,
    proportion: (hash % 101) * 0.001 - 0.05,
  };
}

export function lampDot(group, tone, x, y, z, r = 0.06) {
  return ball(group, tone, x, y, z, r, r, r * 0.52);
}
