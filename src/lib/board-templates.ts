import {
  drawingPoints,
  inkBounds,
  type BoardRect,
  type BoardTool,
  type Point,
} from './board-geometry';
import type { Stroke } from './types';

type Shape = Extract<
  BoardTool,
  'rectangle' | 'rounded' | 'ellipse' | 'diamond' | 'hexagon' | 'parallelogram' | 'trapezoid'
>;
type Link = (x1: number, y1: number, x2: number, y2: number) => void;
type DiagramDrawing = {
  shape: (kind: Shape, x: number, y: number, width: number, height: number) => void;
  node: (x: number, y: number, width: number, height: number, label: string, kind?: Shape) => void;
  line: Link;
  arrow: Link;
  text: (label: string, x: number, y: number, size?: number) => void;
};
type DiagramDefinition = {
  name: string;
  category: 'Workflows' | 'Planning' | 'Systems';
  description: string;
  draw: (drawing: DiagramDrawing) => void;
};

const templates = {
  flow: {
    name: 'Three-step flow',
    category: 'Workflows',
    description: 'Connect the steps in a simple process.',
    draw({ node, arrow }) {
      node(-320, -45, 160, 90, 'Start');
      node(-80, -45, 160, 90, 'Review');
      node(160, -45, 160, 90, 'Finish');
      arrow(-160, 0, -80, 0);
      arrow(80, 0, 160, 0);
    },
  },
  decision: {
    name: 'Decision tree',
    category: 'Workflows',
    description: 'Trace two outcomes from a decision.',
    draw({ node, arrow, text }) {
      node(-100, -150, 200, 120, 'Decision', 'diamond');
      node(-260, 80, 180, 80, 'Proceed');
      node(80, 80, 180, 80, 'Revisit');
      arrow(-44, -57, -170, 80);
      arrow(44, -57, 170, 80);
      text('Yes', -125, -8);
      text('No', 125, -8);
    },
  },
  swimlane: {
    name: 'Swimlane',
    category: 'Workflows',
    description: 'Show handoffs between teams.',
    draw({ node, shape, line, arrow, text }) {
      shape('rectangle', -365, -162, 730, 324);
      line(-365, -54, 365, -54);
      line(-365, 54, 365, 54);
      line(-213, -162, -213, 162);
      text('Intake', -289, -108);
      text('Review', -289, 0);
      text('Delivery', -289, 108);
      node(-170, -138, 140, 60, 'Submit');
      node(25, -138, 140, 60, 'Assign');
      node(25, -30, 140, 60, 'Approve');
      node(199, 78, 140, 60, 'Publish');
      arrow(-30, -108, 25, -108);
      arrow(95, -78, 95, -30);
      arrow(165, 20, 235, 78);
    },
  },
  cycle: {
    name: 'Work cycle',
    category: 'Workflows',
    description: 'Map a process that repeats.',
    draw({ node, arrow, text }) {
      node(-78, -174, 156, 66, 'Plan');
      node(140, -33, 156, 66, 'Do');
      node(-78, 108, 156, 66, 'Review');
      node(-296, -33, 156, 66, 'Improve');
      arrow(78, -141, 208, -33);
      arrow(208, 33, 78, 141);
      arrow(-78, 141, -208, 33);
      arrow(-208, -33, -78, -141);
      text('Repeat', 0, 0);
    },
  },
  journey: {
    name: 'User journey',
    category: 'Planning',
    description: 'Map what people do and need at each stage.',
    draw({ shape, line, text }) {
      shape('rectangle', -380, -118, 760, 236);
      line(-380, -58, 380, -58);
      line(-380, 24, 380, 24);
      for (const x of [-190, 0, 190]) line(x, -118, x, 118);
      const stages = [
        ['Discover', 'First touch', 'Get oriented'],
        ['Explore', 'Compare', 'Find an answer'],
        ['Decide', 'Take action', 'Build trust'],
        ['Return', 'Use again', 'See progress'],
      ];
      stages.forEach(([name, touchpoint, need], index) => {
        const x = -285 + index * 190;
        text(name, x, -88, 22);
        text(touchpoint, x, -17, 18);
        text(need, x, 68, 18);
      });
    },
  },
  timeline: {
    name: 'Project timeline',
    category: 'Planning',
    description: 'Lay out milestones in order.',
    draw({ node, shape, line, arrow }) {
      arrow(-370, 0, 370, 0);
      ['Kickoff', 'Prototype', 'Review', 'Launch'].forEach((label, index) => {
        const x = -270 + 180 * index;
        const above = index % 2 === 0;
        shape('ellipse', x - 7, -7, 14, 14);
        line(x, 0, x, above ? -68 : 68);
        node(x - 73, above ? -126 : 68, 146, 58, label);
      });
    },
  },
  kanban: {
    name: 'Kanban board',
    category: 'Planning',
    description: 'Track work from to-do through done.',
    draw({ node, shape, line, text }) {
      const columns = [
        { title: 'To do', cards: ['Draft brief', 'Plan review'] },
        { title: 'In progress', cards: ['Build'] },
        { title: 'Done', cards: ['Kickoff'] },
      ];
      columns.forEach(({ title, cards }, index) => {
        const x = -354 + index * 244;
        shape('rounded', x, -135, 220, 270);
        text(title, x + 110, -104, 22);
        line(x + 15, -78, x + 205, -78);
        cards.forEach((card, i) => node(x + 18, -58 + i * 72, 184, 56, card));
      });
    },
  },
  priority: {
    name: 'Priority matrix',
    category: 'Planning',
    description: 'Compare ideas by impact and effort.',
    draw({ shape, line, arrow, text }) {
      shape('rectangle', -255, -150, 550, 270);
      line(20, -150, 20, 120);
      line(-255, -15, 295, -15);
      arrow(-290, 120, -290, -150);
      arrow(-255, 153, 295, 153);
      text('Impact', -336, -15, 18);
      text('Effort', 20, 180, 18);
      text('Quick wins', -117, -82);
      text('Big bets', 157, -82);
      text('Fill-ins', -117, 52);
      text('Defer', 157, 52);
    },
  },
  'mind-map': {
    name: 'Mind map',
    category: 'Systems',
    description: 'Branch out from one central idea.',
    draw({ node, arrow }) {
      node(-90, -50, 180, 100, 'Main idea', 'ellipse');
      for (const [x, y, label] of [
        [-330, -160, 'People'],
        [150, -160, 'Ideas'],
        [-330, 80, 'Actions'],
        [150, 80, 'Questions'],
      ] as const) {
        const direction = x < 0 ? -1 : 1;
        node(x, y, 180, 80, label);
        arrow(78 * direction, y < 0 ? -25 : 25, 150 * direction, y + 40);
      }
    },
  },
  org: {
    name: 'Org chart',
    category: 'Systems',
    description: 'Show teams and who they report to.',
    draw({ node, line }) {
      node(-95, -143, 190, 75, 'Team lead');
      line(0, -68, 0, -22);
      line(-237, -22, 237, -22);
      ['Product', 'Design', 'Engineering'].forEach((label, index) => {
        const x = -237 + index * 237;
        line(x, -22, x, 24);
        node(x - 100, 24, 200, 75, label);
      });
    },
  },
  venn: {
    name: 'Venn diagram',
    category: 'Systems',
    description: 'Find what two groups have in common.',
    draw({ shape, text }) {
      shape('ellipse', -260, -154, 308, 308);
      shape('ellipse', -48, -154, 308, 308);
      text('Group A', -112, 0);
      text('Shared', 0, 0, 18);
      text('Group B', 112, 0);
    },
  },
  architecture: {
    name: 'System architecture',
    category: 'Systems',
    description: 'Connect a client, service, and data stores.',
    draw({ node, line, arrow }) {
      node(-364, -42, 126, 84, 'Client', 'parallelogram');
      node(-190, -42, 122, 84, 'API');
      node(-20, -42, 150, 84, 'Service', 'hexagon');
      node(216, -123, 160, 80, 'Database', 'ellipse');
      node(216, 43, 160, 80, 'Cache', 'ellipse');
      arrow(-252, 0, -190, 0);
      arrow(-68, 0, -20, 0);
      line(130, 0, 174, 0);
      line(174, -83, 174, 83);
      arrow(174, -83, 216, -83);
      arrow(174, 83, 216, 83);
    },
  },
  sequence: {
    name: 'Sequence diagram',
    category: 'Systems',
    description: 'Follow messages between participants over time.',
    draw({ node, line, arrow, text }) {
      const participants = ['User', 'App', 'API'];
      participants.forEach((label, index) => {
        const x = -250 + index * 250;
        node(x - 80, -165, 160, 60, label);
        line(x, -105, x, 170);
      });
      arrow(-250, -58, 0, -58);
      text('Open', -125, -78, 18);
      arrow(0, 7, 250, 7);
      text('Request', 125, -13, 18);
      arrow(250, 72, 0, 72);
      text('Response', 125, 52, 18);
      arrow(0, 137, -250, 137);
      text('Render', -125, 117, 18);
    },
  },
  fishbone: {
    name: 'Cause and effect',
    category: 'Workflows',
    description: 'Find root causes with a fishbone diagram.',
    draw({ node, line, arrow, text }) {
      arrow(-360, 0, 190, 0);
      node(190, -46, 160, 92, 'Effect');
      const causes = [
        ['People', 'Materials'],
        ['Process', 'Environment'],
        ['Tools', 'Measures'],
      ];
      causes.forEach(([above, below], index) => {
        const joint = -130 + index * 140;
        const branch = joint - 105;
        line(branch, -105, joint, 0);
        line(branch, 105, joint, 0);
        text(above, branch, -136);
        text(below, branch, 136);
      });
    },
  },
  funnel: {
    name: 'Conversion funnel',
    category: 'Workflows',
    description: 'Map the stages from awareness to conversion.',
    draw({ node }) {
      const stages = [
        ['Awareness', 600],
        ['Interest', 480],
        ['Evaluation', 384],
        ['Conversion', 308],
      ] as const;
      stages.forEach(([label, width], index) => {
        node(-width / 2, -144 + index * 74, width, 64, label, 'trapezoid');
      });
    },
  },
  raci: {
    name: 'RACI matrix',
    category: 'Planning',
    description: 'Clarify who owns the work and who needs a say.',
    draw({ shape, line, text }) {
      const rows = [
        ['Task', 'Project lead', 'Design', 'Engineering', 'Sponsor'],
        ['Define scope', 'R', 'C', 'I', 'A'],
        ['Build', '', '', '', ''],
      ];
      const x = -352,
        y = -120,
        taskWidth = 168,
        roleWidth = 134,
        rowHeight = 68;
      const width = taskWidth + roleWidth * (rows[0].length - 1);
      const height = rows.length * rowHeight;
      shape('rectangle', x, y, width, height);
      rows[0].slice(1).forEach((_, index) => {
        const boundary = x + taskWidth + index * roleWidth;
        line(boundary, y, boundary, y + height);
      });
      rows.forEach((row, index) => {
        const top = y + index * rowHeight;
        if (index) line(x, top, x + width, top);
        row.forEach((label, column) => {
          const center = column ? x + taskWidth + (column - 0.5) * roleWidth : x + taskWidth / 2;
          if (label) text(label, center, top + rowHeight / 2, 18);
        });
      });
      text('R Responsible    A Accountable    C Consulted    I Informed', 0, 122, 18);
    },
  },
  risk: {
    name: 'Risk matrix',
    category: 'Planning',
    description: 'Rate risks by how likely they are and how much they matter.',
    draw({ shape, text }) {
      const levels = ['Low', 'Medium', 'High'];
      const ratings = [
        ['Medium', 'High', 'Critical'],
        ['Low', 'Medium', 'High'],
        ['Low', 'Low', 'Medium'],
      ];
      const x = -222,
        y = -146,
        cellWidth = 184,
        cellHeight = 84;
      const width = levels.length * cellWidth;
      const height = levels.length * cellHeight;
      shape('rectangle', x, y, width, height);
      shape('rectangle', x + cellWidth, y, cellWidth, height);
      shape('rectangle', x, y + cellHeight, width, cellHeight);
      levels.forEach((level, index) => {
        text(level, x + (index + 0.5) * cellWidth, y + height + 25);
        text(level, x - 58, y + (levels.length - index - 0.5) * cellHeight);
      });
      ratings.forEach((row, i) => {
        row.forEach((label, j) =>
          text(label, x + (j + 0.5) * cellWidth, y + (i + 0.5) * cellHeight),
        );
      });
      text('Likelihood', x - 58, y - 19);
      text('Impact', x + width / 2, y + height + 55);
    },
  },
  entities: {
    name: 'Entity relationships',
    category: 'Systems',
    description: 'Sketch database tables and how their records relate.',
    draw({ shape, line, text }) {
      const tables = [
        ['Customers', 'PK customer_id', 'email'],
        ['Orders', 'PK order_id', 'FK customer_id'],
        ['Line items', 'PK line_item_id', 'FK order_id'],
      ];
      const width = 200,
        gap = 56,
        top = -96;
      tables.forEach(([title, ...fields], index) => {
        const x = -356 + index * (width + gap);
        const center = x + width / 2;
        shape('rectangle', x, top, width, 192);
        text(title, center, -66, 22);
        line(x, -40, x + width, -40);
        fields.forEach((field, row) => text(field, center, -7 + row * 49, 18));
        if (index === tables.length - 1) return;
        line(x + width, 0, x + width + gap, 0);
        text('1:N', x + width + gap / 2, -17, 16);
      });
    },
  },
} satisfies Record<string, DiagramDefinition>;

export type DiagramTemplate = keyof typeof templates;
export const diagramTemplates = (Object.keys(templates) as DiagramTemplate[]).map((id) => ({
  id,
  name: templates[id].name,
  category: templates[id].category,
  description: templates[id].description,
}));

type DiagramMark = { width: number; points: Point[]; text?: string; fontSize?: number };

export function diagramLayout(template: DiagramTemplate) {
  const marks: DiagramMark[] = [];
  function outline(kind: BoardTool, start: Point, end: Point) {
    marks.push({ width: 3, points: drawingPoints(kind, [start, end]) });
  }
  const shape: DiagramDrawing['shape'] = (kind, x, y, width, height) =>
    outline(kind, [x, y], [x + width, y + height]);
  const text: DiagramDrawing['text'] = (label, x, y, size = 20) => {
    const halfWidth = (label.length * size * 0.54) / 2;
    marks.push({
      width: 2,
      text: label,
      fontSize: size,
      points: [
        [x - halfWidth, y - size * 0.66],
        [x + halfWidth, y + size * 0.84],
      ],
    });
  };
  templates[template].draw({
    shape,
    text,
    node(x, y, width, height, label, kind = 'rounded') {
      shape(kind, x, y, width, height);
      text(label, x + width / 2, y + height / 2);
    },
    line: (x1, y1, x2, y2) => outline('line', [x1, y1], [x2, y2]),
    arrow: (x1, y1, x2, y2) => outline('arrow', [x1, y1], [x2, y2]),
  });
  return { marks, bounds: inkBounds(marks.map((mark) => ({ ...mark, world: true }))) };
}

function nextFreeX(area: BoardRect, strokes: Stroke[]) {
  // Treat an existing grouped diagram as a single occupied area.
  const groups = new Map<string, Stroke[]>();
  for (const stroke of strokes) {
    const key = stroke.groupId ?? stroke.id;
    const group = groups.get(key);
    if (group) group.push(stroke);
    else groups.set(key, [stroke]);
  }
  const occupied = Array.from(groups.values(), inkBounds)
    .filter((bounds) => bounds.y < area.y + area.height && bounds.y + bounds.height > area.y)
    .sort((a, b) => a.x - b.x);
  let x = area.x;
  for (const bounds of occupied) {
    if (bounds.x >= x + area.width) break;
    x = Math.max(x, bounds.x + bounds.width);
  }
  return x;
}

export function createDiagram(
  template: DiagramTemplate,
  center: Point,
  color: string,
  existing: Stroke[] = [],
) {
  const { marks, bounds } = diagramLayout(template);
  const area = {
    ...bounds,
    x: center[0] - bounds.width / 2,
    y: center[1] - bounds.height / 2,
  };
  const dx = nextFreeX(area, existing) - bounds.x;
  const dy = area.y - bounds.y;
  return {
    groupId: crypto.randomUUID(),
    marks: marks.map((mark) => ({
      ...mark,
      id: crypto.randomUUID(),
      color,
      points: mark.points.map(([x, y]): Point => [x + dx, y + dy]),
    })),
  };
}
