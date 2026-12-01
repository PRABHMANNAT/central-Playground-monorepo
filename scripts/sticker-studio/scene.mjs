import * as THREE from 'three';
import { deskObject, keyboard } from './desk.mjs';
import { sculptMood } from './moods.mjs';
import { partyProp, wrappedGift } from './party.mjs';
import { ball, blue, box, gold, ink, mint, pearl, star } from './primitives.mjs';
import { featureHardware, reactionBadge, techSticker } from './technology.mjs';
import { sculptWildlife } from './wildlife.mjs';

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setSize(192, 192, false);
renderer.setClearColor(0, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.09;

const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight('#f5f4ff', '#b9a9a3', 1.75));
for (const [tone, power, at] of [
  ['#fff1df', 2.9, [-3.5, 6, 6]],
  ['#d3e4ff', 1.06, [4, 1, 4]],
  ['#fff0d3', 2.2, [0, 3.5, -4]],
]) {
  const light = new THREE.DirectionalLight(tone, power);
  light.position.set(...at);
  scene.add(light);
}

const animalFaces = new Set('cat cow dog dragon horse monkey mouse pig rabbit tiger'.split(' '));
const badges = {
  desk(group) {
    keyboard(group, '#7da8da', 0, -0.345, 0.07);
    star(group, gold, 0.47, 0.53, 0.1, 0.422, 4, 0.18);
    box(group, '#e9b0a1', -0.52, 0.53, 0.05, 0.41, 0.7, 0.216, 0.08, -0.26);
  },
  moods(group) {
    sculptMood(group, 'smiling-face-with-heart-eyes');
    star(group, gold, 0.84, 0.733, 0.056, 0.259, 4);
  },
  wildlife(group) {
    sculptWildlife(group, 'fox', true);
    ball(group, '#a9bf78', 0.95, -0.553, 0.03, 0.142, 0.325, 0.08, -0.44);
  },
  party(group) {
    wrappedGift(group, '#e5a08b');
    star(group, mint, 0.98, 0.741, 0.035, 0.294, 4);
  },
  hardware: featureHardware,
  developer(group) {
    box(group, '#716e88', 0, 0, 0, 1.94, 1.63, 0.48, 0.213, -0.075);
    box(group, ink, 0, 0.06, 0.254, 1.62, 1.13, 0.147, 0.14, -0.075);
    box(group, mint, -0.37, 0.247, 0.345, 0.409, 0.105, 0.091, 0.046, -0.72);
    box(group, mint, -0.37, -0.035, 0.345, 0.409, 0.105, 0.091, 0.046, 0.66);
    box(group, pearl, 0.273, -0.19, 0.347, 0.421, 0.073, 0.087, 0.038, -0.08);
    star(group, blue, 0.742, 0.687, 0.352, 0.245, 4);
  },
  react: reactionBadge,
};

function fitCamera(group, facing) {
  const bounds = new THREE.Box3().setFromObject(group);
  const center = bounds.getCenter(new THREE.Vector3());
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 24);
  camera.position.copy(center).add(new THREE.Vector3(...facing));
  camera.lookAt(center);
  camera.updateMatrixWorld();
  const view = new THREE.Box2();
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        const projected = new THREE.Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
        view.expandByPoint(new THREE.Vector2(projected.x, projected.y));
      }
    }
  }
  const size = view.getSize(new THREE.Vector2());
  const middle = view.getCenter(new THREE.Vector2());
  const half = Math.max(size.x, size.y) * 0.54;
  camera.left = middle.x - half;
  camera.right = middle.x + half;
  camera.top = middle.y + half;
  camera.bottom = middle.y - half;
  camera.updateProjectionMatrix();
  return camera;
}

export function renderSticker({ id, pack, name }) {
  const group = new THREE.Group();
  let facing = [2.1, 1.55, 6.6];
  const key = id.replace(/^fl-/, '');
  if (pack === 'feature') {
    badges[key](group);
    facing = [0.66, 0.83, 6.6];
  } else if (pack === 'Workbench') {
    deskObject(group, key);
  } else if (pack === 'Faces') {
    const animal = key.replace(/-face$/, '');
    if (animalFaces.has(animal) || key.includes('-evil-monkey'))
      sculptWildlife(group, key.includes('-evil-monkey') ? 'monkey' : animal, true, key);
    else sculptMood(group, key);
    facing = [0.36, 0.37, 6.6];
  } else if (pack === 'Critter crew') {
    sculptWildlife(group, key === 'dragon-face' ? 'dragon' : key, key === 'dragon-face');
    facing = [1.63, 1.24, 6.6];
  } else if (pack === 'Arcade & party') {
    partyProp(group, key);
  } else {
    techSticker(group, id, name, pack === 'Hardware & tech');
    facing = [1.5, 1.36, 6.6];
  }
  scene.add(group);
  renderer.render(scene, fitCamera(group, facing));
  const data = renderer.domElement.toDataURL('image/webp', 0.9);
  scene.remove(group);
  group.traverse((mesh) => {
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    mesh.material.map?.dispose();
    mesh.material.dispose();
  });
  return data;
}
