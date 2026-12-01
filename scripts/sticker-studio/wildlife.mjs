import * as THREE from 'three';
import {
  ball,
  blue,
  box,
  foam,
  gold,
  ink,
  line,
  mint,
  palette,
  pearl,
  prism,
  rod,
  rose,
  tubing,
} from './primitives.mjs';

const coats = {
  cat: '#efa66c',
  dog: '#c78b65',
  fox: '#e78054',
  raccoon: '#8b8b9d',
  tiger: '#ec944d',
  lion: '#d89452',
  leopard: '#dab36d',
  horse: '#a97757',
  unicorn: '#e9dbf7',
  zebra: '#eeeae1',
  deer: '#bb875f',
  bison: '#764739',
  cow: '#f0dccb',
  pig: '#ed9da9',
  boar: '#8b7567',
  mouse: '#ada9b6',
  rat: '#918a97',
  hamster: '#e0b185',
  rabbit: '#d5bfaf',
  chipmunk: '#bb7f59',
  beaver: '#955e43',
  hedgehog: '#9a6d52',
  bat: '#807096',
  bear: '#926455',
  'polar-bear': '#e8e9e5',
  koala: '#a9aebb',
  panda: '#f2efe7',
  sloth: '#bc9c83',
  otter: '#a77660',
  skunk: '#645975',
  kangaroo: '#b88e73',
  badger: '#a0a5b0',
  wolf: '#8b9da9',
  monkey: '#a87557',
  gorilla: '#6a6174',
  orangutan: '#d1845c',
  llama: '#eee4cc',
  giraffe: '#dba95e',
  elephant: '#9eafc7',
  mammoth: '#a3745d',
  rhinoceros: '#a09baf',
  hippopotamus: '#ab8eb6',
  goat: '#d4c8b9',
  ram: '#d8b79b',
  poodle: '#e2d0c3',
  'service-dog': '#d4ab70',
  'black-cat': '#5b526c',
  dragon: '#73bb95',
  turtle: '#7fa47a',
  lizard: '#a4bc70',
  snake: '#8db795',
  crocodile: '#6e9b77',
  sauropod: '#9dc0a3',
  't-rex': '#82a99e',
  frog: '#92c16a',
  whale: '#7aa1ca',
  'spouting-whale': '#599dc1',
  dolphin: '#83b5da',
  seal: '#a7a3ba',
  fish: '#7cbcd4',
  'tropical-fish': '#ee9968',
  blowfish: '#ddb96a',
  shark: '#8499ba',
  octopus: '#db8caa',
  squid: '#c09bdb',
  crab: '#e88770',
  lobster: '#dc7663',
  shrimp: '#f6ab92',
  jellyfish: '#b1a2ee',
  snail: '#dcb170',
  butterfly: '#e98cae',
  bug: '#8ebd75',
  ant: '#867187',
  honeybee: '#e7b75c',
  'lady-beetle': '#e97077',
  cricket: '#7fb397',
  beetle: '#718cb7',
  cockroach: '#a2705c',
  spider: '#83678d',
  scorpion: '#996c78',
  mosquito: '#9c87b7',
  worm: '#e595a5',
  penguin: '#52627c',
  owl: '#ac8069',
  eagle: '#987252',
  duck: '#dbc09a',
  dove: '#dcd7e5',
  parrot: '#e8806d',
  swan: '#ebe4dd',
  flamingo: '#e99aba',
  peacock: '#5298a0',
  turkey: '#a0796a',
  rooster: '#d9b28d',
  'hatching-chick': '#f3cf6c',
  'baby-chick': '#f8cf62',
  goose: '#e0dedb',
};
const birds = new Set(
  'penguin owl eagle duck dove parrot swan flamingo peacock turkey rooster hatching-chick baby-chick goose'.split(
    ' ',
  ),
);
const swimmers = new Set(
  'whale spouting-whale dolphin seal fish tropical-fish blowfish shark'.split(' '),
);
const shells = new Set('turtle lizard snake crocodile sauropod t-rex frog dragon'.split(' '));
const small = new Set(
  'octopus squid crab lobster shrimp jellyfish snail butterfly bug ant honeybee lady-beetle cricket beetle cockroach spider scorpion mosquito worm'.split(
    ' ',
  ),
);

function eye(group, x, y, z, size = 0.09) {
  ball(group, ink, x, y, z, size, size * 1.12, size * 0.66);
  ball(group, '#fff', x - 0.026, y + 0.035, z + size * 0.52, size * 0.34, size * 0.34, size * 0.26);
}

function ears(head, id, tone) {
  const tall = /rabbit|llama|horse|zebra|deer|kangaroo|unicorn/.test(id);
  const pointed = /cat|fox|wolf|bat|tiger|leopard|dragon/.test(id);
  const floppy = /dog|poodle|beaver/.test(id);
  for (const side of [-1, 1]) {
    const x = side * 0.36;
    if (pointed) {
      prism(
        head,
        tone,
        [
          [-0.22, -0.14],
          [0.22, -0.14],
          [side * 0.09, 0.48],
        ],
        x,
        0.46,
        0,
        0.21,
        0.051,
        -side * 0.13,
      );
      prism(
        head,
        '#df9ba3',
        [
          [-0.095, -0.07],
          [0.095, -0.07],
          [side * 0.037, 0.21],
        ],
        x,
        0.53,
        0.147,
        0.06,
        0.02,
      );
    } else if (tall) {
      ball(head, tone, x, 0.63, 0, 0.17, id === 'rabbit' ? 0.62 : 0.37, 0.19, -side * 0.17);
      ball(
        head,
        '#e6a5ac',
        x + side * 0.025,
        0.72,
        0.16,
        0.09,
        id === 'rabbit' ? 0.44 : 0.23,
        0.04,
        -side * 0.17,
      );
    } else {
      ball(
        head,
        tone,
        x + side * 0.14,
        floppy ? 0.19 : 0.47,
        0.025,
        0.265,
        floppy ? 0.44 : 0.255,
        0.25,
        side * 0.28,
      );
      if (!floppy) ball(head, '#e6a5ac', x + side * 0.14, 0.48, 0.23, 0.145, 0.148, 0.065);
    }
  }
}

function mammal(group, id, tone, faceOnly, gesture) {
  const longNeck = id === 'giraffe' || id === 'llama';
  const arm = /monkey|gorilla|orangutan|sloth/.test(id);
  const limbTone = id === 'panda' ? '#4a4557' : tone;
  if (!faceOnly) {
    ball(group, tone, -0.28, -0.38, 0, 0.79, 0.47, 0.45);
    ball(group, pearl, -0.08, -0.48, 0.31, 0.52, 0.32, 0.195);
    for (const x of [-0.75, 0.19])
      for (const z of [-0.23, 0.27]) {
        const low = longNeck ? -1.05 : -0.92;
        rod(group, limbTone, [x, -0.47, z], [x + 0.045, low, z + 0.1], 0.15, 0.121);
        ball(group, limbTone, x + 0.09, low, z + 0.112, 0.187, 0.125, 0.2);
      }
    const tailY = arm ? 0.55 : /panda|hamster|bear/.test(id) ? -0.25 : 0.18;
    tubing(
      group,
      tone,
      [
        [-0.92, -0.34, -0.052],
        [-1.18, -0.06, -0.1],
        [-1.13, tailY, 0.12],
      ],
      0.13,
    );
  }
  const head = new THREE.Group();
  group.add(head);
  head.position.set(faceOnly ? 0 : 0.45, faceOnly ? 0 : longNeck ? 0.9 : 0.31, 0.15);
  if (faceOnly) head.scale.setScalar(1.44);
  if (longNeck && !faceOnly) rod(group, tone, [0.16, -0.4, 0], [0.42, 0.91, 0.08], 0.29, 0.195);
  if (!/elephant|mammoth/.test(id)) ears(head, id, limbTone);
  else for (const x of [-0.47, 0.47]) ball(head, tone, x, 0.026, 0, 0.37, 0.47, 0.18, x * 0.7);
  ball(head, tone, 0, 0, 0, 0.58, 0.52, 0.48);
  if (arm || /panda|raccoon|badger|skunk|polar/.test(id))
    ball(
      head,
      /raccoon|badger|skunk/.test(id) ? '#6a5e70' : pearl,
      0,
      -0.025,
      0.39,
      0.49,
      0.31,
      0.14,
    );
  const snout = /pig|boar|cow|hippopotamus|horse|elephant|mammoth|rhinoceros/.test(id);
  ball(head, snout ? '#e6a9a3' : pearl, 0.035, -0.21, 0.42, snout ? 0.32 : 0.25, 0.182, 0.15);
  ball(head, snout ? '#81535a' : ink, 0.065, -0.143, 0.548, snout ? 0.13 : 0.095, 0.063, 0.048);
  for (const x of [-0.235, 0.249]) {
    if (id === 'panda') ball(head, '#63576a', x, 0.12, 0.474, 0.178, 0.191, 0.064, x * 0.8);
    eye(head, x, 0.133, 0.468);
  }
  if (/elephant|mammoth/.test(id)) {
    tubing(
      head,
      tone,
      [
        [0.065, -0.19, 0.49],
        [0.16, -0.46, 0.61],
        [0.39, -0.57, 0.72],
        [0.5, -0.37, 0.72],
      ],
      0.122,
    );
    if (id === 'mammoth')
      rod(head, pearl, [-0.205, -0.22, 0.38], [-0.285, -0.49, 0.77], 0.09, 0.015);
  }
  if (/unicorn|rhinoceros/.test(id))
    rod(
      head,
      id === 'unicorn' ? gold : pearl,
      [0.06, 0.37, 0.37],
      [0.15, 0.77, 0.51],
      0.116,
      0.005,
    );
  if (/deer|goat|ram|bison|cow/.test(id)) {
    for (const side of [-1, 1]) {
      const x = side * 0.36;
      tubing(
        head,
        pearl,
        [
          [x, 0.35, 0.05],
          [x + side * 0.19, 0.54, 0.01],
          [x + side * 0.13, 0.76, 0.09],
        ],
        0.085,
      );
      if (id === 'deer')
        rod(head, pearl, [x + side * 0.14, 0.5, 0.03], [x + side * 0.38, 0.72, 0.07], 0.045, 0.014);
    }
  }
  if (id === 'lion' || id === 'poodle' || id === 'hedgehog') {
    const hair = id === 'lion' ? '#a6674b' : id === 'poodle' ? '#ccb7a7' : '#875746';
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI) / 5;
      ball(head, hair, Math.sin(angle) * 0.49, Math.cos(angle) * 0.49, -0.16, 0.191, 0.213, 0.236);
    }
  }
  if (/tiger|zebra|leopard|giraffe|chipmunk/.test(id))
    for (const [x, y] of [
      [-0.55, -0.16],
      [-0.32, -0.23],
      [-0.07, -0.19],
      [-0.63, -0.39],
      [-0.3, -0.44],
    ]) {
      if (id === 'leopard' || id === 'giraffe')
        ball(group, '#965c50', x, y, 0.39, 0.115, 0.091, 0.048);
      else ball(group, '#665362', x, y, 0.39, 0.063, 0.127, 0.041, 0.42);
    }
  if (id === 'service-dog') {
    box(group, '#4d80c5', -0.31, -0.26, 0.34, 0.94, 0.4, 0.21, 0.12);
    box(group, pearl, -0.25, -0.26, 0.465, 0.38, 0.112, 0.08, 0.037);
  }
  if (/evil/.test(gesture ?? '')) {
    const y = gesture.includes('speak') ? -0.2 : gesture.includes('hear') ? 0.12 : 0.18;
    const x = gesture.includes('hear') ? 0.57 : gesture.includes('speak') ? 0.12 : 0.22;
    for (const side of [-1, 1]) ball(head, tone, side * x, y, 0.56, 0.165, 0.17, 0.112);
  }
}

function bird(group, id, tone) {
  if (id === 'penguin') {
    ball(group, tone, 0, 0, 0, 0.64, 0.91, 0.48);
    ball(group, foam, 0, -0.189, 0.405, 0.474, 0.551, 0.138);
    for (const side of [-1, 1]) {
      ball(group, tone, side * 0.55, -0.24, 0.02, 0.165, 0.459, 0.156, side * 0.34);
      ball(group, gold, side * 0.25, -0.855, 0.266, 0.22, 0.115, 0.238);
      eye(group, side * 0.196, 0.425, 0.431, 0.074);
    }
    prism(
      group,
      '#eca468',
      [
        [-0.23, 0.03],
        [0.23, 0.03],
        [0, -0.155],
      ],
      0,
      0.278,
      0.485,
      0.13,
      0.05,
    );
    return;
  }
  const long = /flamingo|swan|goose/.test(id);
  const hx = long ? 0.55 : 0.54,
    hy = long ? 0.66 : 0.4;
  ball(group, tone, -0.27, -0.29, 0, 0.73, 0.55, 0.45);
  ball(group, id === 'peacock' ? '#70b6b4' : pearl, -0.08, -0.43, 0.36, 0.49, 0.39, 0.12, 0.14);
  ball(group, tone, hx - 0.11, hy - 0.24, 0, 0.34, long ? 0.56 : 0.365, 0.29, -0.17);
  ball(group, tone, hx, hy, 0, 0.39, 0.35, 0.325);
  const darkBeak = /flamingo|swan/.test(id);
  rod(
    group,
    darkBeak ? '#e9ad94' : gold,
    [hx + 0.21, hy - 0.09, 0.12],
    [hx + 0.69, hy - 0.18, 0.14],
    0.14,
    0.02,
  );
  if (darkBeak)
    rod(group, ink, [hx + 0.57, hy - 0.16, 0.14], [hx + 0.69, hy - 0.24, 0.145], 0.09, 0.015);
  eye(group, hx + 0.13, hy + 0.085, 0.294, 0.083);
  ball(group, id === 'parrot' ? '#73b3c8' : tone, -0.31, -0.25, 0.37, 0.43, 0.237, 0.153, 0.26);
  prism(
    group,
    tone,
    [
      [0.3, -0.19],
      [-0.36, -0.21],
      [-0.41, 0.32],
    ],
    -0.83,
    -0.16,
    -0.04,
    0.24,
    0.07,
    -0.23,
  );
  for (const x of [-0.44, 0.07]) {
    const low = id === 'flamingo' ? -1.27 : -0.99;
    rod(group, '#da8461', [x, -0.6, 0.11], [x + 0.08, low, 0.09], 0.06);
    ball(group, '#da8461', x + 0.18, low, 0.092, 0.197, 0.063, 0.11);
  }
  if (/peacock|turkey/.test(id))
    for (let i = 0; i < 7; i++) {
      const t = (i - 3) * 0.35;
      const x = -0.69 + Math.sin(t) * 0.92;
      const y = -0.145 + Math.cos(t) * 0.94;
      ball(
        group,
        id === 'peacock' ? ['#529686', '#659886', '#6294a4'][i % 3] : '#bd8970',
        x,
        y,
        -0.36,
        0.19,
        0.51,
        0.14,
        -t,
      );
      if (id === 'peacock')
        ball(group, blue, x - Math.sin(t) * 0.16, y + 0.14, -0.235, 0.09, 0.148, 0.035, -t);
    }
  if (id === 'owl') {
    for (const x of [0.26, 0.7]) {
      ball(group, pearl, x, 0.41, 0.245, 0.176, 0.181, 0.107);
      eye(group, x, 0.415, 0.339);
    }
  }
  if (/rooster|hatching/.test(id)) {
    for (const x of [0.22, 0.39, 0.55])
      ball(group, id === 'rooster' ? '#db6a78' : foam, x, 0.75, -0.025, 0.146, 0.175, 0.155);
    if (id !== 'rooster') box(group, foam, -0.14, -0.67, 0.24, 1.39, 0.45, 0.58, 0.2);
  }
}

function fish(group, id, tone) {
  const wide = /whale|seal|blowfish/.test(id);
  ball(group, tone, -0.06, 0, 0, wide ? 1.01 : 0.87, wide ? 0.55 : 0.405, 0.41);
  ball(group, pearl, 0.1, -0.24, 0.26, 0.74, 0.285, 0.16);
  const tailX = wide ? -1.06 : -0.96;
  for (const sign of [-1, 1])
    prism(
      group,
      tone,
      [
        [0.2, 0],
        [-0.41, 0.47 * sign],
        [-0.35, 0.03 * sign],
      ],
      tailX,
      0.02,
      0,
      0.27,
      0.06,
    );
  eye(group, 0.58, 0.108, 0.34, 0.087);
  ball(group, tone, 0.235, -0.37, 0.32, 0.33, 0.143, 0.17, 0.51);
  if (/shark|dolphin|fish/.test(id))
    prism(
      group,
      tone,
      [
        [-0.35, -0.07],
        [0.14, -0.07],
        [-0.11, 0.49],
      ],
      -0.22,
      0.34,
      0,
      0.23,
      0.065,
    );
  if (id === 'tropical-fish')
    for (const x of [-0.29, 0.02]) ball(group, gold, x, 0.05, 0.38, 0.108, 0.313, 0.058, 0.08);
  if (id === 'blowfish')
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4;
      rod(
        group,
        '#cb9f65',
        [Math.cos(t) * 0.8, Math.sin(t) * 0.38, 0],
        [Math.cos(t) * 0.97, Math.sin(t) * 0.63, 0.08],
        0.087,
        0.01,
      );
    }
  if (id === 'spouting-whale')
    for (const side of [-1, 1])
      tubing(
        group,
        '#62c8eb',
        [
          [0.28, 0.46, 0.06],
          [0.25 + side * 0.09, 0.83, 0.08],
          [0.27 + side * 0.41, 0.94, 0.12],
        ],
        0.057,
      );
}

function reptile(group, id, tone, faceOnly) {
  if (id === 'snake') {
    tubing(
      group,
      tone,
      [
        [-0.04, -0.36, 0.58],
        [-0.85, -0.35, 0.31],
        [-0.79, -0.35, -0.41],
        [0.45, -0.35, -0.6],
        [0.64, -0.29, 0.08],
        [0.14, 0.16, 0.24],
        [0.35, 0.53, 0.35],
      ],
      0.211,
    );
    ball(group, tone, 0.45, 0.58, 0.37, 0.4, 0.268, 0.262);
    eye(group, 0.59, 0.64, 0.586);
    line(
      group,
      rose,
      [
        [0.73, 0.52, 0.48],
        [1, 0.51, 0.47],
        [1.13, 0.55, 0.48],
      ],
      0.024,
    );
    return;
  }
  if (!faceOnly) {
    ball(group, tone, -0.35, -0.43, 0, 0.79, 0.42, 0.45);
    tubing(
      group,
      tone,
      [
        [-0.79, -0.32, 0.04],
        [-1.22, -0.16, -0.04],
        [-1.38, 0.12, 0.06],
      ],
      0.15,
    );
    for (const x of [-0.71, 0.07])
      for (const z of [-0.11, 0.29]) ball(group, tone, x, -0.67, z, 0.24, 0.18, 0.22, 0.28);
  }
  const y = id === 'sauropod' ? 0.83 : faceOnly ? 0 : 0.14;
  const x = faceOnly ? 0 : 0.43;
  if (id === 'sauropod') rod(group, tone, [0.18, -0.39, 0], [x, y, 0], 0.25, 0.14);
  ball(group, tone, x, y, 0, 0.55, 0.43, 0.39);
  const long = id === 'crocodile' || id === 'dragon' || id === 't-rex';
  ball(group, pearl, x + 0.09, y - 0.2, 0.13, long ? 0.57 : 0.3, 0.16, 0.28);
  ball(group, tone, x + 0.2, y - 0.062, 0.103, long ? 0.58 : 0.32, 0.18, 0.32);
  eye(group, x + 0.08, y + 0.19, 0.36);
  if (faceOnly || id === 'frog') eye(group, x - 0.265, y + 0.18, 0.3);
  if (id === 'turtle') {
    ball(group, '#937b5f', -0.38, -0.12, -0.035, 0.69, 0.46, 0.459);
    const patches = [
      [-0.64, -0.07],
      [-0.34, 0.09],
      [-0.16, -0.11],
      [-0.39, -0.3],
    ];
    for (const [px, py] of patches) ball(group, '#c1a879', px, py, 0.353, 0.138, 0.132, 0.064);
  }
  if (id === 'dragon') {
    for (const side of [-1, 1])
      rod(
        group,
        gold,
        [x + side * 0.27, y + 0.27, 0.01],
        [x + side * 0.46, y + 0.61, 0.08],
        0.111,
        0.012,
      );
    if (!faceOnly)
      prism(
        group,
        '#78aeda',
        [
          [0.35, -0.32],
          [-0.43, -0.21],
          [-0.25, 0.52],
          [0.02, 0.18],
        ],
        -0.57,
        0.24,
        -0.25,
        0.16,
        0.07,
      );
  }
  if (id === 'crocodile') {
    for (let i = 0; i < 4; i++)
      prism(
        group,
        '#587762',
        [
          [-0.16, 0],
          [0.16, 0],
          [0, 0.16],
        ],
        -0.84 + i * 0.2,
        -0.07,
        -0.065,
        0.176,
        0.04,
      );
    rod(group, '#c0d194', [0.36, -0.13, 0.398], [1.122, -0.13, 0.32], 0.035, 0.022);
  }
  if (id === 'frog')
    for (const sx of [-0.29, 0.27]) ball(group, tone, x + sx, y + 0.31, 0, 0.22, 0.21, 0.25);
}

function invertebrate(group, id, tone) {
  if (/octopus|squid|jellyfish/.test(id)) {
    ball(group, tone, 0, 0.29, 0, 0.65, id === 'squid' ? 0.89 : 0.6, 0.45);
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.25;
      tubing(
        group,
        tone,
        [
          [x * 0.61, -0.04, 0],
          [x * 1.18, -0.45, 0.18],
          [x * 1.52, -0.64 + (i % 2) * 0.12, 0.31],
        ],
        0.102,
      );
    }
    eye(group, -0.23, 0.24, 0.393);
    eye(group, 0.234, 0.24, 0.393);
    return;
  }
  if (/snail|worm/.test(id)) {
    tubing(
      group,
      tone,
      [
        [-0.95, -0.32, 0.16],
        [-0.31, -0.35, 0.21],
        [0.39, -0.27, 0.25],
        [0.56, 0.05, 0.26],
      ],
      0.21,
    );
    if (id === 'snail') {
      ball(group, '#b68a9e', -0.29, 0.02, -0.05, 0.64, 0.66, 0.44);
      tubing(
        group,
        '#e4b19b',
        [
          [0.07, 0.09, 0.334],
          [-0.087, 0.32, 0.416],
          [-0.43, 0.33, 0.43],
          [-0.57, 0.02, 0.42],
          [-0.31, -0.15, 0.43],
          [-0.14, 0.021, 0.459],
          [-0.3, 0.15, 0.472],
        ],
        0.06,
      );
    }
    for (const side of [-1, 1]) {
      rod(group, tone, [0.47 + side * 0.085, 0.06, 0.24], [0.52 + side * 0.14, 0.38, 0.28], 0.054);
      eye(group, 0.52 + side * 0.14, 0.405, 0.28, 0.075);
    }
    return;
  }
  const aquatic = /crab|lobster|shrimp/.test(id);
  const wings = /butterfly|mosquito|honeybee|lady-beetle|beetle/.test(id);
  const rounded = /crab|lady-beetle|beetle/.test(id);
  ball(group, tone, 0, -0.17, 0, rounded ? 0.79 : 0.5, 0.5, 0.41);
  if (!rounded) ball(group, tone, 0.05, 0.28, 0, 0.363, 0.31, 0.31);
  for (const side of [-1, 1]) {
    for (let i = 0; i < (id === 'spider' ? 4 : 3); i++) {
      const y = -0.09 - i * 0.18;
      line(
        group,
        tone,
        [
          [side * 0.26, y, 0],
          [side * 0.68, y + 0.08, 0.055],
          [side * (aquatic ? 0.91 : 0.77), y - 0.17, 0.11],
        ],
        0.065,
      );
    }
    if (wings) {
      ball(
        group,
        id === 'butterfly' ? '#be8dc8' : id === 'honeybee' ? '#e1e9f1' : tone,
        side * 0.47,
        0.26,
        -0.16,
        0.46,
        0.57,
        0.13,
        -side * 0.61,
      );
      if (id === 'butterfly')
        ball(group, rose, side * 0.52, -0.24, -0.14, 0.36, 0.36, 0.125, side * 0.31);
    }
    if (aquatic || id === 'scorpion') {
      tubing(
        group,
        tone,
        [
          [side * 0.35, -0.06, 0.12],
          [side * 0.76, 0.12, 0.16],
          [side * 0.91, 0.49, 0.17],
        ],
        0.111,
      );
      ball(group, tone, side * 0.94, 0.5, 0.15, 0.244, 0.165, 0.14, side * 0.42);
      rod(group, tone, [side * 0.96, 0.5, 0.15], [side * 1.13, 0.73, 0.16], 0.098, 0.015);
    } else rod(group, tone, [side * 0.14, 0.44, 0.081], [side * 0.32, 0.7, 0.115], 0.041, 0.018);
    eye(group, side * 0.153, 0.254, 0.277, 0.072);
  }
  if (id === 'scorpion')
    tubing(
      group,
      tone,
      [
        [0, -0.32, -0.16],
        [0.25, -0.14, -0.34],
        [0.42, 0.48, -0.19],
        [0.31, 0.77, 0.17],
      ],
      0.123,
    );
  if (id === 'honeybee')
    for (const y of [-0.13, -0.37]) ball(group, ink, 0, y, 0.32, 0.382, 0.077, 0.11);
  if (id === 'lady-beetle')
    for (const [x, y] of [
      [-0.27, -0.09],
      [0.26, -0.07],
      [0.14, -0.42],
      [-0.28, -0.41],
    ])
      ball(group, ink, x, y, 0.368, 0.095, 0.086, 0.046);
}

export function sculptWildlife(group, id, faceOnly = false, gesture) {
  const tone = coats[id];
  if (!tone) throw new Error('Unknown animal ' + id);
  if (birds.has(id) && !faceOnly) bird(group, id, tone);
  else if (swimmers.has(id) && !faceOnly) fish(group, id, tone);
  else if (shells.has(id)) reptile(group, id, tone, faceOnly);
  else if (small.has(id) && !faceOnly) invertebrate(group, id, tone);
  else mammal(group, id, tone, faceOnly, gesture);
  group.rotation.z = palette(gesture ?? id).pose;
}
