import * as THREE from 'three';
import { camera, chip, handConsole, keyboard, screen, watch, workshopTool } from './desk.mjs';
import {
  apricot,
  ball,
  blue,
  box,
  disk,
  foam,
  glyph,
  gold,
  ink,
  lampDot,
  line,
  mint,
  palette,
  pearl,
  prism,
  ring,
  rod,
  rose,
  star,
  tubing,
} from './primitives.mjs';

const hardwareFamilies = {
  chip: 'nvidia amd intel arm qualcomm mediatek nxp nordicsemiconductor stmicroelectronics',
  board:
    'raspberrypi arduino espressif adafruit sparkfun hackaday platformio micropython esphome zigbee bluetooth nfc tasmota microbit',
  computer:
    'asus acer lenovo dell hp framework msi system76 coolermaster nzxt alienware republicofgamers',
  phone: 'apple samsung huawei xiaomi oppo vivo oneplus motorola nokia fairphone honor',
  camera: 'nikon fujifilm dji leica blackmagicdesign elgato',
  sound: 'sennheiser jbl sonos bose audiotechnica beatsbydre pioneerdj',
  disk: 'seagate westerndigital sandisk kingstontechnology synology qnap',
  network: 'ubiquiti tplink netgear cisco mikrotik linksys openwrt homeassistant osmc ring',
  games: 'steamdeck playstation playstation5 nintendoswitch nintendo atari sega',
  printer: 'bambulab creality anycubic octoprint ankermake',
  wearable: 'garmin fitbit oculus wearos',
  input: 'razer corsair logitech logitechg steelseries wacom ifixit',
};
const hardwareKind = new Map(
  Object.entries(hardwareFamilies).flatMap(([key, names]) =>
    names.split(' ').map((name) => [name, key]),
  ),
);
const brandTones = {
  nvidia: '#8fb950',
  tesla: '#e97879',
  amd: '#ec8b7e',
  intel: '#83abeb',
  raspberrypi: '#dc818e',
  arduino: '#5cb4a6',
  github: '#9693b3',
  gitlab: '#e99073',
  docker: '#7baae8',
  python: '#6da1df',
  react: '#64c6dc',
  rust: '#d8956d',
  linux: '#f1c873',
  typescript: '#729ad5',
  figma: '#e697b0',
  vercel: '#a7a5b0',
  kubernetes: '#789be3',
  javascript: '#f4c867',
};
const abbreviations = {
  nvidia: 'RTX',
  amd: 'AMD',
  raspberrypi: 'Pi',
  stmicroelectronics: 'ST',
  nordicsemiconductor: 'Nordic',
  homeassistant: 'HA',
  republicofgamers: 'ROG',
  blackmagicdesign: 'BMD',
  westerndigital: 'WD',
  kingstontechnology: 'Kingston',
  logitechg: 'Logi G',
  playstation: 'PS',
  playstation5: 'PS5',
  nintendoswitch: 'Switch',
  javascript: 'JS',
  typescript: 'TS',
  kubernetes: 'K8s',
  python: 'PY',
  cplusplus: 'C++',
  csharp: 'C#',
  dotnetcore: '.NET',
  githubactions: 'Actions',
  visualstudio: 'VS',
  vscode: 'VS Code',
  androidstudio: 'Android',
  playwright: 'Playwright',
  postgresql: 'Postgres',
  tailwindcss: 'Tailwind',
};
function inscription(id, label) {
  if (abbreviations[id]) return abbreviations[id];
  if (label.length <= 11) return label;
  const first = label.split(/\s+/)[0];
  return first.length <= 10 ? first : first.slice(0, 9);
}

function circuit(group, tone, secondary, tag) {
  box(group, '#335b55', 0, 0, 0, 2.02, 1.67, 0.179, 0.165, -0.08);
  box(group, tone, -0.15, 0.03, 0.14, 1.26, 1.05, 0.321, 0.122, -0.08);
  glyph(group, tag, -0.15, 0.03, 0.308, 1.13, 0.36, ink);
  for (let n = 0; n < 4; n++) {
    const y = -0.422 + n * 0.246;
    line(
      group,
      '#d0b875',
      [
        [0.48, y, 0.123],
        [0.65, y, 0.123],
        [0.79, y + 0.082, 0.123],
      ],
      0.025,
    );
    disk(group, secondary, 0.79, y + 0.082, 0.117, 0.059, 0.07);
  }
  for (const x of [-0.755, 0.755])
    for (const y of [-0.679, 0.679]) disk(group, '#acc3a0', x, y, 0.101, 0.056, 0.046);
}

function frontPanel(group, tone, tag) {
  box(group, tone, 0, 0, 0, 1.94, 1.52, 0.57, 0.24, -0.085);
  box(group, '#323746', 0, 0.112, 0.315, 1.59, 0.693, 0.119, 0.133, -0.085);
  glyph(group, tag, 0, 0.113, 0.389, 1.42, 0.48, pearl);
  for (const [i, color] of [mint, apricot, blue].entries())
    lampDot(group, color, -0.56 + i * 0.183, -0.467, 0.317, 0.054);
}

function hardwareSticker(group, id, label) {
  const colors = palette(id);
  const tone = brandTones[id] ?? colors.accent;
  const tag = inscription(id, label);
  switch (hardwareKind.get(id)) {
    case 'chip':
      chip(group, tone);
      glyph(group, tag, 0, -0.012, 0.29, 1.08, 0.41, ink);
      return;
    case 'board':
      return circuit(group, tone, colors.detail, tag);
    case 'computer':
      screen(group, tone, 0, 0.24, 0, 2.0, 1.39);
      glyph(group, tag, 0, 0.35, 0.18, 1.58, 0.48, pearl);
      keyboard(group, '#b3bdd3', 0, -0.79, 0.185, 1.87);
      return;
    case 'phone':
      box(group, tone, 0, 0, 0, 1.22, 2.06, 0.355, 0.175, -0.11);
      box(group, '#34405a', 0.022, 0.058, 0.198, 0.979, 1.63, 0.065, 0.102, -0.11);
      box(group, colors.detail, 0.031, 0.327, 0.245, 0.66, 0.42, 0.053, 0.081, -0.11);
      glyph(group, tag, 0, -0.247, 0.249, 0.75, 0.384, pearl);
      lampDot(group, pearl, -0.089, -0.864, 0.202, 0.066);
      return;
    case 'camera':
      camera(group, tone, 'camera');
      glyph(group, tag, -0.47, -0.4, 0.37, 0.76, 0.195, ink);
      return;
    case 'sound':
      box(group, tone, 0, 0, 0, 1.27, 1.89, 0.729, 0.183);
      for (const [y, r] of [
        [-0.35, 0.426],
        [0.435, 0.269],
      ]) {
        disk(group, ink, 0, y, 0.391, r, 0.144);
        ring(group, colors.detail, 0, y, 0.47, r * 0.68, 0.057);
      }
      glyph(group, tag, 0, -0.808, 0.375, 0.92, 0.17, ink);
      return;
    case 'disk':
    case 'network': {
      const stack = hardwareKind.get(id) === 'disk';
      for (let n = 0; n < 2; n++) {
        box(group, n ? tone : '#636e86', 0, -0.405 + n * 0.71, 0, 1.95, 0.67, 0.85, 0.135);
        box(group, '#343b50', 0.013, -0.4 + n * 0.71, 0.442, 1.64, 0.335, 0.083, 0.079);
        for (const x of [-0.647, -0.478, -0.314])
          lampDot(group, colors.detail, x, -0.4 + n * 0.71, 0.497, 0.049);
      }
      if (!stack)
        for (const x of [-0.68, 0.68])
          rod(group, tone, [x, 0.39, -0.15], [x * 1.25, 0.985, -0.1], 0.065);
      glyph(group, tag, 0.203, 0.31, 0.498, 1.11, 0.325, pearl);
      return;
    }
    case 'games':
      handConsole(group, tone);
      glyph(group, tag, 0, 0.14, 0.375, 0.74, 0.27, pearl);
      return;
    case 'printer':
      for (const x of [-0.77, 0.77]) rod(group, tone, [x, -0.68, 0], [x, 0.74, 0], 0.115);
      box(group, tone, 0, 0.745, 0, 1.75, 0.24, 0.65, 0.085);
      box(group, ink, 0, -0.631, 0.12, 1.86, 0.311, 0.733, 0.099);
      box(group, colors.detail, 0.09, -0.04, 0.14, 0.54, 0.57, 0.55, 0.075);
      rod(group, tone, [-0.77, 0.49, 0], [0.77, 0.49, 0], 0.055);
      glyph(group, tag, 0, -0.645, 0.502, 1.48, 0.27, pearl);
      return;
    case 'wearable':
      if (id === 'oculus') {
        box(group, tone, 0, -0.03, 0, 1.92, 1.07, 0.52, 0.25);
        for (const x of [-0.39, 0.39]) disk(group, ink, x, 0.045, 0.278, 0.296, 0.17);
        for (const x of [-1.02, 1.02]) ring(group, colors.detail, x, 0.05, -0.055, 0.226, 0.062);
      } else {
        watch(group, tone, 'watch');
        for (const y of [-0.872, 0.712]) box(group, tone, 0, y, -0.1, 0.691, 0.63, 0.275, 0.117);
      }
      glyph(group, tag, 0, -0.423, 0.35, 0.795, 0.186, ink);
      return;
    case 'input':
      if (id === 'ifixit') {
        workshopTool(group, tone, 'toolbox');
        glyph(group, 'iFixit', 0, -0.176, 0.475, 0.84, 0.289, ink);
      } else {
        keyboard(group, tone, 0, -0.16, 0, 2.0);
        box(group, ink, 0, 0.458, 0.17, 1.252, 0.36, 0.17, 0.09);
        glyph(group, tag, 0, 0.454, 0.275, 1.09, 0.302, pearl);
      }
      return;
    default:
      if (id === 'tesla') {
        box(group, tone, 0, -0.43, 0, 2.03, 0.73, 0.641, 0.19);
        box(group, tone, -0.05, 0.024, -0.01, 1.13, 0.63, 0.58, 0.195);
        for (const x of [-0.65, 0.65]) {
          disk(group, ink, x, -0.69, 0.276, 0.275, 0.213);
          disk(group, '#afb5ca', x, -0.69, 0.397, 0.133, 0.069);
        }
        glyph(group, 'TESLA', 0, -0.28, 0.353, 0.879, 0.242, ink);
      } else frontPanel(group, tone, tag);
  }
}

const languages = new Set(
  'javascript typescript html5 css3 go java c cplusplus csharp dart kotlin swift ruby php scala lua elixir erlang haskell clojure julia perl r zig nim crystal bash powershell wasm'.split(
    ' ',
  ),
);
const frameworks = new Set(
  'spring dotnetcore django flask fastapi laravel rails express nodejs denojs bun nextjs nuxtjs vuejs angular svelte astro solidjs qwik electron flutter tailwindcss bootstrap sass materialui'.split(
    ' ',
  ),
);
const database = new Set(
  'graphql prisma sequelize postgresql mysql mongodb redis sqlite mariadb neo4j cassandra elasticsearch supabase firebase'.split(
    ' ',
  ),
);
const quality = new Set(
  'vitejs webpack rollup babel eslint jest vitest playwright cypressio storybook'.split(' '),
);
const infra = new Set(
  'nginx apache prometheus grafana terraform ansible helm jenkins circleci githubactions kubernetes'.split(
    ' ',
  ),
);
const editors = new Set(
  'visualstudio vscode intellij neovim vim webstorm pycharm androidstudio'.split(' '),
);

function developerSticker(group, id, label) {
  const colors = palette(id);
  const tone = brandTones[id] ?? colors.accent;
  const tag = inscription(id, label);

  if (id === 'react') {
    for (let n = 0; n < 3; n++) {
      const orbit = ring(group, '#77c6de', 0, 0.146, 0, 0.79, 0.08, (n * Math.PI) / 3);
      orbit.scale.set(0.59, 1, 1);
    }
    ball(group, '#9fe4e5', 0, 0.146, 0.034, 0.223);
    box(group, ink, 0, -0.926, 0.026, 1.19, 0.316, 0.38, 0.099);
    glyph(group, 'React', 0, -0.924, 0.24, 1.04, 0.267);
    return;
  }
  if (id === 'docker') {
    for (const [x, y] of [
      [-0.63, -0.22],
      [0, -0.22],
      [0.63, -0.22],
      [0, 0.34],
      [0.63, 0.34],
      [0.63, 0.9],
    ]) {
      box(group, tone, x, y, 0, 0.536, 0.476, 0.49, 0.096);
      box(group, pearl, x, y, 0.257, 0.376, 0.049, 0.065, 0.025);
    }
    box(group, '#365981', 0, -0.788, 0, 1.83, 0.42, 0.487, 0.135);
    glyph(group, 'Docker', 0, -0.79, 0.265, 1.42, 0.299);
    return;
  }
  if (id === 'python') {
    tubing(
      group,
      tone,
      [
        [0.52, 0.55, 0.08],
        [0.17, 0.87, 0.13],
        [-0.45, 0.7, 0.115],
        [-0.55, 0.22, 0.14],
        [-0.2, 0.07, 0.083],
        [0.24, 0.083, 0.077],
      ],
      0.213,
    );
    tubing(
      group,
      gold,
      [
        [-0.53, -0.56, 0.08],
        [-0.177, -0.867, 0.13],
        [0.44, -0.7, 0.115],
        [0.54, -0.21, 0.14],
        [0.2, -0.066, 0.083],
        [-0.24, -0.083, 0.077],
      ],
      0.213,
    );
    lampDot(group, pearl, 0.337, 0.833, 0.272, 0.047);
    lampDot(group, ink, -0.337, -0.813, 0.27, 0.047);
    return;
  }
  if (id === 'rust') {
    workshopTool(group, tone, 'gear');
    glyph(group, 'RUST', 0, 0.02, 0.34, 0.71, 0.298, pearl);
    return;
  }
  if (id === 'figma') {
    for (const [i, color] of [rose, apricot, gold, mint, blue].entries()) {
      box(
        group,
        color,
        -0.66 + i * 0.313,
        0.076,
        -0.08 + i * 0.051,
        0.481,
        1.45,
        0.236,
        0.152,
        -0.46 + i * 0.144,
      );
    }
    box(group, '#48415b', 0, -0.62, 0.21, 1.523, 0.345, 0.341, 0.113);
    glyph(group, tag, 0, -0.635, 0.4, 1.05, 0.254);
    return;
  }
  if (id === 'linux') {
    ball(group, '#495169', 0, 0.052, 0, 0.642, 0.893, 0.469);
    ball(group, foam, 0, -0.212, 0.412, 0.526, 0.505, 0.181);
    for (const x of [-0.2, 0.2]) ball(group, ink, x, 0.39, 0.441, 0.077, 0.104, 0.057);
    prism(
      group,
      gold,
      [
        [-0.256, 0],
        [0.256, 0],
        [0, -0.24],
      ],
      0,
      0.23,
      0.461,
      0.131,
      0.04,
    );
    for (const x of [-0.344, 0.344]) ball(group, gold, x, -0.711, 0.432, 0.238, 0.134, 0.246);
    return;
  }
  if (/github|gitlab|^git$|subversion/.test(id)) {
    box(group, ink, 0, 0, 0, 1.842, 1.772, 0.405, 0.209, -0.095);
    line(
      group,
      tone,
      [
        [-0.46, -0.323, 0.24],
        [-0.35, 0.25, 0.24],
        [0.13, 0.481, 0.24],
        [0.55, 0.501, 0.24],
      ],
      0.067,
    );
    line(
      group,
      tone,
      [
        [0.13, 0.481, 0.24],
        [0.27, 0.04, 0.24],
        [0.59, -0.077, 0.24],
      ],
      0.052,
    );
    for (const [x, y] of [
      [-0.46, -0.323],
      [0.55, 0.501],
      [0.59, -0.077],
    ])
      disk(group, pearl, x, y, 0.248, 0.097, 0.086);
    glyph(group, tag, 0.111, -0.49, 0.227, 1.48, 0.33, pearl);
    return;
  }
  if (languages.has(id)) {
    prism(
      group,
      tone,
      [
        [0, 0.883],
        [0.78, 0.443],
        [0.78, -0.443],
        [0, -0.883],
        [-0.78, -0.443],
        [-0.78, 0.443],
      ],
      0,
      0,
      0,
      0.36,
      0.11,
      -0.04,
    );
    disk(group, ink, 0, 0.054, 0.246, 0.552, 0.16, 6);
    glyph(group, tag, 0, 0.05, 0.337, 1.02, 0.51, pearl);
    for (const x of [-0.26, 0, 0.26]) lampDot(group, pearl, x, -0.669, 0.24, 0.054);
    return;
  }
  if (database.has(id)) {
    for (let n = 0; n < 3; n++) {
      const y = -0.645 + n * 0.49;
      rod(group, n % 2 ? tone : colors.detail, [0, y, 0], [0, y + 0.4, 0], 0.73);
      rod(group, '#bdc7d7', [0, y + 0.398, 0], [0, y + 0.454, 0], 0.73);
    }
    box(group, ink, 0, 0.155, 0.735, 1.32, 0.41, 0.118, 0.092);
    glyph(group, tag, 0, 0.146, 0.811, 1.18, 0.326);
    return;
  }
  if (frameworks.has(id)) {
    for (let i = 0; i < 3; i++) {
      box(
        group,
        i === 2 ? tone : colors.detail,
        0,
        -0.526 + i * 0.473,
        -0.25 + i * 0.16,
        1.63,
        0.52,
        0.634,
        0.108,
        -0.105 + i * 0.084,
      );
    }
    box(group, ink, 0, 0.364, 0.414, 1.335, 0.353, 0.13, 0.09);
    glyph(group, tag, 0, 0.354, 0.492, 1.213, 0.281);
    return;
  }
  if (quality.has(id)) {
    prism(
      group,
      tone,
      [
        [-0.78, 0.712],
        [0.864, 0.712],
        [0.864, -0.421],
        [0.48, -0.81],
        [-0.78, -0.81],
      ],
      0,
      0,
      0,
      0.316,
      0.085,
      0.1,
    );
    line(
      group,
      ink,
      [
        [-0.407, 0.238, 0.249],
        [-0.12, -0.07, 0.249],
        [0.439, 0.495, 0.249],
      ],
      0.081,
    );
    glyph(group, tag, 0, -0.49, 0.255, 1.32, 0.3, ink);
    return;
  }
  if (infra.has(id)) {
    for (const [index, [x, y]] of [
      [-0.58, 0.47],
      [0.58, 0.47],
      [0, -0.55],
    ].entries()) {
      if (index !== 2)
        line(
          group,
          colors.detail,
          [
            [x, y, 0.05],
            [x, 0, 0.05],
            [0, -0.55, 0.05],
          ],
          0.067,
        );
      box(group, index === 2 ? colors.detail : tone, x, y, 0.08, 0.887, 0.62, 0.483, 0.127);
      box(group, ink, x, y, 0.342, 0.66, 0.273, 0.106, 0.076);
      if (index === 2) glyph(group, tag, x, y, 0.413, 0.62, 0.237);
      else for (const dx of [-0.16, 0.005, 0.169]) lampDot(group, pearl, x + dx, y, 0.411, 0.045);
    }
    return;
  }
  if (editors.has(id)) {
    screen(group, tone, 0, 0.029, 0, 1.93, 1.58);
    glyph(group, tag, 0.04, 0.032, 0.168, 1.51, 0.51, pearl);
    for (let n = 0; n < 4; n++)
      box(group, colors.detail, -0.61 + n * 0.195, -0.547, 0.162, 0.147, 0.119, 0.071, 0.028);
    return;
  }
  frontPanel(group, tone, tag);
}

export function techSticker(group, id, label, hardware) {
  const name = id.replace(/^(hw|dev)-/, '');
  group.rotation.z = palette(id).pose;
  if (hardware) hardwareSticker(group, name, label);
  else developerSticker(group, name, label);
}

export function reactionBadge(group) {
  // A pair of molded speech tiles and the sparkle that leaves the front tile.
  box(group, '#62b4ad', 0.39, 0.195, -0.21, 1.186, 1.059, 0.414, 0.228, -0.14);
  prism(
    group,
    '#62b4ad',
    [
      [0.13, 0.163],
      [0.15, -0.258],
      [-0.159, 0.111],
    ],
    0.738,
    -0.316,
    -0.19,
    0.21,
    0.061,
    -0.06,
  );
  const foreground = new THREE.Group();
  group.add(foreground);
  foreground.rotation.z = -0.14;
  box(foreground, '#ffc278', -0.279, -0.152, 0.118, 1.263, 0.964, 0.35, 0.216);
  prism(
    foreground,
    '#ffc278',
    [
      [-0.13, 0.142],
      [-0.099, -0.309],
      [0.176, 0.137],
    ],
    -0.658,
    -0.553,
    0.106,
    0.23,
    0.058,
  );
  for (const x of [-0.49, -0.083])
    ball(foreground, '#62455c', x, -0.074, 0.316, 0.091, 0.104, 0.046);
  tubing(
    foreground,
    '#62455c',
    [
      [-0.488, -0.305, 0.314],
      [-0.283, -0.384, 0.328],
      [-0.073, -0.306, 0.317],
    ],
    0.047,
  );
  star(group, '#ffe5a8', 0.742, 0.749, 0.184, 0.371, 4, 0.087);
  star(group, '#f09591', 0.327, 1.026, 0.19, 0.143, 4, 0.1);
}

export function featureHardware(group) {
  chip(group, '#8fd3bd');
  const mark = [
    [-0.32, -0.13, 0.323],
    [0, 0.28, 0.323],
    [0.26, 0.056, 0.323],
    [0.01, -0.33, 0.323],
  ];
  line(group, '#335c62', mark, 0.069);
  for (const point of mark) ball(group, '#edf8d4', ...point, 0.085);
}
