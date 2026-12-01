import { drawingPoints, type BoardTool, type Point } from './board-geometry';
export type DiagramTemplate = 'flow' | 'decision' | 'mind-map';
export const diagramTemplates = [
  { id: 'flow', name: 'Three-step flow', description: 'Start, review and finish.' },
  { id: 'decision', name: 'Decision tree', description: 'A decision with two outcomes.' },
  { id: 'mind-map', name: 'Mind map', description: 'An idea with four branches.' },
] as const;
export function createDiagram(template: DiagramTemplate, center: Point, color: string) {
  const marks: {
    id: string;
    color: string;
    width: number;
    points: Point[];
    text?: string;
    fontSize?: number;
  }[] = [];
  const shape = (tool: BoardTool, x: number, y: number, w: number, h: number) =>
    marks.push({
      id: crypto.randomUUID(),
      color,
      width: 3,
      points: drawingPoints(tool, [
        [center[0] + x, center[1] + y],
        [center[0] + x + w, center[1] + y + h],
      ]),
    });
  const text = (label: string, x: number, y: number) =>
    marks.push({
      id: crypto.randomUUID(),
      color,
      width: 2,
      fontSize: 20,
      text: label,
      points: [
        [center[0] + x, center[1] + y],
        [center[0] + x + label.length * 20, center[1] + y + 30],
      ],
    });
  const node = (tool: BoardTool, x: number, y: number, w: number, h: number, label: string) => {
    shape(tool, x, y, w, h);
    text(label, x + w / 2 - label.length * 5.5, y + h / 2 - 13);
  };
  const arrow = (x: number, y: number, dx: number, dy: number) => shape('arrow', x, y, dx, dy);
  if (template === 'flow') {
    node('rounded', -320, -45, 160, 90, 'Start');
    node('rounded', -80, -45, 160, 90, 'Review');
    node('rounded', 160, -45, 160, 90, 'Finish');
    arrow(-160, 0, 80, 0);
    arrow(80, 0, 80, 0);
  }
  if (template === 'decision') {
    node('diamond', -100, -150, 200, 120, 'Decision');
    node('rounded', -260, 80, 180, 80, 'Proceed');
    node('rounded', 80, 80, 180, 80, 'Revisit');
    arrow(-45, -30, -125, 110);
    arrow(45, -30, 125, 110);
    text('Yes', -145, 5);
    text('No', 110, 5);
  }
  if (template === 'mind-map') {
    node('ellipse', -90, -50, 180, 100, 'Main idea');
    for (const [x, y, label] of [
      [-330, -160, 'People'],
      [150, -160, 'Ideas'],
      [-330, 80, 'Actions'],
      [150, 80, 'Questions'],
    ] as const) {
      node('rounded', x, y, 180, 80, label);
      arrow(x < 0 ? -90 : 90, y < 0 ? -20 : 20, x < 0 ? -60 : 60, y < 0 ? -100 : 100);
    }
  }
  return { groupId: crypto.randomUUID(), marks };
}
