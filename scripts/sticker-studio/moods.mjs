import {
  apricot,
  ball,
  blue,
  box,
  disk,
  foam,
  glyph,
  gold,
  heart,
  ink,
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

function expression(id) {
  if (id.includes('tears-of-joy')) return { mouth: 'grin', eyes: 'closed' };
  if (/hot-face|cold-face/.test(id)) return { mouth: 'open', eyes: 'worried' };
  if (/screaming|anguished|fearful|astonished|hushed|open-mouth|yawning|shaking|flushed/.test(id))
    return { mouth: 'surprise', eyes: 'wide' };
  if (
    /crying|tears|tear|sad|pensive|downcast|disappointed|frowning|weary|worried|pleading/.test(id)
  )
    return { mouth: 'sad', eyes: 'worried' };
  if (/angry|pouting|horns|persevering|goblin|ogre|symbols/.test(id))
    return { mouth: 'sad', eyes: 'angry' };
  if (/sleep|relieved|sneezing|confounded|tired|squinting/.test(id))
    return { mouth: /sleep/.test(id) ? 'surprise' : 'smile', eyes: 'closed' };
  if (/kiss|exhaling|shushing/.test(id)) return { mouth: 'pucker', eyes: 'closed' };
  if (/neutral|expressionless|unamused|monocle|thinking|saluting|raised|rolling|confused/.test(id))
    return { mouth: 'flat', eyes: 'side' };
  if (/vomit|nausea|woozy|melting|drool/.test(id)) return { mouth: 'open', eyes: 'dizzy' };
  if (/grin|beam|clown|party|tongue|zany|money|grimacing/.test(id))
    return { mouth: 'grin', eyes: /smiling-eyes|tears-of-joy/.test(id) ? 'closed' : 'wide' };
  if (/smiling-eyes|halo/.test(id)) return { mouth: 'smile', eyes: 'closed' };
  return { mouth: 'smile', eyes: 'soft' };
}

function faceColor(id) {
  if (/alien|goblin|nauseated|vomiting/.test(id)) return '#a9dd7d';
  if (/cold|fearful|sweat|anguished/.test(id)) return '#a2d8ef';
  if (/angry|pouting|hot-face|ogre|horns/.test(id)) return '#ff9a79';
  if (/skull|ghost|clown|moon|moai|dotted|cloud|wind/.test(id)) return '#ede8e4';
  if (/thinking|unamused|nerd|sunglasses|neutral|shushing/.test(id)) return '#c5aceb';
  if (/holding-back|sleepy|worried|confused|pensive|downcast|cry/.test(id)) return '#eab3d0';
  return /winking|kissing|hearts|smirking|savoring/.test(id) ? '#ffd08c' : '#ffcb70';
}

function eyes(group, id, style) {
  for (const side of [-1, 1]) {
    const x = side * 0.39;
    const wink = /winking|peeking/.test(id) && side === -1;
    if (/knocked-out/.test(id)) {
      line(
        group,
        ink,
        [
          [x - 0.15, 0.38, 0.74],
          [x + 0.15, 0.1, 0.74],
        ],
        0.045,
      );
      line(
        group,
        ink,
        [
          [x - 0.15, 0.1, 0.74],
          [x + 0.15, 0.38, 0.74],
        ],
        0.045,
      );
      continue;
    }
    if (/heart-eyes/.test(id)) {
      heart(group, '#e94d75', x, 0.25, 0.78, 0.23, side * -0.12);
      continue;
    }
    if (style === 'closed' || wink) {
      tubing(
        group,
        ink,
        [
          [x - 0.19, 0.22, 0.73],
          [x, 0.32, 0.79],
          [x + 0.19, 0.22, 0.73],
        ],
        0.044,
      );
      continue;
    }
    if (/spiral/.test(id)) {
      const pts = Array.from({ length: 22 }, (_, i) => {
        const t = (i / 21) * Math.PI * 3.7;
        const r = 0.026 + i * 0.007;
        return [x + Math.cos(t) * r, 0.24 + Math.sin(t) * r, 0.77];
      });
      tubing(group, '#5b356d', pts, 0.036);
      continue;
    }
    const wide = style === 'wide';
    ball(group, foam, x, 0.25, 0.57, 0.245, wide ? 0.31 : 0.236, 0.235);
    const px = x + (style === 'side' ? 0.075 : style === 'dizzy' ? side * 0.075 : -0.022);
    const py = 0.25 + (/rolling/.test(id) ? 0.13 : /pleading/.test(id) ? 0.055 : 0.005);
    ball(group, ink, px, py, 0.782, wide ? 0.115 : 0.098, wide ? 0.167 : 0.128, 0.066);
    ball(group, '#ffffff', px - 0.035, py + 0.052, 0.839, 0.033, 0.038, 0.017);
    if (style === 'angry' || style === 'worried' || /raised/.test(id)) {
      const lift = style === 'angry' ? -0.095 : /raised/.test(id) && side === 1 ? -0.105 : 0.09;
      tubing(
        group,
        '#58364c',
        [
          [x - side * 0.16, 0.53, 0.66],
          [x, 0.51 + lift * 0.5, 0.74],
          [x + side * 0.18, 0.51 + lift, 0.62],
        ],
        0.047,
      );
    }
  }
}

function mouth(group, id, style) {
  if (/without-mouth/.test(id)) return;
  if (/mask/.test(id)) {
    box(group, '#75b8df', 0, -0.35, 0.72, 1.34, 0.54, 0.2, 0.14, -0.05);
    for (const y of [-0.25, -0.39]) rod(group, '#d4edf6', [-0.49, y, 0.83], [0.48, y, 0.83], 0.022);
    return;
  }
  if (/zipper/.test(id)) {
    box(group, '#8d8078', 0, -0.34, 0.72, 0.85, 0.115, 0.11, 0.04);
    for (let i = -3; i <= 3; i++) box(group, pearl, i * 0.1, -0.34, 0.8, 0.045, 0.093, 0.04, 0.014);
    ring(group, pearl, 0.45, -0.41, 0.81, 0.09, 0.029);
    return;
  }
  if (/symbols/.test(id)) {
    box(group, ink, 0, -0.38, 0.74, 0.94, 0.26, 0.13, 0.085);
    glyph(group, '#!?^', 0, -0.38, 0.82, 0.75, 0.24);
    return;
  }
  if (style === 'grin' || style === 'surprise' || style === 'open' || /tongue/.test(id)) {
    const grinning = style === 'grin';
    const w = grinning ? 0.57 : style === 'surprise' ? 0.23 : 0.38;
    ball(group, '#552e3a', 0, -0.37, 0.59, w, grinning ? 0.32 : 0.26, 0.206);
    if (grinning) box(group, pearl, 0, -0.24, 0.77, 0.82, 0.16, 0.12, 0.07);
    ball(
      group,
      rose,
      /tongue/.test(id) ? 0.14 : 0,
      -0.52,
      0.735,
      0.22,
      /tongue/.test(id) ? 0.23 : 0.09,
      0.1,
    );
    return;
  }
  if (style === 'pucker') {
    tubing(
      group,
      '#ae4b61',
      [
        [-0.15, -0.36, 0.74],
        [0.04, -0.29, 0.78],
        [0.02, -0.37, 0.78],
        [0.17, -0.41, 0.72],
      ],
      0.055,
    );
    return;
  }
  const sad = style === 'sad';
  const y = sad ? -0.37 : -0.29;
  const decay = sad ? 0.15 : style === 'flat' ? 0.015 : -0.15;
  const slant = /smirking|diagonal|woozy/.test(id) ? 0.12 : 0;
  tubing(
    group,
    '#663442',
    [
      [-0.37, y - slant, 0.68],
      [0, y + decay, 0.755],
      [0.37, y + slant, 0.68],
    ],
    0.055,
  );
}

function accents(group, id) {
  if (/horns|ogre|goblin|alien/.test(id)) {
    for (const x of [-0.7, 0.7])
      rod(
        group,
        /alien/.test(id) ? mint : '#d6617e',
        [x, 0.65, 0.07],
        [x * 1.28, 1.22, 0.16],
        0.24,
        0.022,
      );
  }
  if (/with-halo/.test(id)) {
    const halo = ring(group, gold, 0, 1.13, 0.18, 0.61, 0.078);
    halo.rotation.x = 1.05;
  }
  if (/sunglasses|nerd|monocle|disguised/.test(id)) {
    const sunglasses = id.includes('sunglasses');
    for (const x of id.includes('monocle') ? [0.39] : [-0.39, 0.39]) {
      if (sunglasses) box(group, '#273349', x, 0.26, 0.85, 0.66, 0.38, 0.14, 0.1, -0.08);
      else ring(group, '#613e48', x, 0.24, 0.82, 0.27, 0.045);
    }
    if (!id.includes('monocle')) rod(group, ink, [-0.13, 0.27, 0.87], [0.13, 0.27, 0.87], 0.043);
  }
  if (/cowboy|party|clown|disguised/.test(id)) {
    if (id.includes('cowboy')) {
      ball(group, '#9a5e51', 0, 0.85, 0.18, 1.12, 0.16, 0.53, 0.13);
      box(group, '#ab6e59', -0.03, 1.04, 0.08, 1.13, 0.49, 0.71, 0.17, 0.13);
    } else if (id.includes('party')) {
      rod(group, '#856bf0', [0.03, 0.78, 0.05], [-0.39, 1.47, 0.1], 0.43, 0.025);
      ball(group, gold, -0.39, 1.47, 0.1, 0.12);
      star(group, mint, 0.94, 0.93, 0.24, 0.26, 4);
    } else {
      ball(group, id.includes('clown') ? '#ee5066' : '#df9568', 0, -0.046, 0.83, 0.19, 0.17, 0.16);
      if (id.includes('clown')) {
        ball(group, '#df536d', -0.84, 0.5, 0.03, 0.36, 0.46, 0.42);
        ball(group, '#df536d', 0.84, 0.5, 0.03, 0.36, 0.46, 0.42);
      }
    }
  }
  if (/tears|crying|sweat|tear/.test(id)) {
    const x = /sweat/.test(id) ? -0.82 : 0.6;
    const y = /sweat/.test(id) ? 0.49 : -0.17;
    ball(group, '#67cbec', x, y, 0.71, 0.129, 0.25, 0.101, 0.25);
    if (/loudly|joy/.test(id)) ball(group, '#67cbec', -0.6, y, 0.71, 0.13, 0.29, 0.1, -0.28);
  }
  if (/hearts|blowing-a-kiss/.test(id)) {
    heart(group, '#ed557f', 0.91, -0.16, 0.72, 0.26, -0.25);
    if (/hearts/.test(id)) heart(group, '#f6819a', -0.87, 0.47, 0.68, 0.175, 0.25);
  }
  if (/bandage/.test(id)) box(group, foam, -0.11, 0.66, 0.59, 1.4, 0.27, 0.14, 0.1, 0.19);
  if (/thermometer/.test(id)) {
    rod(group, '#fff8eb', [0.05, -0.4, 0.82], [0.91, -0.64, 0.84], 0.077);
    ball(group, '#e65f6f', 0.88, -0.63, 0.88, 0.12);
  }
  if (/lying/.test(id)) rod(group, '#e8a262', [0, -0.04, 0.71], [0.55, -0.08, 1.13], 0.17, 0.098);
  if (/hand-over|shush|hugging|saluting|thinking/.test(id)) {
    const x = 0.63,
      y = /saluting/.test(id) ? 0.53 : -0.55;
    ball(group, '#fbc48d', x, y, 0.72, 0.29, 0.25, 0.16, -0.35);
    for (let i = 0; i < 3; i++)
      rod(
        group,
        '#fbc48d',
        [x - 0.14 + i * 0.1, y, 0.79],
        [x - 0.25 + i * 0.09, y + 0.27, 0.85],
        0.061,
      );
    if (id.includes('hugging')) ball(group, '#fbc48d', -0.66, -0.54, 0.7, 0.29, 0.23, 0.17, 0.39);
  }
  if (/cloud|wind|exhaling|steam|sneezing/.test(id)) {
    ball(group, '#e6f2f4', 0.84, -0.55, 0.33, 0.3, 0.17, 0.24);
    ball(group, '#e6f2f4', 1.12, -0.48, 0.27, 0.26, 0.22, 0.24);
  }
  if (/melting|drool|vomit/.test(id))
    ball(
      group,
      id.includes('vomit') ? '#97c958' : id.includes('drool') ? '#85ddeb' : '#efab5b',
      0.16,
      -0.9,
      0.12,
      0.64,
      0.17,
      0.54,
      0.05,
    );
  if (/sun-with|moon/.test(id)) {
    if (id.includes('sun')) {
      for (let i = 0; i < 10; i++) {
        const t = (i * Math.PI) / 5;
        star(group, gold, Math.sin(t) * 1.12, Math.cos(t) * 1.12, -0.12, 0.19, 4, t);
      }
    } else {
      for (const [x, y] of [
        [-0.55, 0.59],
        [0.46, -0.6],
        [0.46, 0.69],
      ])
        disk(group, '#b4a9c5', x, y, 0.44, 0.135, 0.08);
    }
  }
}

export function sculptMood(group, id) {
  const tone = faceColor(id);
  const { pose, proportion } = palette(id);
  if (/ghost/.test(id)) {
    ball(group, '#eff5fa', 0, 0.18, 0, 1, 1, 0.68);
    box(group, '#eff5fa', 0, -0.38, 0, 1.7, 1.13, 0.91, 0.22);
    for (const x of [-0.59, 0, 0.59]) ball(group, '#eff5fa', x, -0.87, 0, 0.31, 0.31, 0.43);
    ball(group, '#eff5fa', -0.9, -0.05, 0, 0.3, 0.19, 0.22, -0.5);
    ball(group, '#eff5fa', 0.91, -0.05, 0, 0.3, 0.19, 0.22, 0.5);
  } else if (/jack-o-lantern/.test(id)) {
    for (const x of [-0.62, -0.31, 0, 0.31, 0.62])
      ball(group, x === 0 ? '#ffa150' : '#f48450', x, 0, 0, 0.44, 0.92, 0.69);
    rod(group, '#93a169', [0, 0.79, 0], [0.19, 1.13, -0.06], 0.17, 0.12);
  } else if (id.includes('pile-of-poo')) {
    ball(group, '#b47c66', 0, -0.48, 0, 0.98, 0.46, 0.7);
    ball(group, '#c38f78', -0.1, 0.05, 0.03, 0.69, 0.53, 0.61);
    ball(group, '#c8947c', 0.08, 0.57, 0.04, 0.41, 0.51, 0.4, 0.35);
  } else if (id.includes('moai')) {
    box(group, '#b6ada0', 0, 0, 0, 1.52, 2.16, 1.15, 0.21);
    box(group, '#b6ada0', 0, 0.05, 0.59, 0.25, 0.66, 0.28, 0.06);
  } else {
    ball(group, tone, 0, 0, 0, 1.04 + proportion, 1.025 - proportion * 0.35, 0.71);
    if (!/skull|alien/.test(id)) {
      for (const side of [-1, 1])
        ball(group, '#ef95a6', side * 0.66, -0.18, 0.54, 0.194, 0.086, 0.075, -side * 0.12);
    }
    if (/skull/.test(id)) {
      box(group, '#f1efe4', 0, -0.63, 0.18, 1.31, 0.7, 0.88, 0.22);
      for (let i = -2; i <= 2; i++)
        box(group, '#f1efe4', i * 0.17, -0.94, 0.47, 0.133, 0.2, 0.27, 0.04);
      prism(
        group,
        ink,
        [
          [0, 0.08],
          [-0.11, -0.12],
          [0.11, -0.12],
        ],
        0,
        -0.2,
        0.72,
        0.08,
        0.02,
      );
    }
  }
  const style = expression(id);
  eyes(group, id, style.eyes);
  mouth(group, id, style.mouth);
  accents(group, id);
  if (/money/.test(id)) glyph(group, '$', 0.12, -0.47, 0.875, 0.26, 0.26, gold);
  if (/dotted/.test(id)) {
    for (let i = 0; i < 16; i++) {
      const t = (i * Math.PI) / 8;
      ball(group, blue, Math.cos(t) * 0.99, Math.sin(t) * 0.99, 0.16, 0.048);
    }
  }
  if (id.includes('upside-down')) group.rotation.z = Math.PI;
  else group.rotation.z = pose;
}
