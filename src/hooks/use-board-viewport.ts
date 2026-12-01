'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import {
  boardWidth,
  boardHeight,
  inkBounds,
  type BoardRect,
  type Point,
} from '@/lib/board-geometry';
import type { Stroke } from '@/lib/types';

type Camera = { x: number; y: number; zoom: number };
type Size = { width: number; height: number };
function frame(area: BoardRect, size: Size, maxZoom = 1): Camera {
  return {
    x: area.x + area.width / 2,
    y: area.y + area.height / 2,
    zoom: Math.min(maxZoom, size.width / area.width, size.height / area.height),
  };
}
function zoomAround(camera: Camera, factor: number, dx = 0, dy = 0): Camera {
  const zoom = Math.max(Math.min(camera.zoom, 0.05), Math.min(8, camera.zoom * factor));
  return {
    x: camera.x + dx * (1 / camera.zoom - 1 / zoom),
    y: camera.y + dy * (1 / camera.zoom - 1 / zoom),
    zoom,
  };
}
export function useBoardViewport(initialStrokes: Stroke[]) {
  const sheet = useRef<SVGSVGElement>(null);
  const interacting = useRef(false);
  const initial = useRef(initialStrokes);
  const [size, setSize] = useState<Size>({ width: 1, height: 1 });
  const [camera, setCamera] = useState<Camera>({ x: boardWidth / 2, y: boardHeight / 2, zoom: 1 });
  useLayoutEffect(() => {
    const el = sheet.current!;
    let first = true;
    function resize() {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      setSize({ width, height });
      if (first && initial.current.length)
        setCamera(frame(inkBounds(initial.current), { width, height }));
      first = false;
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    function wheel(event: WheelEvent) {
      event.preventDefault();
      if (interacting.current) return;
      const rect = el.getBoundingClientRect();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1;
      if (event.ctrlKey || event.metaKey) {
        const factor = Math.exp(-Math.max(-300, Math.min(300, event.deltaY * unit)) / 220);
        setCamera((c) =>
          zoomAround(
            c,
            factor,
            event.clientX - rect.left - rect.width / 2,
            event.clientY - rect.top - rect.height / 2,
          ),
        );
      } else {
        const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
        const dy = event.shiftKey && !event.deltaX ? 0 : event.deltaY;
        setCamera((c) => ({ ...c, x: c.x + (dx * unit) / c.zoom, y: c.y + (dy * unit) / c.zoom }));
      }
    }
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      observer.disconnect();
      el.removeEventListener('wheel', wheel);
    };
  }, []);
  const width = size.width / camera.zoom,
    height = size.height / camera.zoom;
  const view = { x: camera.x - width / 2, y: camera.y - height / 2, width, height };
  function point(clientX: number, clientY: number): Point {
    const rect = sheet.current!.getBoundingClientRect();
    return [
      view.x + ((clientX - rect.left) * width) / rect.width,
      view.y + ((clientY - rect.top) * height) / rect.height,
    ].map((n) => Math.round(n * 100) / 100) as Point;
  }
  return {
    sheet,
    view,
    point,
    interacting,
    zoom: camera.zoom,
    scale: (factor: number) => setCamera((c) => zoomAround(c, factor)),
    pan: (dx: number, dy: number) =>
      setCamera((c) => ({ ...c, x: c.x + dx / c.zoom, y: c.y + dy / c.zoom })),
    reveal(area: BoardRect) {
      setCamera((current) => {
        const zoom = Math.min(current.zoom, size.width / area.width, size.height / area.height);
        const halfWidth = size.width / (2 * zoom);
        const halfHeight = size.height / (2 * zoom);
        return {
          zoom,
          x: Math.min(area.x + halfWidth, Math.max(current.x, area.x + area.width - halfWidth)),
          y: Math.min(area.y + halfHeight, Math.max(current.y, area.y + area.height - halfHeight)),
        };
      });
    },
    fit: (strokes: Stroke[]) => setCamera(frame(inkBounds(strokes), size, 4)),
  };
}
