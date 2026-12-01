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

export function wrappedGift(group, tone = apricot) {
  box(group, tone, 0, -0.2, 0, 1.55, 1.2, 0.99, 0.149);
  box(group, tone, 0, 0.438, 0, 1.67, 0.24, 1.07, 0.097);
  box(group, gold, 0, 0.109, 0.53, 0.215, 1.44, 0.124, 0.041);
  for (const side of [-1, 1]) {
    const bow = ring(group, gold, side * 0.246, 0.678, 0.029, 0.235, 0.074, -side * 0.38);
    bow.scale.set(1.16, 0.67, 0.98);
  }
  ball(group, gold, 0, 0.599, 0.064, 0.135, 0.137, 0.132);
}

export function celebration(group, tone, id) {
  if (id === 'wrapped-gift') return wrappedGift(group, tone);
  if (id === 'balloon') {
    ball(group, tone, 0, 0.293, 0.01, 0.615, 0.758, 0.52, -0.16);
    rod(group, tone, [-0.078, -0.371, 0], [-0.105, -0.539, 0.048], 0.09, 0.146);
    tubing(
      group,
      '#a799b3',
      [
        [-0.1, -0.54, 0.05],
        [0.164, -0.765, 0.045],
        [0.004, -1.012, 0.18],
      ],
      0.037,
    );
    return;
  }
  if (/confetti|party-popper|fireworks|sparkler|firecracker/.test(id)) {
    const ballKind = id === 'confetti-ball';
    const sparksOnly = id === 'fireworks' || id === 'sparkler';
    if (ballKind) ball(group, tone, -0.29, -0.177, 0, 0.592, 0.557, 0.5);
    else if (sparksOnly) rod(group, tone, [-0.55, -0.92, 0], [0.14, 0.3, 0.03], 0.078, 0.043);
    else rod(group, tone, [-0.65, -0.895, 0], [-0.065, 0.015, 0], 0.067, 0.454);
    for (const [i, x, y] of [
      [0, 0.46, 0.82],
      [1, 0.86, 0.36],
      [2, 0.212, 0.23],
      [3, -0.35, 0.54],
      [4, 0.71, -0.15],
      [5, -0.02, 0.93],
    ]) {
      if (i % 2)
        box(group, [apricot, mint, blue][i % 3], x, y, 0.047, 0.152, 0.264, 0.111, 0.034, i * 0.69);
      else star(group, [gold, rose, mint][i / 2], x, y, 0.14, i === 0 ? 0.34 : 0.235, 4, 0.16 * i);
    }
    return;
  }
  if (/sparkles|star|comet/.test(id)) {
    if (id === 'comet') {
      tubing(
        group,
        blue,
        [
          [-0.74, 0.57, -0.06],
          [-0.03, 0.155, -0.024],
          [0.72, -0.37, 0.037],
        ],
        0.16,
      );
      ball(group, apricot, 0.65, -0.372, 0.031, 0.33, 0.34, 0.28);
    } else
      star(
        group,
        gold,
        id === 'sparkles' ? -0.29 : 0,
        0.03,
        0,
        0.77,
        id === 'sparkles' ? 4 : 5,
        0.16,
      );
    if (id === 'sparkles' || id === 'shooting-star') {
      star(group, rose, 0.62, 0.53, 0.05, 0.27, 4, 0.17);
      star(group, mint, 0.61, -0.48, 0.11, 0.24, 4, -0.49);
    }
    return;
  }
  const cup = id === 'trophy';
  if (cup) {
    rod(group, gold, [0, -0.34, 0], [0, 0.64, 0], 0.35, 0.63);
    for (const x of [-0.62, 0.62]) ring(group, gold, x, 0.163, -0.06, 0.382, 0.071);
    rod(group, gold, [0, -0.762, 0], [0, -0.3, 0], 0.13);
    box(group, tone, 0, -0.864, 0.01, 1.16, 0.28, 0.74, 0.09);
    return;
  }
  if (id === 'crown') {
    prism(
      group,
      gold,
      [
        [-0.84, -0.38],
        [-0.923, 0.443],
        [-0.371, 0.109],
        [0, 0.677],
        [0.38, 0.109],
        [0.93, 0.443],
        [0.82, -0.38],
      ],
      0,
      0,
      0,
      0.4,
      0.101,
      -0.1,
    );
    for (const x of [-0.57, 0, 0.57])
      disk(group, x === 0 ? rose : blue, x, -0.049, 0.294, 0.117, 0.054);
    return;
  }
  if (id === 'gem-stone') {
    prism(
      group,
      tone,
      [
        [-0.82, 0.366],
        [-0.442, 0.77],
        [0.47, 0.77],
        [0.82, 0.366],
        [0, -0.73],
      ],
      0,
      0,
      0,
      0.53,
      0.11,
      0.14,
    );
    prism(
      group,
      foam,
      [
        [-0.45, 0.339],
        [0.31, 0.41],
        [0, -0.494],
      ],
      0,
      0,
      0.321,
      0.027,
      0.012,
      0.14,
    );
    return;
  }
  if (/ball/.test(id)) {
    if (id === 'mirror-ball') {
      ball(group, '#aab0c4', 0, 0, 0, 0.84);
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++) {
          const x = i * 0.23,
            y = j * 0.23;
          box(
            group,
            (i + j) % 2 ? '#caddf1' : '#8797b3',
            x,
            y,
            Math.sqrt(0.7 - x * x - y * y),
            0.205,
            0.205,
            0.047,
            0.034,
          );
        }
    } else {
      ball(group, id === 'pool-8-ball' ? ink : '#a29cef', 0, 0.14, 0, 0.805);
      disk(group, pearl, 0, 0.168, 0.804, 0.232, 0.062);
      if (id === 'pool-8-ball') glyph(group, '8', 0, 0.168, 0.842, 0.35, 0.25, ink);
      else box(group, tone, 0, -0.7, 0.02, 1.27, 0.26, 0.66, 0.118);
    }
    return;
  }
  rod(group, tone, [-0.64, -0.73, 0.12], [0.39, 0.459, 0.122], 0.091);
  star(group, gold, 0.56, 0.627, 0.11, 0.383, 4, -0.19);
}

function music(group, tone, id) {
  if (id === 'drum') {
    rod(group, tone, [0, -0.58, 0], [0, 0.522, 0], 0.77);
    rod(group, pearl, [0, 0.525, 0], [0, 0.633, 0], 0.79);
    for (const side of [-1, 1])
      rod(group, gold, [-side * 0.62, 0.374, 0.52], [side * 0.66, 0.897, 0.584], 0.064, 0.039);
    return;
  }
  if (id === 'artist-palette') {
    ball(group, pearl, 0, -0.04, 0, 1.01, 0.691, 0.223, -0.13);
    for (const [i, x, y] of [
      [0, -0.58, 0.25],
      [1, -0.27, 0.44],
      [2, 0.142, 0.42],
      [3, 0.525, 0.245],
      [4, 0.65, -0.11],
      [5, -0.423, -0.32],
    ])
      lampDot(group, [rose, apricot, gold, mint, blue, tone][i], x, y, 0.238, 0.13);
    rod(group, tone, [-0.46, -0.52, 0.252], [0.51, 0.52, 0.318], 0.051);
    return;
  }
  if (id === 'guitar') {
    ball(group, tone, -0.48, -0.38, 0, 0.58, 0.57, 0.277, -0.23);
    ball(group, tone, -0.114, -0.105, 0.015, 0.463, 0.459, 0.24);
    rod(group, pearl, [-0.08, -0.07, 0.055], [0.846, 0.777, 0.086], 0.14, 0.103);
    disk(group, ink, -0.329, -0.332, 0.261, 0.196, 0.061);
    return;
  }
  if (id === 'accordion') {
    box(group, tone, 0, 0, 0, 1.76, 1.22, 0.36, 0.13);
    for (let i = 0; i < 6; i++)
      box(group, '#656e86', -0.41 + i * 0.154, 0, 0.237, 0.097, 1, 0.076, 0.033);
    for (let i = 0; i < 6; i++)
      box(group, pearl, -0.68, -0.419 + i * 0.151, 0.24, 0.19, 0.11, 0.061, 0.022);
    return;
  }
  const sax = id === 'saxophone';
  if (sax || id === 'trumpet') {
    tubing(
      group,
      gold,
      sax
        ? [
            [-0.41, 0.84, 0],
            [0.05, 0.79, 0.062],
            [-0.04, -0.34, 0.083],
            [0.27, -0.648, 0.139],
            [0.64, -0.265, 0.16],
          ]
        : [
            [-0.79, 0.339, 0],
            [0.342, 0.35, 0.1],
            [0.401, -0.191, 0.127],
            [-0.321, -0.191, 0.125],
            [-0.181, 0.041, 0.151],
            [0.87, 0.25, 0.182],
          ],
      0.139,
    );
    rod(
      group,
      gold,
      sax ? [0.562, -0.387, 0.147] : [0.702, 0.222, 0.172],
      sax ? [0.76, 0.163, 0.207] : [1.028, 0.258, 0.188],
      0.149,
      0.34,
    );
    return;
  }
  for (const [x, y] of [
    [-0.47, -0.527],
    [0.49, -0.243],
  ]) {
    ball(group, tone, x, y, 0.03, 0.321, 0.193, 0.16, 0.25);
    rod(group, tone, [x + 0.235, y, 0.03], [x + 0.241, y + 0.94, 0.04], 0.079);
  }
  rod(group, tone, [-0.235, 0.397, 0.043], [0.736, 0.697, 0.047], 0.097);
}

function arcade(group, tone, id) {
  if (/puzzle|game-die|slot/.test(id)) {
    box(group, tone, 0, 0, 0, 1.48, 1.48, 0.56, 0.203, -0.12);
    if (id === 'game-die') {
      for (const [x, y] of [
        [-0.36, -0.36],
        [0, 0],
        [0.36, 0.36],
        [-0.36, 0.36],
        [0.36, -0.36],
      ])
        lampDot(group, pearl, x, y, 0.303, 0.116);
    } else if (id === 'slot-machine') {
      box(group, ink, 0, 0.21, 0.314, 1.3, 0.53, 0.121, 0.085);
      glyph(group, '777', 0, 0.2, 0.389, 1.01, 0.4, gold);
      rod(group, pearl, [0.82, -0.14, 0.09], [1, 0.675, 0.12], 0.075);
      ball(group, apricot, 1, 0.675, 0.12, 0.142);
    } else
      for (const [x, y] of [
        [-0.68, 0.24],
        [0.62, -0.17],
        [0.16, 0.67],
      ])
        ball(group, tone, x, y, 0.022, 0.281, 0.292, 0.229);
    return;
  }
  if (id === 'bowling') {
    for (const x of [-0.5, 0.35]) {
      ball(group, pearl, x, -0.049, 0.0, 0.31, 0.62, 0.28, 0.14);
      ball(group, pearl, x + 0.06, 0.54, 0.0, 0.18, 0.25, 0.168);
      rod(group, rose, [x + 0.06, 0.305, 0], [x + 0.06, 0.415, 0], 0.149);
    }
    ball(group, tone, 0.56, -0.536, 0.378, 0.39);
    return;
  }
  if (id === 'chess-pawn') {
    rod(group, tone, [0, -0.76, 0], [0, -0.56, 0], 0.56);
    rod(group, tone, [0, -0.56, 0], [0, 0.25, 0], 0.497, 0.211);
    ball(group, tone, 0, 0.477, 0, 0.34);
    return;
  }
  if (id === 'circus-tent') {
    rod(group, tone, [0, -0.681, 0], [0, 0.097, 0], 0.954, 0.953);
    rod(group, apricot, [0, 0.096, 0], [0, 0.839, 0], 1.01, 0.056);
    for (const x of [-0.64, -0.346, 0.346, 0.64])
      box(group, pearl, x, -0.184, 0.716, 0.122, 0.885, 0.07, 0.057);
    return;
  }
  if (id === 'carousel-horse') {
    ball(group, tone, 0, 0.08, 0.01, 0.71, 0.39, 0.28);
    ball(group, tone, 0.49, 0.51, 0.028, 0.314, 0.321, 0.25, -0.35);
    for (const x of [-0.54, 0.39])
      rod(group, tone, [x, -0.041, 0.0], [x + 0.15, -0.535, 0.12], 0.129);
    rod(group, gold, [0, -0.918, 0.175], [0, 0.987, 0.169], 0.056);
    disk(group, apricot, 0.6, 0.6, 0.252, 0.081, 0.045);
    return;
  }
  const wheel = id === 'ferris-wheel';
  if (wheel) {
    ring(group, tone, 0, 0.103, 0, 0.842, 0.11);
    for (let i = 0; i < 7; i++) {
      const angle = (i * Math.PI * 2) / 7;
      const x = Math.sin(angle) * 0.832,
        y = Math.cos(angle) * 0.832 + 0.103;
      rod(group, pearl, [0, 0.103, 0], [x, y, 0], 0.044);
      box(group, [mint, rose, gold, blue][i % 4], x, y, 0.058, 0.256, 0.283, 0.215, 0.059);
    }
  } else
    tubing(
      group,
      tone,
      [
        [-1, 0.05, 0],
        [-0.52, 0.73, 0.045],
        [0, -0.37, 0.1],
        [0.51, 0.28, 0.15],
        [0.99, -0.327, 0.18],
      ],
      0.125,
    );
  for (const x of [-0.62, 0.58]) rod(group, ink, [x, -0.92, 0.02], [x * 0.45, -0.17, -0.09], 0.083);
}

function weather(group, tone, id) {
  if (/flag/.test(id)) {
    rod(group, ink, [-0.79, -1.025, 0], [-0.79, 0.943, 0], 0.049);
    for (let i = 0; i < 6; i++)
      box(
        group,
        id === 'rainbow-flag' ? [rose, apricot, gold, mint, blue, tone][i] : i % 2 ? pearl : ink,
        -0.1,
        0.68 - i * 0.174,
        0.12,
        1.36,
        0.174,
        0.1,
        0.061,
      );
    return;
  }
  if (id === 'rainbow') {
    for (const [i, color] of [rose, apricot, gold, mint, blue].entries()) {
      const r = 1 - i * 0.137;
      const pts = Array.from({ length: 18 }, (_, n) => [
        Math.cos((n / 17) * Math.PI) * r,
        Math.sin((n / 17) * Math.PI) * r - 0.25,
        0.024 * i,
      ]);
      tubing(group, color, pts, 0.079);
    }
    for (const x of [-0.82, 0.82]) ball(group, foam, x, -0.289, 0.174, 0.263, 0.14, 0.144);
    return;
  }
  if (id === 'sun') {
    disk(group, gold, 0, 0, 0, 0.54, 0.315);
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4;
      star(group, apricot, Math.cos(t) * 0.765, Math.sin(t) * 0.765, 0.1, 0.173, 4, t);
    }
    return;
  }
  if (id === 'crescent-moon') {
    const pts = Array.from({ length: 27 }, (_, i) => {
      const t = 0.28 + (i / 26) * Math.PI * 1.75;
      return [Math.cos(t) * 0.81, Math.sin(t) * 0.81];
    });
    pts.push([0.44, -0.362], [0.032, -0.188], [-0.135, 0.152], [-0.025, 0.525], [0.48, 0.706]);
    prism(group, gold, pts, 0, 0, 0, 0.25, 0.111, -0.21);
    return;
  }
  if (id === 'high-voltage') {
    prism(
      group,
      gold,
      [
        [-0.22, 0.84],
        [0.47, 0.84],
        [0.15, 0.242],
        [0.535, 0.243],
        [-0.29, -0.857],
        [-0.133, -0.17],
        [-0.535, -0.17],
      ],
      0,
      0,
      0,
      0.29,
      0.072,
      -0.04,
    );
    return;
  }
  if (id === 'snowflake') {
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 3;
      const tip = [Math.cos(t) * 0.88, Math.sin(t) * 0.88, 0];
      rod(group, '#9fdaeb', [0, 0, 0], tip, 0.079, 0.057);
      for (const offset of [-0.46, 0.46])
        rod(
          group,
          '#9fdaeb',
          [Math.cos(t) * 0.55, Math.sin(t) * 0.55, 0],
          [Math.cos(t + offset) * 0.79, Math.sin(t + offset) * 0.79, 0.031],
          0.061,
          0.041,
        );
    }
    return;
  }
  if (id === 'volcano') {
    prism(
      group,
      '#9e786a',
      [
        [-1, -0.7],
        [1, -0.7],
        [0.35, 0.37],
        [-0.29, 0.37],
      ],
      0,
      0,
      0,
      0.58,
      0.159,
    );
    tubing(
      group,
      apricot,
      [
        [0.15, 0.43, 0.38],
        [0.33, -0.05, 0.39],
        [0.23, -0.475, 0.39],
      ],
      0.104,
    );
    star(group, gold, -0.083, 0.742, 0.14, 0.24, 4);
    return;
  }
  for (let i = 0; i < 5; i++) {
    const ringShape = ring(
      group,
      i % 2 ? '#aaabcb' : tone,
      0.127 - i * 0.05,
      -0.67 + i * 0.35,
      0,
      0.22 + i * 0.133,
      0.084,
    );
    ringShape.rotation.x = 1.09;
  }
}

export function cups(group, tone, id) {
  const bubble = id === 'bubble-tea' || id === 'tropical-drink';
  const clink = id.includes('clinking');
  const colors = clink ? [tone, apricot] : [tone];
  colors.forEach((color, i) => {
    const x = clink ? (i - 0.5) * 1.02 : 0;
    const glass = /glasses/.test(id);
    rod(group, color, [x, -0.567, 0], [x, 0.532, 0], glass ? 0.246 : 0.41, 0.597);
    rod(
      group,
      id.includes('beer') ? '#f3d181' : bubble ? '#dfaa83' : '#826665',
      [x, 0.504, 0],
      [x, 0.56, 0],
      0.531,
    );
    if (glass) {
      rod(group, pearl, [x, -0.725, 0], [x, -0.541, 0], 0.104);
      rod(group, pearl, [x, -0.774, 0], [x, -0.723, 0], 0.302);
    } else if (!bubble) {
      ring(group, color, x + 0.477, -0.037, -0.033, 0.279, 0.083);
    }
    if (bubble) {
      rod(group, pearl, [x + 0.221, 0.274, 0.02], [x + 0.395, 0.944, 0.05], 0.058);
      for (let n = 0; n < 5; n++)
        lampDot(group, ink, x - 0.288 + n * 0.14, -0.346 + (n % 2) * 0.11, 0.439, 0.071);
    }
  });
}

function food(group, tone, id) {
  if (/beverage|bubble-tea|drink|clinking/.test(id)) return cups(group, tone, id);
  if (/pizza|taco|burrito|croissant/.test(id)) {
    const taco = id === 'taco' || id === 'croissant';
    const pts = taco
      ? [
          [-0.96, -0.441],
          [-0.69, 0.274],
          [-0.23, 0.548],
          [0.369, 0.411],
          [0.88, -0.396],
        ]
      : [
          [-0.88, 0.52],
          [0.85, 0.38],
          [0.024, -0.833],
        ];
    if (id === 'burrito') {
      rod(group, '#d6a67d', [-0.593, -0.608, -0.05], [0.477, 0.509, 0.03], 0.487);
      ball(group, mint, 0.473, 0.51, 0.052, 0.453, 0.433, 0.115, 0.56);
    } else {
      prism(group, id === 'pizza' ? '#ffd37c' : '#d9a365', pts, 0, 0, 0, 0.29, 0.11, -0.14);
      for (const [x, y] of [
        [-0.49, 0.3],
        [0.331, 0.21],
        [0.025, -0.25],
      ])
        lampDot(group, taco ? apricot : '#d56566', x, y, 0.207, 0.139);
    }
    return;
  }
  if (/french-fries|popcorn/.test(id)) {
    box(group, id === 'popcorn' ? pearl : apricot, 0, -0.514, 0, 1.48, 0.96, 0.59, 0.135);
    for (let i = 0; i < 7; i++) {
      const x = -0.59 + i * 0.195;
      if (id === 'popcorn')
        ball(group, i % 2 ? pearl : gold, x, 0.096 + (i % 3) * 0.185, 0.02, 0.23, 0.255, 0.255);
      else
        box(
          group,
          gold,
          x,
          0.154 + (i % 3) * 0.168,
          -0.012,
          0.159,
          0.91,
          0.235,
          0.064,
          i * 0.08 - 0.257,
        );
    }
    return;
  }
  if (/ice-cream/.test(id)) {
    rod(group, '#ce9462', [0, -0.963, 0], [0, 0.129, 0], 0.038, 0.482);
    ball(group, tone, 0, 0.288, 0, 0.53, 0.29, 0.433);
    ball(group, id === 'soft-ice-cream' ? tone : rose, -0.103, 0.582, 0.014, 0.428, 0.323, 0.369);
    if (id === 'soft-ice-cream') ball(group, tone, 0.025, 0.862, 0.002, 0.239, 0.27, 0.248, 0.34);
    return;
  }
  if (/doughnut|cookie|waffle|pancakes/.test(id)) {
    if (id === 'doughnut') {
      ring(group, '#ca9768', 0, 0, 0, 0.57, 0.31);
      ring(group, tone, 0, 0, 0.171, 0.56, 0.219);
    } else if (id === 'waffle') {
      box(group, '#db9f63', 0, 0, 0, 1.59, 1.59, 0.3, 0.128, 0.13);
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          box(group, '#9d684e', i * 0.251, j * 0.251, 0.166, 0.143, 0.143, 0.071, 0.036, 0.13);
    } else {
      const layers = id === 'pancakes' ? 3 : 1;
      for (let i = 0; i < layers; i++)
        rod(group, '#d5a073', [0, -0.545 + i * 0.24, 0], [0, -0.336 + i * 0.24, 0], 0.791);
      if (id === 'pancakes') box(group, gold, 0, 0.19, 0.15, 0.435, 0.148, 0.407, 0.061, 0.15);
      else
        for (const [x, y] of [
          [-0.39, -0.13],
          [0.084, 0.102],
          [0.406, -0.11],
        ])
          lampDot(group, '#8d5c55', x, y, 0.727, 0.112);
    }
    return;
  }
  if (id === 'hamburger') {
    const layers = [
      ['#dc9e66', -0.59, -0.38, 0.72, 0.8],
      ['#6f4a46', -0.38, -0.16, 0.79, 0.78],
      ['#f5c367', -0.16, -0.081, 0.82, 0.81],
      ['#8ebe77', -0.081, 0.07, 0.88, 0.86],
      ['#ef886f', 0.07, 0.155, 0.77, 0.765],
    ];
    for (const [color, bottom, top, lower, upper] of layers)
      rod(group, color, [0, bottom, 0], [0, top, 0], lower, upper);
    ball(group, '#e5ae73', 0, 0.34, 0, 0.79, 0.36, 0.68);
    for (const [x, y, z] of [
      [-0.28, 0.61, 0.32],
      [0.31, 0.57, 0.38],
      [-0.49, 0.51, 0.26],
      [0.1, 0.67, 0.17],
      [0.436, 0.56, 0.22],
    ])
      ball(group, pearl, x, y, z, 0.06, 0.023, 0.037, 0.56);
    return;
  }
  if (/cake|bowl|sushi|honey/.test(id)) {
    const sushi = id === 'sushi';
    const bowl = id.includes('bowl');
    const base = sushi ? '#556c65' : bowl ? tone : pearl;
    rod(group, base, [0, -0.576, 0], [0, 0.362, 0], 0.672, 0.749);
    rod(group, bowl ? '#916455' : apricot, [0, 0.287, 0], [0, 0.425, 0], 0.756);
    if (sushi) box(group, rose, 0, 0.443, 0, 1.25, 0.27, 1.017, 0.116);
    if (id === 'birthday-cake')
      for (const x of [-0.32, 0, 0.32]) {
        rod(group, tone, [x, 0.42, 0], [x, 0.778, 0], 0.052);
        ball(group, gold, x, 0.832, 0, 0.063, 0.089, 0.05);
      }
    if (id === 'shortcake') ball(group, rose, 0, 0.463, 0.136, 0.176, 0.237, 0.176, 0.3);
    if (id === 'cupcake') ball(group, tone, 0, 0.46, 0.0, 0.65, 0.41, 0.54);
    if (id === 'honey-pot') glyph(group, 'HONEY', 0, -0.21, 0.74, 1.022, 0.26, ink);
    if (bowl)
      for (const x of [-0.31, 0.29])
        tubing(
          group,
          pearl,
          [
            [x, 0.475, 0.072],
            [x + 0.135, 0.712, 0.071],
            [x, 0.906, 0.065],
          ],
          0.042,
        );
    return;
  }
  if (id === 'chocolate-bar') {
    box(group, '#8f6460', 0, 0, 0, 1.27, 1.82, 0.26, 0.091, 0.17);
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 2; col++)
        box(
          group,
          '#b1806e',
          -0.255 + col * 0.53,
          -0.59 + row * 0.39,
          0.149,
          0.45,
          0.33,
          0.13,
          0.063,
          0.17,
        );
    return;
  }
  if (id === 'lollipop') {
    rod(group, pearl, [0, -1.0, 0], [0, 0.077, 0], 0.079);
    disk(group, tone, 0, 0.377, 0.014, 0.572, 0.299);
    ring(group, rose, 0, 0.377, 0.185, 0.312, 0.057);
    return;
  }
  // Wrapped candy.
  ball(group, tone, 0, 0, 0, 0.55, 0.394, 0.306);
  for (const side of [-1, 1])
    prism(
      group,
      rose,
      [
        [0, 0],
        [side * 0.59, -0.276],
        [side * 0.555, 0.299],
      ],
      side * 0.351,
      -0.02,
      0,
      0.235,
      0.071,
    );
}

export function partyProp(group, id) {
  const { accent: tone, pose } = palette(id);
  group.rotation.z = pose;
  if (
    /^(sparkles|party-popper|confetti-ball|balloon|wrapped-gift|trophy|crown|gem-stone|crystal-ball|magic-wand|mirror-ball|pool-8-ball|fireworks|sparkler|firecracker|glowing-star|shooting-star|comet)$/.test(
      id,
    )
  )
    return celebration(group, tone, id);
  if (/artist|musical|guitar|saxophone|trumpet|accordion|drum/.test(id))
    return music(group, tone, id);
  if (/game-die|slot|bowling|chess|puzzle|carousel|ferris|roller|circus/.test(id))
    return arcade(group, tone, id);
  if (/rainbow|^sun$|moon|voltage|tornado|volcano|snowflake|flag/.test(id))
    return weather(group, tone, id);
  return food(group, tone, id);
}
