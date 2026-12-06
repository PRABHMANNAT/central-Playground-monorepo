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

export function screen(group, tone, x = 0, y = 0, z = 0, w = 1.92, h = 1.28) {
  box(group, tone, x, y, z, w, h, 0.22, 0.115);
  box(group, '#2b3b56', x, y, z + 0.123, w - 0.21, h - 0.226, 0.047, 0.07);
  box(group, '#637f9e', x - 0.08, y + 0.08, z + 0.153, w - 0.5, h * 0.11, 0.018, 0.027);
  for (const [index, color] of [mint, gold, blue].entries())
    box(
      group,
      color,
      x - w * 0.22 + index * 0.18,
      y - 0.16,
      z + 0.164,
      0.1,
      0.17 + index * 0.06,
      0.026,
      0.025,
    );
}

export function keyboard(group, tone, x = 0, y = 0, z = 0, width = 1.98) {
  box(group, tone, x, y, z, width, 0.68, 0.3, 0.105);
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 7; col++) {
      const keyWidth = width / 8.6;
      box(
        group,
        row === 2 && col > 1 && col < 6 ? '#dfeadf' : pearl,
        x + (col - 3) * keyWidth,
        y + 0.2 - row * 0.198,
        z + 0.166,
        keyWidth * 0.76,
        0.126,
        0.049,
        0.025,
      );
    }
}

export function handConsole(group, tone, x = 0, y = 0, z = 0) {
  box(group, tone, x, y, z, 2.22, 1.15, 0.36, 0.24);
  screen(group, ink, x, y + 0.02, z + 0.198, 1.21, 0.819);
  for (const [dx, dy] of [
    [0.76, 0.17],
    [0.87, 0.03],
    [0.65, 0.02],
    [0.76, -0.12],
  ])
    disk(group, pearl, x + dx, y + dy, z + 0.2, 0.066, 0.08);
  box(group, ink, x - 0.765, y, z + 0.21, 0.41, 0.123, 0.09, 0.032);
  box(group, ink, x - 0.765, y, z + 0.215, 0.126, 0.37, 0.087, 0.032);
}

export function camera(group, tone, id) {
  const wide = id.includes('video') || id.includes('movie');
  box(group, tone, 0, -0.15, 0, 2, 0.99, 0.7, 0.17);
  box(group, ink, -0.57, 0.37, -0.08, 0.48, 0.23, 0.46, 0.07);
  disk(group, ink, 0.35, -0.14, 0.43, 0.46, 0.2);
  ring(group, pearl, 0.35, -0.14, 0.55, 0.36, 0.081);
  disk(group, '#6caac3', 0.35, -0.14, 0.571, 0.268, 0.115);
  ball(group, '#9fd9e8', 0.24, -0.045, 0.631, 0.086, 0.065, 0.048);
  if (wide) for (const x of [-0.44, 0.24]) disk(group, ink, x, 0.51, -0.18, 0.35, 0.23);
  if (id.includes('flash')) star(group, gold, -0.74, 0.65, 0.13, 0.32, 4, 0.16);
}

export function watch(group, tone, id) {
  if (id.includes('hourglass')) {
    for (const side of [-1, 1]) {
      rod(group, tone, [0, side * 0.83, 0], [0, side * 0.96, 0], 0.51);
      rod(group, '#c2dadb', [0, 0, 0], [0, side * 0.79, 0], 0.12, 0.43);
      const done = id === 'hourglass-done';
      if ((done && side === -1) || (!done && side === 1))
        rod(group, gold, [0, side * 0.65, 0.027], [0, side * 0.38, 0.035], 0.35, 0.22);
    }
    return;
  }
  disk(group, tone, 0, -0.09, 0, 0.87, 0.35);
  disk(group, foam, 0, -0.09, 0.185, 0.724, 0.065);
  for (let n = 0; n < 12; n++) {
    const t = (n * Math.PI) / 6;
    lampDot(group, ink, Math.sin(t) * 0.6, Math.cos(t) * 0.6 - 0.09, 0.235, 0.04);
  }
  line(
    group,
    ink,
    [
      [0.29, 0.12, 0.243],
      [0, -0.09, 0.243],
      [0, 0.44, 0.243],
    ],
    0.052,
  );
  if (id === 'alarm-clock') {
    for (const x of [-0.58, 0.58]) ball(group, tone, x, 0.65, 0.01, 0.29, 0.18, 0.23, x * 0.45);
    for (const x of [-0.44, 0.44]) rod(group, tone, [x, -0.69, 0], [x * 1.24, -1.03, 0.12], 0.095);
  } else box(group, tone, 0, 0.91, 0, 0.324, 0.21, 0.24, 0.05);
}

function graphics(group, tone, id) {
  box(group, '#e6e4ef', 0, 0, 0, 1.99, 1.69, 0.24, 0.16);
  box(group, foam, 0, 0, 0.146, 1.77, 1.43, 0.073, 0.105);
  line(
    group,
    '#aaa6b8',
    [
      [-0.64, 0.56, 0.199],
      [-0.64, -0.51, 0.199],
      [0.67, -0.51, 0.199],
    ],
    0.032,
  );
  if (id === 'bar-chart') {
    for (let i = 0; i < 4; i++)
      box(
        group,
        [blue, mint, apricot, tone][i],
        -0.42 + i * 0.31,
        -0.3 + i * 0.127,
        0.25,
        0.18,
        0.36 + i * 0.254,
        0.11,
        0.03,
      );
  } else {
    const slope = id === 'chart-increasing' ? 1 : -1;
    line(
      group,
      tone,
      [
        [-0.5, -slope * 0.32, 0.23],
        [-0.25, -slope * 0.16, 0.23],
        [0.078, -slope * 0.235, 0.23],
        [0.29, slope * 0.15, 0.23],
        [0.59, slope * 0.38, 0.23],
      ],
      0.058,
    );
  }
}

function notes(group, tone, id) {
  switch (id) {
    case 'file-folder':
    case 'open-file-folder':
      box(group, tone, 0, -0.03, 0, 1.99, 1.45, 0.29, 0.126);
      box(group, tone, -0.47, 0.71, -0.025, 0.95, 0.32, 0.265, 0.112);
      box(group, foam, 0.03, 0.21, 0.14, 1.52, 1, 0.052, 0.065, -0.09);
      box(group, gold, 0.04, -0.29, 0.2, 1.75, 0.87, 0.139, 0.11);
      if (id === 'open-file-folder')
        box(group, apricot, 0.2, -0.35, 0.42, 1.7, 0.68, 0.11, 0.102, -0.15);
      return;
    default:
      box(group, tone, 0, -0.01, 0, 1.47, 1.86, 0.227, 0.147, -0.11);
      box(group, pearl, 0, -0.04, 0.132, 1.2, 1.54, 0.069, 0.083, -0.11);
      for (let i = 0; i < 4; i++)
        box(
          group,
          '#b1a6bb',
          -0.08,
          -0.48 + i * 0.276,
          0.185,
          0.77 - i * 0.065,
          0.064,
          0.021,
          0.02,
          -0.11,
        );
      if (id === 'clipboard') box(group, ink, 0.076, 0.735, 0.193, 0.51, 0.257, 0.22, 0.067, -0.11);
      if (id === 'memo') rod(group, apricot, [0.64, -0.69, 0.31], [0.91, 0.83, 0.31], 0.105, 0.079);
      if (id === 'card-index')
        for (const [i, color] of [mint, apricot, blue].entries())
          box(group, color, 0.745, -0.41 + i * 0.39, 0.06, 0.21, 0.22, 0.16, 0.035);
  }
}

function workstation(group, tone, id) {
  if (id === 'keyboard') return keyboard(group, tone);
  if (id === 'video-game') return handConsole(group, tone);
  if (id === 'joystick') {
    box(group, tone, 0.025, -0.5, 0, 1.64, 0.38, 0.87, 0.154);
    rod(group, ink, [-0.22, -0.35, 0.15], [-0.32, 0.59, 0.2], 0.097);
    ball(group, apricot, -0.33, 0.69, 0.2, 0.29);
    disk(group, pearl, 0.53, -0.29, 0.35, 0.15, 0.08);
    return;
  }
  if (/mouse|trackball/.test(id)) {
    ball(group, tone, 0, 0, 0.045, 0.64, 0.876, 0.419, -0.15);
    if (id === 'trackball') ball(group, gold, 0, 0.21, 0.415, 0.34);
    else box(group, pearl, 0.034, 0.34, 0.457, 0.133, 0.29, 0.096, 0.067, -0.15);
    return;
  }
  screen(group, tone, 0, 0.08, 0, 2.06, 1.38);
  if (id === 'laptop') {
    const base = box(group, tone, 0, -0.638, 0.36, 2.2, 0.135, 1.02, 0.078);
    base.rotation.x = -0.16;
    for (let i = 0; i < 5; i++)
      box(group, '#39475e', -0.48 + i * 0.24, -0.552, 0.42, 0.166, 0.036, 0.14, 0.017);
  } else if (id === 'television') {
    for (const side of [-1, 1])
      rod(group, ink, [side * 0.1, 0.75, 0], [side * 0.39, 1.15, 0], 0.035);
  } else {
    box(group, tone, 0, -0.654, 0, 0.41, 0.27, 0.31, 0.068);
    box(group, tone, 0, -0.825, 0.08, 1.11, 0.123, 0.55, 0.058);
  }
}

function hardware(group, tone, id) {
  if (/optical|dvd/.test(id)) {
    disk(group, tone, 0, 0, 0, 0.9, 0.14);
    ring(group, pearl, 0, 0, 0.094, 0.648, 0.058);
    disk(group, ink, 0, 0, 0.1, 0.149, 0.05);
    glyph(group, id === 'dvd' ? 'DVD' : 'DISC', 0, -0.397, 0.089, 0.5, 0.187);
    return;
  }
  if (id === 'floppy-disk') {
    box(group, tone, 0, 0, 0, 1.58, 1.6, 0.24, 0.1);
    box(group, '#b3acc2', -0.12, 0.456, 0.137, 0.93, 0.51, 0.072, 0.05);
    box(group, ink, 0.158, 0.446, 0.18, 0.198, 0.341, 0.04, 0.044);
    box(group, pearl, 0, -0.35, 0.141, 1.28, 0.62, 0.07, 0.06);
    return;
  }
  if (/printer|fax/.test(id)) {
    box(group, tone, 0, -0.28, 0, 1.82, 0.83, 0.835, 0.155);
    box(group, foam, 0.02, 0.38, -0.13, 1.2, 0.85, 0.065, 0.057, -0.1);
    box(group, ink, 0, -0.17, 0.426, 1.37, 0.15, 0.078, 0.049);
    box(group, pearl, 0, -0.47, 0.738, 1.13, 0.56, 0.061, 0.048);
    lampDot(group, mint, 0.64, 0.01, 0.459, 0.075);
    return;
  }
  if (id === 'telephone-receiver') {
    tubing(
      group,
      tone,
      [
        [-0.91, -0.53, 0.05],
        [-0.36, 0.33, 0.07],
        [0.38, 0.38, 0.12],
        [0.95, -0.38, 0.13],
      ],
      0.22,
    );
    for (const x of [-0.91, 0.94]) ball(group, tone, x, -0.45, 0.13, 0.28, 0.39, 0.3, x * 0.48);
    return;
  }
  const pouch = /pager|radio/.test(id);
  box(group, tone, 0, 0, 0, pouch ? 1.9 : 1.02, pouch ? 0.91 : 1.89, 0.34, 0.145, -0.11);
  box(
    group,
    '#2f425d',
    0.016,
    0.126,
    0.176,
    pouch ? 1.3 : 0.78,
    pouch ? 0.48 : 1.37,
    0.068,
    0.062,
    -0.11,
  );
  box(group, mint, 0.021, 0.15, 0.216, pouch ? 0.69 : 0.41, 0.14, 0.03, 0.038);
  lampDot(group, pearl, -0.04, -0.65, 0.223, 0.075);
  if (id === 'mobile-phone-with-arrow')
    prism(
      group,
      gold,
      [
        [0, 0.36],
        [0.29, 0.04],
        [0.11, 0.04],
        [0.11, -0.32],
        [-0.11, -0.32],
        [-0.11, 0.04],
        [-0.29, 0.04],
      ],
      0.69,
      0.25,
      0.25,
      0.145,
      0.045,
    );
  if (id === 'radio') rod(group, ink, [0.64, 0.37, -0.04], [0.92, 1.18, -0.04], 0.035);
}

export function chip(group, tone, x = 0, y = 0, z = 0) {
  box(group, '#39404f', x, y, z, 1.54, 1.54, 0.23, 0.115);
  box(group, tone, x, y, z + 0.154, 1.17, 1.17, 0.26, 0.114);
  for (let i = 0; i < 5; i++)
    for (const side of [-1, 1]) {
      box(group, '#e2bf8b', x + side * 0.839, y + (i - 2) * 0.249, z, 0.475, 0.126, 0.133, 0.035);
      box(group, '#e2bf8b', x + (i - 2) * 0.249, y + side * 0.839, z, 0.116, 0.467, 0.126, 0.035);
    }
  lampDot(group, pearl, x - 0.39, y + 0.393, z + 0.296, 0.065);
}

export function science(group, tone, id) {
  if (id.includes('satellite')) {
    if (id === 'satellite-antenna') {
      const dish = ball(group, tone, 0, 0.29, 0, 0.83, 0.622, 0.23, -0.19);
      dish.rotation.y = -0.28;
      rod(group, ink, [-0.13, -0.04, 0.16], [-0.34, -0.727, 0], 0.119);
      box(group, tone, 0, -0.748, 0.09, 1.27, 0.314, 0.67, 0.126);
      rod(group, pearl, [0, 0.29, 0.224], [0.3, 0.63, 0.69], 0.069);
      return;
    }
    box(group, tone, 0, 0, 0, 0.65, 0.84, 0.56, 0.159, 0.39);
    for (const side of [-1, 1]) {
      box(group, '#5582c8', side * 0.86, side * 0.28, 0, 0.79, 0.48, 0.11, 0.037, 0.28);
      for (let x = 0; x < 3; x++)
        box(
          group,
          '#a0cbe7',
          side * 0.86 - 0.24 + x * 0.24,
          side * 0.28 - 0.08 + x * 0.08,
          0.065,
          0.194,
          0.31,
          0.028,
          0.012,
          0.28,
        );
    }
    rod(group, ink, [0.158, 0.334, 0.07], [0.329, 0.69, 0.14], 0.079);
    disk(group, pearl, 0.32, 0.676, 0.14, 0.207, 0.123);
    return;
  }
  if (/robot|alien-monster/.test(id)) {
    const head = id === 'robot' ? tone : '#95c78f';
    box(group, head, 0, -0.048, 0, 1.64, 1.31, 0.82, 0.276);
    box(group, ink, 0, -0.065, 0.432, 1.31, 0.81, 0.125, 0.194);
    for (const x of [-0.35, 0.35]) ball(group, '#7fe4ca', x, -0.007, 0.52, 0.16, 0.2, 0.07);
    rod(group, head, [0, 0.48, 0], [0.11, 0.9, 0.14], 0.067);
    ball(group, apricot, 0.11, 0.92, 0.14, 0.123);
    return;
  }
  if (id === 'dna') {
    for (const phase of [0, Math.PI]) {
      const helix = Array.from({ length: 28 }, (_, i) => {
        const t = i / 27;
        return [
          0.49 * Math.cos(t * Math.PI * 3 + phase),
          -1.0 + t * 2,
          0.43 * Math.sin(t * Math.PI * 3 + phase),
        ];
      });
      tubing(group, phase ? tone : rose, helix, 0.11);
    }
    for (let n = 0; n < 10; n++) {
      const t = n / 9,
        x = 0.49 * Math.cos(t * Math.PI * 3),
        z = 0.43 * Math.sin(t * Math.PI * 3),
        y = -1 + t * 2;
      rod(group, n % 2 ? apricot : mint, [x, y, z], [-x, y, -z], 0.049);
    }
    return;
  }
  if (id === 'magnet') {
    tubing(
      group,
      '#db696d',
      [
        [-0.69, 0.55, 0.08],
        [-0.68, -0.28, 0.04],
        [0, -0.72, 0.02],
        [0.68, -0.27, 0.06],
        [0.69, 0.56, 0.15],
      ],
      0.225,
    );
    for (const x of [-0.69, 0.69]) box(group, pearl, x, 0.503, 0.104, 0.45, 0.376, 0.452, 0.067);
    return;
  }
  if (id === 'petri-dish') {
    disk(group, '#abc4d5', 0, 0, 0, 0.9, 0.225);
    disk(group, '#bed7a1', 0, 0, 0.16, 0.751, 0.106);
    for (const [i, x] of [-0.36, 0.36, 0.12, -0.14, 0.03].entries())
      ball(
        group,
        [mint, rose, gold][i % 3],
        x,
        Math.sin(i * 2) * 0.48,
        0.23,
        0.117,
        0.096,
        0.054,
        0.35,
      );
    return;
  }
  if (id === 'test-tube') {
    const a = [-0.33, -0.83, 0.07],
      b = [0.44, 0.83, 0.11];
    rod(group, '#a4c5d8', a, b, 0.228);
    ball(group, '#a4c5d8', ...a, 0.228);
    rod(group, tone, [-0.29, -0.75, 0.113], [0.11, 0.101, 0.159], 0.175, 0.166);
    box(group, pearl, 0.439, 0.81, 0.123, 0.501, 0.157, 0.445, 0.066, -0.41);
    return;
  }
  const telescope = id === 'telescope';
  const a = telescope ? [-0.69, 0.04, 0.11] : [-0.36, 0.69, -0.03];
  const b = telescope ? [0.8, 0.54, 0.06] : [0.37, -0.02, 0.194];
  rod(group, tone, a, b, 0.28, 0.36);
  for (const x of [-0.66, 0.58]) rod(group, ink, [0.02, 0.12, -0.06], [x, -0.83, 0.12], 0.09);
  if (!telescope) box(group, tone, 0, -0.78, 0.15, 1.62, 0.22, 0.71, 0.105);
}

export function workshopTool(group, tone, id) {
  if (/gear|nut/.test(id)) {
    const n = id === 'gear' ? 24 : 12;
    const contour = Array.from({ length: n }, (_, i) => {
      const t = (i * Math.PI * 2) / n,
        r = i % 4 < 2 ? 0.89 : 0.73;
      return [Math.cos(t) * r, Math.sin(t) * r];
    });
    prism(group, tone, contour, 0, 0, 0, 0.35, 0.058, 0.14);
    disk(group, ink, 0, 0, 0.256, 0.401, 0.123, 12);
    ring(group, pearl, 0, 0, 0.282, 0.443, 0.075);
    if (id !== 'gear') rod(group, pearl, [-0.07, 0.1, 0.344], [0.31, 0.98, 0.462], 0.143);
    return;
  }
  if (id === 'toolbox') {
    box(group, tone, 0, -0.23, 0, 1.91, 1.15, 0.91, 0.169);
    line(
      group,
      ink,
      [
        [-0.36, 0.38, 0],
        [-0.36, 0.72, 0],
        [0.36, 0.72, 0],
        [0.36, 0.38, 0],
      ],
      0.095,
    );
    for (const x of [-0.54, 0.54]) box(group, pearl, x, -0.009, 0.473, 0.22, 0.25, 0.1, 0.054);
    return;
  }
  if (/chain|paperclip|link/.test(id)) {
    const items = id === 'chains' ? 3 : id === 'paperclip' ? 1 : 2;
    for (let i = 0; i < items; i++) {
      const x = (i - (items - 1) / 2) * 0.55;
      const object = ring(
        group,
        i % 2 ? pearl : tone,
        x,
        x * 0.27,
        (i % 2) * 0.18,
        0.57,
        0.092,
        -0.42,
      );
      object.scale.set(id === 'paperclip' ? 1 : 0.87, id === 'paperclip' ? 1.5 : 0.66, 1);
      object.rotation.y = i % 2 ? 0.45 : -0.21;
    }
    return;
  }
  if (/ruler/.test(id)) {
    const triangular = id.includes('triangular');
    const points = triangular
      ? [
          [-0.94, -0.61],
          [0.88, -0.61],
          [-0.94, 0.83],
        ]
      : [
          [-1, -0.24],
          [1, -0.24],
          [1, 0.24],
          [-1, 0.24],
        ];
    prism(group, gold, points, 0, 0, 0, 0.158, 0.039, 0.24);
    for (let i = 0; i < 9; i++)
      box(
        group,
        '#956946',
        -0.74 + i * 0.165 + (triangular ? 0.08 : 0),
        (triangular ? -0.49 : -0.008) + i * 0.038,
        0.146,
        0.029,
        0.157 + (i % 3 === 0 ? 0.06 : 0),
        0.026,
        0.009,
        0.24,
      );
    return;
  }
  if (id === 'scissors') {
    for (const side of [-1, 1]) {
      ring(group, tone, side * 0.444, -0.449, side * 0.04, 0.261, 0.09);
      rod(group, '#b8baca', [side * 0.36, -0.32, 0.01], [side * -0.45, 0.916, 0.08], 0.121, 0.022);
    }
    disk(group, ink, 0, 0.22, 0.15, 0.113, 0.082);
    return;
  }
  if (id === 'clamp') {
    tubing(
      group,
      tone,
      [
        [0.37, 0.64, 0],
        [-0.64, 0.64, 0],
        [-0.738, 0, 0.07],
        [-0.62, -0.62, 0],
        [0.35, -0.62, 0],
      ],
      0.144,
    );
    rod(group, pearl, [0.37, -0.88, 0], [0.37, 0.02, 0], 0.085);
    box(group, ink, 0.36, -0.91, 0, 0.64, 0.111, 0.142, 0.05);
    return;
  }
  rod(group, tone, [-0.55, -0.72, 0.103], [0.071, 0.26, 0.01], 0.17, 0.12);
  if (id.includes('hammer')) {
    box(group, '#a6aebf', 0.22, 0.547, 0.011, 1.21, 0.39, 0.48, 0.127, 0.47);
    if (id.includes('and-wrench')) {
      rod(group, apricot, [0.62, -0.68, 0.213], [0.45, 0.39, 0.205], 0.122);
      ring(group, foam, 0.431, 0.49, 0.221, 0.222, 0.084);
    }
  } else if (id === 'screwdriver')
    rod(group, '#cad0dc', [0.035, 0.184, 0.067], [0.56, 0.935, 0.086], 0.073, 0.032);
  else ring(group, '#b9c5ce', 0.305, 0.598, 0.037, 0.3, 0.124);
}

export function ship(group, tone = pearl) {
  rod(group, tone, [0, -0.52, 0], [0, 0.65, 0], 0.44, 0.341);
  rod(group, apricot, [0, 0.57, 0], [0, 1.12, 0], 0.355, 0.023);
  disk(group, ink, 0, 0.25, 0.366, 0.214, 0.146);
  disk(group, blue, 0, 0.25, 0.454, 0.145, 0.106);
  for (const side of [-1, 1])
    prism(
      group,
      tone,
      [
        [0, 0.33],
        [side * 0.4, -0.34],
        [0, -0.25],
      ],
      side * 0.296,
      -0.37,
      0,
      0.245,
      0.061,
    );
  rod(group, gold, [0, -0.52, 0], [0, -1.03, 0.07], 0.239, 0.024);
}

function utility(group, tone, id) {
  if (/ship|rocket/.test(id)) return ship(group);
  if (id === 'flying-saucer') {
    ball(group, '#aab9c6', 0, -0.201, 0, 1.03, 0.27, 0.556);
    ball(group, blue, 0, 0.08, -0.04, 0.488, 0.409, 0.384);
    for (const x of [-0.62, 0, 0.62]) lampDot(group, gold, x, -0.215, 0.5, 0.096);
    return;
  }
  if (id === 'light-bulb') {
    ball(group, '#ffd471', 0, 0.3, 0, 0.595, 0.68, 0.527);
    rod(group, '#b4bbca', [0, -0.702, 0], [0, -0.165, 0], 0.306, 0.335);
    for (let i = 0; i < 3; i++)
      rod(group, pearl, [0, -0.616 + i * 0.14, 0], [0, -0.557 + i * 0.14, 0], 0.334);
    return;
  }
  if (id === 'flashlight') {
    rod(group, tone, [-0.63, -0.56, 0], [0.26, 0.32, 0.13], 0.221, 0.29);
    rod(group, pearl, [0.2, 0.24, 0.11], [0.59, 0.61, 0.17], 0.292, 0.405);
    ball(group, gold, 0.57, 0.63, 0.202, 0.27, 0.24, 0.17);
    return;
  }
  if (/locked/.test(id)) {
    const clasp = ring(
      group,
      '#b1b9cc',
      id === 'unlocked' ? 0.215 : 0,
      0.296,
      0,
      0.473,
      0.115,
      id === 'unlocked' ? 0.49 : 0,
    );
    if (id === 'unlocked') clasp.scale.y = 1.2;
    box(group, tone, 0, -0.241, 0.068, 1.33, 0.995, 0.49, 0.146);
    disk(group, ink, 0, -0.175, 0.326, 0.131, 0.045);
    return;
  }
  if (id === 'key') {
    ring(group, gold, -0.51, 0.236, 0.02, 0.382, 0.127);
    line(
      group,
      gold,
      [
        [-0.235, 0.06, 0.028],
        [0.699, -0.57, 0.059],
        [0.693, -0.32, 0.059],
      ],
      0.101,
    );
    box(group, gold, 0.394, -0.25, 0.039, 0.2, 0.31, 0.197, 0.045, 0.61);
    return;
  }
  if (id === 'shield') {
    prism(
      group,
      tone,
      [
        [-0.66, 0.61],
        [0.66, 0.61],
        [0.55, -0.19],
        [0, -0.69],
        [-0.55, -0.19],
      ],
      0,
      0,
      0,
      0.263,
      0.089,
      -0.08,
    );
    star(group, pearl, 0.012, 0.017, 0.218, 0.321, 4);
    return;
  }
  if (/battery|plug/.test(id)) {
    box(group, tone, 0, -0.07, 0, 0.928, 1.44, 0.45, 0.143);
    box(group, pearl, 0, 0.715, 0, 0.45, 0.241, 0.28, 0.055);
    const low = id === 'low-battery';
    for (let i = 0; i < (low ? 1 : 3); i++)
      box(group, low ? apricot : mint, 0, -0.46 + i * 0.338, 0.246, 0.59, 0.17, 0.1, 0.05);
    if (id === 'electric-plug')
      for (const x of [-0.24, 0.24]) box(group, ink, x, 0.861, 0, 0.143, 0.43, 0.175, 0.056);
    return;
  }
  if (/fire|collision/.test(id)) {
    if (id === 'collision') {
      star(group, apricot, 0, -0.03, 0, 0.94, 8, 0.12);
      star(group, gold, 0, -0.033, 0.181, 0.427, 5, 0.3);
    } else {
      prism(
        group,
        '#e9705f',
        [
          [-0.2, -0.78],
          [0.51, -0.66],
          [0.69, -0.26],
          [0.43, 0.21],
          [0.24, 0.84],
          [-0.03, 0.47],
          [-0.06, 0.02],
          [-0.42, 0.22],
          [-0.61, -0.35],
        ],
        0,
        0,
        0,
        0.31,
        0.11,
      );
      prism(
        group,
        gold,
        [
          [-0.23, -0.61],
          [0.31, -0.61],
          [0.37, -0.19],
          [0.1, 0.33],
          [-0.13, -0.08],
          [-0.27, -0.26],
        ],
        0,
        0,
        0.22,
        0.18,
        0.078,
      );
    }
    return;
  }
  ball(group, ink, 0, -0.092, 0, 0.76, 0.73, 0.66);
  tubing(
    group,
    pearl,
    [
      [0.04, 0.59, 0],
      [0.13, 0.86, 0.16],
      [0.36, 0.84, 0.26],
    ],
    0.084,
  );
  star(group, apricot, 0.47, 0.867, 0.23, 0.214, 4);
}

export function deskObject(group, id) {
  const { accent: tone, pose } = palette(id);
  group.rotation.z = pose;
  if (
    /^(laptop|desktop-computer|television|keyboard|computer-mouse|trackball|joystick|video-game)$/.test(
      id,
    )
  )
    return workstation(group, tone, id);
  if (
    /^(floppy-disk|optical-disk|dvd|printer|fax-machine|pager|telephone-receiver|mobile-phone|mobile-phone-with-arrow|radio)$/.test(
      id,
    )
  )
    return hardware(group, tone, id);
  if (/camera|projector/.test(id)) return camera(group, tone, id);
  if (/stopwatch|clock|hourglass/.test(id)) return watch(group, tone, id);
  if (/chart/.test(id)) return graphics(group, tone, id);
  if (/index|folder|clipboard|memo/.test(id)) return notes(group, tone, id);
  if (/satellite|robot|alien-monster|microscope|telescope|test-tube|petri|magnet|dna/.test(id))
    return science(group, tone, id);
  if (
    /gear|toolbox|hammer|wrench|screwdriver|nut|clamp|chains|link|paperclip|scissors|ruler/.test(id)
  )
    return workshopTool(group, tone, id);
  if (id === 'abacus') {
    box(group, tone, 0, 0, 0, 1.76, 1.45, 0.23, 0.069);
    box(group, ink, 0, 0, 0.15, 1.44, 1.18, 0.074, 0.056);
    for (let y = 0; y < 4; y++) {
      rod(group, pearl, [-0.64, -0.41 + y * 0.27, 0.24], [0.64, -0.41 + y * 0.27, 0.24], 0.036);
      for (let i = 0; i < 4; i++)
        ball(
          group,
          [mint, gold, rose, blue][y],
          -0.48 + i * 0.191 + y * 0.052,
          -0.41 + y * 0.27,
          0.28,
          0.086,
          0.104,
          0.1,
        );
    }
    return;
  }
  if (id.includes('microphone')) {
    box(group, tone, 0, 0.22, 0, 0.65, 1.12, 0.57, 0.24);
    for (let y = 0; y < 4; y++)
      box(group, ink, 0, 0.014 + y * 0.15, 0.302, 0.434, 0.061, 0.08, 0.023);
    line(
      group,
      tone,
      [
        [-0.51, 0.22, 0.07],
        [-0.36, -0.46, 0.07],
        [0.36, -0.46, 0.07],
        [0.51, 0.22, 0.07],
      ],
      0.063,
    );
    rod(group, ink, [0, -0.46, 0.07], [0, -0.83, 0.07], 0.079);
    box(group, tone, 0, -0.84, 0.08, 0.81, 0.14, 0.52, 0.055);
    return;
  }
  if (id.includes('speaker')) {
    box(group, tone, 0, 0, 0, 1.21, 1.78, 0.74, 0.174);
    for (const [y, r] of [
      [-0.356, 0.41],
      [0.446, 0.213],
    ]) {
      disk(group, ink, 0, y, 0.392, r, 0.13);
      disk(group, '#88a9c0', 0, y, 0.478, r * 0.63, 0.105);
    }
    return;
  }
  if (
    /^(electric-plug|battery|low-battery|light-bulb|flashlight|locked|unlocked|key|shield|bomb|collision|fire|rocket|flying-saucer)$/.test(
      id,
    )
  )
    return utility(group, tone, id);
  throw new Error('Missing desk object ' + id);
}
