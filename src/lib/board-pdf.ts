import { PDFDocument, rgb, LineCapStyle } from 'pdf-lib';
import { paperPoints, isDot, inkBounds, clipSegment, type BoardRect } from './board-geometry';
import type { Stroke } from './types';
import { labelPoints } from './board-label';

export async function downloadBoardPdf(
  strokes: Stroke[],
  meetingId: string,
  title: string,
  area: BoardRect = inkBounds(strokes),
) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title + ' — Whiteboard');
  const scale = 800 / Math.max(area.width, area.height),
    height = area.height * scale,
    page = pdf.addPage([area.width * scale, height]);
  let hasInk = false;
  if (strokes.some((stroke) => stroke.text)) await document.fonts.load('24px Manrope');
  for (const stroke of strokes) {
    if (stroke.text) {
      const origin = paperPoints(stroke)[0],
        size = stroke.fontSize ?? 24,
        bounds = labelPoints(stroke.text, origin, size),
        w = bounds[1][0] - origin[0],
        h = bounds[1][1] - origin[1];
      if (
        origin[0] + w < area.x ||
        origin[0] > area.x + area.width ||
        origin[1] + h < area.y ||
        origin[1] > area.y + area.height
      )
        continue;
      const factor = Math.min(2, 4096 / Math.max(w, h)),
        canvas = document.createElement('canvas');
      canvas.width = Math.ceil(w * factor);
      canvas.height = Math.ceil(h * factor);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Text export is unavailable in this browser.');
      context.scale(factor, factor);
      context.font = `${size}px Manrope, sans-serif`;
      context.fillStyle = stroke.color;
      stroke.text
        .split('\n')
        .forEach((line, index) => context.fillText(line, 0, size * (1 + index * 1.35)));
      const image = await pdf.embedPng(canvas.toDataURL('image/png'));
      page.drawImage(image, {
        x: (origin[0] - area.x) * scale,
        y: height - (origin[1] - area.y + h) * scale,
        width: w * scale,
        height: h * scale,
      });
      hasInk = true;
      continue;
    }
    const points = paperPoints(stroke),
      radius = (stroke.width ?? 4.5) / 2,
      width = radius * 2 * scale;
    const crop = {
      x: area.x - radius,
      y: area.y - radius,
      width: area.width + 2 * radius,
      height: area.height + 2 * radius,
    };
    const hex = parseInt(stroke.color.slice(1), 16);
    const ink = rgb((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
    if (isDot(points)) {
      if (!clipSegment(points[0], points[0], crop)) continue;
      hasInk = true;
      page.drawCircle({
        x: (points[0][0] - area.x) * scale,
        y: height - (points[0][1] - area.y) * scale,
        size: width / 2,
        color: ink,
      });
      continue;
    }
    const path: string[] = [];
    let previous = '';
    for (let i = 1; i < points.length; i++) {
      const segment = clipSegment(points[i - 1], points[i], crop);
      if (!segment) continue;
      const [from, to] = segment.map(([x, y]) => (x - area.x) * scale + ' ' + (y - area.y) * scale);
      if (previous !== from) path.push('M ' + from);
      path.push('L ' + to);
      previous = to;
    }
    if (!path.length) continue;
    hasInk = true;
    page.drawSvgPath(path.join(' '), {
      x: 0,
      y: height,
      borderWidth: width,
      borderColor: ink,
      borderLineCap: LineCapStyle.Round,
    });
  }
  if (!hasInk) throw new Error('There are no marks in this area. Choose another area to export.');
  const bytes = await pdf.save(),
    url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'whiteboard-' + meetingId + '.pdf';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
