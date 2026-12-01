'use client';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  Pencil,
  Trash2,
  Minus,
  Square,
  Undo2,
  Maximize2,
  Minimize2,
  Presentation,
  Download,
  X,
  PanelsTopLeft,
  Hand,
  Plus,
  Scan,
  ScanLine,
  FileDown,
  Crop,
  Eraser,
  RotateCcw,
  Redo2,
  Type,
  MousePointer2,
} from 'lucide-react';
import {
  drawingPoints,
  snapPoint,
  constrainEndpoint,
  paperPoints,
  isDot,
  inkBounds,
  type BoardRect,
  type BoardTool,
  type Point,
} from '@/lib/board-geometry';
import { useBoardViewport } from '@/hooks/use-board-viewport';
import { Dialog } from '../dialog';
import { request } from '@/lib/client';
import type { Stroke } from '@/lib/types';
import type { PanelProps } from './types';
import { useToast } from '../providers';
import { BoardColorPicker } from '../board-color-picker';
import { BoardShapePicker } from '../board-shape-picker';
import { BoardOptions } from '../board-options';
import { hitStroke, pickStroke } from '@/lib/board-hit-test';
import { BoardInk as Ink } from '../board-ink';
import { labelPoints } from '@/lib/board-label';
import { createDiagram, diagramTemplates, type DiagramTemplate } from '@/lib/board-templates';

type Draft = {
  id: string;
  pointer: number;
  epoch: number;
  tool: BoardTool;
  width: number;
  color: string;
  points: Point[];
};
const pens = [
  { id: 'hand', name: 'Pan canvas', icon: Hand },
  { id: 'select', name: 'Select and move', icon: MousePointer2 },
  { id: 'pen', name: 'Pen', icon: Pencil },
  { id: 'eraser', name: 'Eraser', icon: Eraser },
  { id: 'line', name: 'Line', icon: Minus },
  { id: 'text', name: 'Text label', icon: Type },
] as const;
export function BoardPanel({
  data,
  send,
  host,
  expanded,
  onExpand,
  onClose,
}: PanelProps & { expanded: boolean; onExpand: (expand: boolean) => void; onClose: () => void }) {
  const { meeting, me } = data,
    state = meeting.state,
    presenter = state.boardPresenter,
    epoch = state.boardEpoch ?? 0;
  const viewport = useBoardViewport(state.strokes);
  const studio = useRef<HTMLElement>(null);
  useEffect(() => {
    const close = (event: globalThis.PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      for (const menu of studio.current?.querySelectorAll<HTMLDetailsElement>(
        'details.board-popover[open]',
      ) ?? [])
        if (!menu.contains(target)) menu.open = false;
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  const drag = useRef<{
    pointer: number;
    start: Point;
    kind: 'pan' | 'crop' | 'erase' | 'move';
    epoch: number;
  } | null>(null);
  const erased = useRef(new Set<string>());
  const [erasing, setErasing] = useState<string[]>([]);
  const moveSource = useRef<Stroke[]>([]);
  const [moving, setMoving] = useState<Stroke[]>([]);
  const [lastMove, setLastMove] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [redo, setRedo] = useState<Stroke[][]>([]);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [template, setTemplate] = useState<DiagramTemplate>('flow');
  const [templateError, setTemplateError] = useState('');
  const [snap, setSnap] = useState(false);
  const active = useRef<Draft | null>(null);
  const [tool, setTool] = useState<BoardTool | 'hand' | 'eraser' | 'text' | 'select'>('pen'),
    [width, setWidth] = useState(4),
    [color, setColor] = useState('#171717'),
    [draft, setDraft] = useState<Stroke | null>(null),
    [saving, setSaving] = useState(false),
    [busy, setBusy] = useState(false),
    [confirmClear, setConfirmClear] = useState(false);
  const toast = useToast();
  const [exportOpen, setExportOpen] = useState(false);
  const [scope, setScope] = useState<'all' | 'view' | 'area'>('all');
  const [selecting, setSelecting] = useState(false);
  const [selection, setSelection] = useState<BoardRect | null>(null);
  const [exportError, setExportError] = useState('');
  const [labelPoint, setLabelPoint] = useState<Point | null>(null);
  const [labelText, setLabelText] = useState('');
  const [labelError, setLabelError] = useState('');
  const [fontSize, setFontSize] = useState(24);
  function cancelSelection() {
    drag.current = null;
    erased.current.clear();
    setErasing([]);
    viewport.interacting.current = false;
    setSelecting(false);
    setExportOpen(true);
  }
  useEffect(() => {
    if (!selecting) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      cancelSelection();
    }
    window.addEventListener('keydown', escape, true);
    return () => window.removeEventListener('keydown', escape, true);
  }, [selecting]);
  useEffect(() => {
    active.current = null;
    setDraft(null);
    viewport.interacting.current = false;
    drag.current = null;
    erased.current.clear();
    setErasing([]);
    setRedo([]);
    setLabelPoint(null);
    setMoving([]);
    moveSource.current = [];
    setLastMove(null);
  }, [epoch]);
  const endpoint = '/api/meetings/' + meeting.id + '/actions';
  const transmitting = useRef(false);
  function preview(d: Draft) {
    if (transmitting.current) return;
    const pts = drawingPoints(d.tool, d.points);
    const sample =
      pts.length <= 50
        ? pts
        : Array.from({ length: 50 }, (_, i) => pts[Math.round((i * (pts.length - 1)) / 49)]);
    transmitting.current = true;
    void request(endpoint, {
      type: 'board-preview',
      world: true,
      epoch: d.epoch,
      id: d.id,
      width: d.width,
      color: d.color,
      points: sample,
    })
      .catch(() => {})
      .finally(() => {
        transmitting.current = false;
      });
  }
  useEffect(() => {
    const tick = window.setInterval(() => {
      if (active.current) preview(active.current);
    }, 850);
    return () => window.clearInterval(tick);
  }, [endpoint]);
  function position(e: PointerEvent<SVGSVGElement>): Point {
    const point = viewport.point(e.clientX, e.clientY);
    return snap && !selecting && !['hand', 'eraser', 'select'].includes(tool)
      ? snapPoint(point)
      : point;
  }
  function renderDraft(d: Draft): Stroke {
    return {
      id: d.id,
      author: me.id,
      name: me.name,
      color: d.color,
      width: d.width,
      world: true,
      points: drawingPoints(d.tool, [...d.points]),
    };
  }
  function crop(start: Point, end: Point): BoardRect {
    return {
      x: Math.min(start[0], end[0]),
      y: Math.min(start[1], end[1]),
      width: Math.abs(start[0] - end[0]),
      height: Math.abs(start[1] - end[1]),
    };
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const gesture = drag.current;
    if (gesture?.pointer === e.pointerId) {
      if (gesture.kind === 'move') {
        const point = position(e);
        setMoving(
          moveSource.current.map((mark) => ({
            ...mark,
            world: true,
            points: paperPoints(mark).map(([x, y]) => [
              x + point[0] - gesture.start[0],
              y + point[1] - gesture.start[1],
            ]),
          })),
        );
      } else if (gesture.kind === 'erase') {
        const point = position(e);
        for (const mark of state.strokes)
          if (erased.current.size < 50 && hitStroke(mark, point, 12 / viewport.zoom, gesture.start))
            erased.current.add(mark.id);
        gesture.start = point;
        setErasing([...erased.current]);
      } else if (gesture.kind === 'crop') setSelection(crop(gesture.start, position(e)));
      else {
        viewport.pan(gesture.start[0] - e.clientX, gesture.start[1] - e.clientY);
        gesture.start = [e.clientX, e.clientY];
      }
      return;
    }
    const d = active.current;
    if (!d || d.pointer !== e.pointerId) return;
    const next = constrainEndpoint(d.tool, d.points[0], position(e), e.shiftKey),
      last = d.points.at(-1)!;
    if (next[0] === last[0] && next[1] === last[1]) return;
    if (d.tool !== 'pen' && d.points.length > 1) d.points[1] = next;
    else {
      if (d.points.length >= 500) d.points = d.points.filter((_, i) => i % 2 === 0);
      d.points.push(next);
    }
    setDraft(renderDraft(d));
  }
  async function finish(e: PointerEvent<SVGSVGElement>) {
    const gesture = drag.current;
    if (gesture?.pointer === e.pointerId) {
      move(e);
      drag.current = null;
      viewport.interacting.current = false;
      if (gesture.kind === 'move') {
        const point = position(e),
          dx = point[0] - gesture.start[0],
          dy = point[1] - gesture.start[1],
          id = moveSource.current[0]?.id;
        setSaving(true);
        try {
          if (
            id &&
            (dx || dy) &&
            (await send({
              type: 'board-move',
              id,
              operation: crypto.randomUUID(),
              epoch: gesture.epoch,
              dx,
              dy,
            }))
          )
            setLastMove({ id, dx, dy });
        } finally {
          setSaving(false);
          setMoving([]);
          moveSource.current = [];
        }
      }
      if (gesture.kind === 'erase') {
        const ids = [...erased.current];
        erased.current.clear();
        setSaving(true);
        try {
          if (ids.length) await send({ type: 'board-erase', ids, epoch: gesture.epoch });
        } finally {
          setSaving(false);
          setErasing([]);
        }
      }
      if (gesture.kind === 'crop') {
        const area = crop(gesture.start, position(e));
        if (Math.min(area.width, area.height) * viewport.zoom >= 4) {
          setSelecting(false);
          setExportOpen(true);
        } else setSelection(null);
      }
      return;
    }
    const d = active.current;
    if (!d || d.pointer !== e.pointerId) return;
    move(e);
    active.current = null;
    viewport.interacting.current = false;
    const mark = renderDraft(d);
    setSaving(true);
    try {
      const saved = await send({
        type: 'stroke',
        id: d.id,
        color: d.color,
        world: true,
        width: d.width,
        epoch: d.epoch,
        points: mark.points as Point[],
      });
      if (saved) {
        setRedo([]);
        setLastMove(null);
      }
    } finally {
      setSaving(false);
      setDraft(null);
    }
  }
  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Whiteboard operation failed.');
    } finally {
      setBusy(false);
    }
  }
  const remote = Object.entries(state.boardPreviews ?? {}).filter(
    ([id, s]) => id !== me.id && s.expires > Date.now() + (data.clockOffset ?? 0),
  );
  const mine = state.strokes.findLast((s) => s.author === me.id);
  const ink = useMemo(
    () =>
      state.strokes
        .filter((s) => !erasing.includes(s.id) && !moving.some((mark) => mark.id === s.id))
        .concat(moving)
        .map((s) => <Ink key={s.id} stroke={s} />),
    [state.strokes, erasing, moving],
  );
  const locked = busy || saving || !!draft || !!moving.length;
  const { view, zoom } = viewport;
  const exportArea = !exportOpen
    ? null
    : scope === 'area'
      ? selection
      : scope === 'view'
        ? view
        : inkBounds(state.strokes);
  function chooseArea() {
    setScope('area');
    setSelection(null);
    setExportError('');
    setExportOpen(false);
    setSelecting(true);
    requestAnimationFrame(() => viewport.sheet.current?.focus());
  }
  const spacing = 24 * zoom * 2 ** -Math.floor(Math.log2(zoom));
  return (
    <section
      ref={studio}
      className="board-studio"
      aria-label="Whiteboard workspace"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          const menu = studio.current?.querySelector<HTMLDetailsElement>(
            'details.board-popover[open]',
          );
          if (menu) {
            event.preventDefault();
            event.stopPropagation();
            menu.open = false;
            menu.querySelector<HTMLElement>('summary')?.focus();
          }
          return;
        }
        if (
          locked ||
          selecting ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          (event.target as HTMLElement).closest(
            'input,textarea,select,summary,dialog[open] .dialog-card',
          )
        )
          return;
        const keys: Record<string, typeof tool> = {
          p: 'pen',
          h: 'hand',
          e: 'eraser',
          v: 'select',
          t: 'text',
          l: 'line',
        };
        const next = keys[event.key.toLowerCase()];
        if (next) {
          event.preventDefault();
          event.stopPropagation();
          setTool(next);
        }
      }}
    >
      <header className="board-head">
        <div className="board-title">
          <span className="board-emblem">
            <PanelsTopLeft size={19} />
          </span>
          <div>
            <h2>Whiteboard</h2>
            <p role="status">
              {saving
                ? 'Saving mark...'
                : remote.length
                  ? remote.map(([, s]) => s.name).join(', ') + ' drawing'
                  : presenter
                    ? 'Presented by ' + presenter.name
                    : state.strokes.length
                      ? state.strokes.length + (state.strokes.length === 1 ? ' mark' : ' marks')
                      : 'Infinite canvas'}
            </p>
          </div>
        </div>
        <div className="board-head-actions">
          {host && (
            <button
              type="button"
              className="board-clear-header"
              aria-label="Clear whiteboard"
              title="Clear whiteboard"
              disabled={locked || selecting || !state.strokes.length}
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 size={16} aria-hidden="true" />
              <span>Clear whiteboard</span>
            </button>
          )}
          {(!presenter || presenter.id === me.id || host) && (
            <button
              className="board-share"
              data-sharing={!!presenter}
              title={presenter ? 'Stop sharing' : 'Share to all'}
              aria-label={presenter ? 'Stop sharing' : 'Share to all'}
              disabled={locked}
              onClick={() => void act(() => send({ type: 'board-share', active: !presenter }))}
            >
              <Presentation size={16} />
              <span>{presenter ? 'Stop sharing' : 'Share to all'}</span>
            </button>
          )}
          <button
            title="Export PDF"
            aria-label="Export PDF"
            disabled={locked || !state.strokes.length}
            onClick={() => {
              setScope('all');
              setExportError('');
              setSelection(null);
              setSelecting(false);
              setExportOpen(true);
            }}
          >
            <FileDown size={16} />
            <span className="board-export-label">Export PDF</span>
          </button>
          <button
            title={expanded ? 'Exit fullscreen' : 'Fullscreen'}
            aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => onExpand(!expanded)}
          >
            {expanded ? (
              <>
                <Minimize2 size={17} />
                <span className="board-restore-label">Exit fullscreen</span>
              </>
            ) : (
              <Maximize2 size={17} />
            )}
          </button>
          {!presenter && (
            <button title="Close whiteboard" aria-label="Close whiteboard" onClick={onClose}>
              <X size={17} />
            </button>
          )}
        </div>
      </header>
      <div className="board-desk">
        {!selecting && !state.strokes.length && !draft && !remote.length && (
          <p className="board-empty-hint">
            <Pencil size={18} />
            {tool === 'hand'
              ? 'Drag to pan'
              : tool === 'eraser'
                ? 'Drag over marks to erase them'
                : tool === 'select'
                  ? 'Drag a mark or diagram to move it'
                  : tool === 'text'
                    ? 'Click anywhere to place a label'
                    : tool === 'line'
                      ? 'Drag to draw a line'
                      : tool !== 'pen'
                        ? 'Drag to draw a shape or connector'
                        : 'Draw anywhere to start'}
          </p>
        )}
        {selecting && (
          <div className="board-crop-prompt">
            <Crop size={16} />
            Drag an area to export<button onClick={cancelSelection}>Cancel</button>
          </div>
        )}
        <svg
          ref={viewport.sheet}
          className="board-sheet"
          data-pan={!selecting && tool === 'hand'}
          data-eraser={tool === 'eraser'}
          viewBox={[view.x, view.y, view.width, view.height].join(' ')}
          preserveAspectRatio="none"
          style={{
            backgroundSize: spacing + 'px ' + spacing + 'px',
            backgroundPosition:
              ((-view.x * zoom) % spacing) + 'px ' + ((-view.y * zoom) % spacing) + 'px',
          }}
          tabIndex={0}
          aria-describedby="board-navigation-hint"
          onKeyDown={(e) => {
            if (viewport.interacting.current) return;
            const offsets: Record<string, Point> = {
              ArrowLeft: [-80, 0],
              ArrowRight: [80, 0],
              ArrowUp: [0, -80],
              ArrowDown: [0, 80],
            };
            const offset = offsets[e.key];
            if (offset) {
              e.preventDefault();
              viewport.pan(...offset);
            }
            if (e.key === '+' || e.key === '=') {
              e.preventDefault();
              viewport.scale(1.25);
            }
            if (e.key === '-') {
              e.preventDefault();
              viewport.scale(0.8);
            }
          }}
          aria-label="Collaborative drawing canvas"
          role="img"
          onPointerDown={(e) => {
            if (
              active.current ||
              drag.current ||
              busy ||
              saving ||
              (e.button !== 0 && e.button !== 1)
            )
              return;
            e.preventDefault();
            e.currentTarget.focus({ preventScroll: true });
            e.currentTarget.setPointerCapture(e.pointerId);
            viewport.interacting.current = true;
            if (tool === 'select' && !selecting && e.button === 0) {
              const mark = pickStroke(state.strokes, position(e), 8 / zoom);
              if (!mark) {
                viewport.interacting.current = false;
                return;
              }
              moveSource.current = mark.groupId
                ? state.strokes.filter((s) => s.groupId === mark.groupId)
                : [mark];
              setMoving(moveSource.current);
              drag.current = { pointer: e.pointerId, start: position(e), kind: 'move', epoch };
              return;
            }
            if (tool === 'text' && !selecting && e.button === 0) {
              viewport.interacting.current = false;
              setLabelPoint(position(e));
              setLabelText('');
              setLabelError('');
              return;
            }
            if (selecting || tool === 'hand' || tool === 'eraser' || e.button === 1) {
              drag.current = {
                pointer: e.pointerId,
                kind: selecting ? 'crop' : e.button === 1 || tool === 'hand' ? 'pan' : 'erase',
                epoch,
                start:
                  selecting || (tool === 'eraser' && e.button !== 1)
                    ? position(e)
                    : [e.clientX, e.clientY],
              };
              if (selecting) setSelection(null);
              if (tool === 'eraser' && !selecting && e.button !== 1) {
                erased.current.clear();
                move(e);
              }
              return;
            }
            if (tool === 'text' || tool === 'select') return;
            const d = {
              id: crypto.randomUUID(),
              pointer: e.pointerId,
              epoch,
              tool,
              width,
              color,
              points: [position(e)],
            };
            active.current = d;
            setDraft(renderDraft(d));
            preview(d);
          }}
          onPointerMove={move}
          onPointerUp={(e) => void finish(e)}
          onLostPointerCapture={(e) => {
            if (drag.current?.pointer === e.pointerId) {
              drag.current = null;
              erased.current.clear();
              setErasing([]);
              setMoving([]);
              moveSource.current = [];
              viewport.interacting.current = false;
            }
            if (active.current?.pointer === e.pointerId) {
              viewport.interacting.current = false;
              active.current = null;
              setDraft(null);
            }
          }}
        >
          {ink}
          {remote.map(([id, s]) => {
            const end = paperPoints({ ...s, wide: true }).at(-1)!;
            return (
              <g key={id}>
                <Ink stroke={{ ...s, wide: true, color: s.color ?? '#171717', author: id }} />
                <svg x={end[0] + 8} y={end[1] + 8} width="205" height="40">
                  <rect width="205" height="38" rx="8" fill="#171717" />
                  <text x="10" y="26" fill="white" fontSize="23">
                    {s.name}
                  </text>
                </svg>
              </g>
            );
          })}
          {draft && <Ink stroke={draft} />}
          {!!moving.length && (
            <rect
              {...inkBounds(moving)}
              fill="none"
              stroke="#7e93b6"
              strokeWidth={1 / zoom}
              strokeDasharray="5 4"
              pointerEvents="none"
            />
          )}
          {selecting && selection && (
            <rect
              {...selection}
              fill="#17171712"
              stroke="#202020"
              strokeDasharray="6 4"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        <div className="board-zoom" role="group" aria-label="Canvas view">
          <button title="Zoom out" aria-label="Zoom out" onClick={() => viewport.scale(0.8)}>
            <Minus size={15} />
          </button>
          <output aria-label="Zoom level">{Math.round(zoom * 100)}%</output>
          <button title="Zoom in" aria-label="Zoom in" onClick={() => viewport.scale(1.25)}>
            <Plus size={15} />
          </button>
          <button
            title="Fit drawing"
            aria-label="Fit drawing"
            onClick={() => viewport.fit(state.strokes)}
          >
            <Scan size={16} />
          </button>
        </div>
      </div>
      <footer className="board-caption">
        <div
          className="board-tools"
          role="group"
          aria-label="Drawing tools"
          aria-disabled={selecting}
        >
          <div
            className="board-tool-cluster board-primary-tools"
            role="group"
            aria-label="Draw and navigate"
          >
            {pens.map(({ id, name, icon: Icon }) => (
              <button
                key={id}
                disabled={selecting || locked}
                aria-label={name}
                title={name}
                aria-pressed={tool === id}
                onClick={() => setTool(id)}
              >
                <Icon size={19} aria-hidden="true" />
                <span className="board-tool-label">
                  {id === 'hand'
                    ? 'Pan'
                    : id === 'select'
                      ? 'Select'
                      : id === 'text'
                        ? 'Text'
                        : name}
                </span>
              </button>
            ))}
          </div>
          <div
            className="board-tool-cluster board-detail-tools"
            role="group"
            aria-label="Style and insert"
          >
            <BoardShapePicker tool={tool} onChange={setTool} disabled={selecting || locked} />
            <BoardColorPicker color={color} onChange={setColor} disabled={selecting || locked} />
            <BoardOptions
              width={width}
              onWidthChange={setWidth}
              strokeDisabled={tool === 'hand' || tool === 'eraser' || tool === 'text'}
              disabled={locked || selecting}
              snap={snap}
              onSnapChange={() => setSnap(!snap)}
              onDiagram={() => {
                setTemplateError('');
                setTemplateOpen(true);
              }}
            />
          </div>
          <div className="board-history" role="group" aria-label="Edit history">
            {state.boardErasure?.actor === me.id && (
              <button
                aria-label="Undo last erasure"
                title="Undo last erasure"
                disabled={locked}
                onClick={() => void act(() => send({ type: 'board-restore', epoch }))}
              >
                <RotateCcw size={16} />
              </button>
            )}
            <button
              aria-label={lastMove ? 'Undo last move' : 'Undo my last mark'}
              title={lastMove ? 'Undo last move' : 'Undo my last mark'}
              disabled={(!mine && !lastMove) || locked}
              onClick={() =>
                void act(async () => {
                  if (lastMove) {
                    if (
                      await send({
                        type: 'board-move',
                        ...lastMove,
                        dx: -lastMove.dx,
                        dy: -lastMove.dy,
                        epoch,
                        operation: crypto.randomUUID(),
                      })
                    )
                      setLastMove(null);
                    return;
                  }
                  if (!mine) return;
                  if (await send({ type: 'board-undo', id: mine.id }))
                    setRedo((items) => [
                      ...items.slice(-19),
                      mine.groupId
                        ? state.strokes.filter(
                            (s) => s.groupId === mine.groupId && s.author === me.id,
                          )
                        : [mine],
                    ]);
                })
              }
            >
              <Undo2 size={16} />
            </button>
            <button
              aria-label="Redo my last mark"
              title="Redo my last mark"
              disabled={!redo.length || locked}
              onClick={() =>
                void act(async () => {
                  const marks = redo.at(-1)!,
                    mark = marks[0];
                  if (
                    await send(
                      marks.length > 1
                        ? {
                            type: 'board-insert',
                            groupId: mark.groupId!,
                            epoch,
                            marks: marks.map((s) => ({
                              id: s.id,
                              color: s.color,
                              width: s.width ?? 4,
                              points: s.points as Point[],
                              text: s.text,
                              fontSize: s.fontSize,
                            })),
                          }
                        : {
                            type: 'stroke',
                            id: mark.id,
                            color: mark.color,
                            world: mark.world,
                            wide: mark.wide,
                            width: mark.width,
                            text: mark.text,
                            fontSize: mark.fontSize,
                            points: mark.points as Point[],
                            epoch,
                          },
                    )
                  )
                    setRedo((items) => items.slice(0, -1));
                })
              }
            >
              <Redo2 size={16} />
            </button>
          </div>
        </div>
        <span className="sr-only" id="board-navigation-hint">
          Use H for pan, P for pen, E for eraser, V for select and move, T for text and L for line.
          Arrow keys pan. Plus and minus zoom. Hold Shift for circles, squares and straight
          connectors. Eraser removes whole marks, up to 50 per gesture.
        </span>
      </footer>
      <Dialog open={confirmClear} onClose={() => setConfirmClear(false)} title="Clear whiteboard?">
        <p>This removes all marks for everyone in the meeting.</p>
        <div className="board-dialog-actions">
          <button onClick={() => setConfirmClear(false)}>Cancel</button>
          <button
            className="board-primary"
            onClick={() => {
              setConfirmClear(false);
              void act(() => send({ type: 'clear-board' }));
            }}
          >
            Clear whiteboard
          </button>
        </div>
      </Dialog>
      <Dialog
        open={!!labelPoint}
        onClose={() => setLabelPoint(null)}
        title="Add a label"
        dismissible={!busy}
      >
        <form
          className="stack"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!labelPoint || busy) return;
            setBusy(true);
            setLabelError('');
            try {
              if (
                await send({
                  type: 'stroke',
                  id: crypto.randomUUID(),
                  world: true,
                  epoch,
                  color,
                  width: 2,
                  text: labelText.trim(),
                  fontSize,
                  points: labelPoints(labelText.trim(), labelPoint, fontSize),
                })
              ) {
                setLabelPoint(null);
                setRedo([]);
                setLastMove(null);
              } else setLabelError('Could not save this label. Your text is still here to retry.');
            } catch {
              setLabelError('Could not save this label. Your text is still here to retry.');
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Label text
            <textarea
              aria-label="Label text"
              data-autofocus
              required
              disabled={busy}
              maxLength={240}
              value={labelText}
              onChange={(event) => setLabelText(event.target.value)}
              rows={3}
              placeholder="Describe a step or decision"
            />
          </label>
          <small>Up to three lines, 80 characters per line.</small>
          <label>
            Text size
            <select
              aria-label="Text size"
              disabled={busy}
              value={fontSize}
              onChange={(event) => setFontSize(Number(event.target.value))}
            >
              {[16, 24, 32, 48].map((size) => (
                <option key={size} value={size}>
                  {size} px
                </option>
              ))}
            </select>
          </label>
          {labelError && <p role="alert">{labelError}</p>}
          <div className="board-dialog-actions">
            <button type="button" disabled={busy} onClick={() => setLabelPoint(null)}>
              Cancel
            </button>
            <button
              type="submit"
              className="board-primary"
              disabled={
                busy ||
                !labelText.trim() ||
                labelText.split('\n').length > 3 ||
                labelText.split('\n').some((line) => line.length > 80)
              }
            >
              Add label
            </button>
          </div>
        </form>
      </Dialog>
      <Dialog
        open={templateOpen}
        onClose={() => setTemplateOpen(false)}
        title="Insert a diagram"
        dismissible={!busy}
      >
        <fieldset className="board-template-options" disabled={busy}>
          <legend>Start with a layout</legend>
          {diagramTemplates.map((item) => (
            <label key={item.id}>
              <input
                type="radio"
                name="diagram-template"
                checked={template === item.id}
                onChange={() => setTemplate(item.id)}
              />
              <span>
                <strong>{item.name}</strong>
                <small>{item.description}</small>
              </span>
            </label>
          ))}
        </fieldset>
        {templateError && <p role="alert">{templateError}</p>}
        <div className="board-dialog-actions">
          <button disabled={busy} onClick={() => setTemplateOpen(false)}>
            Cancel
          </button>
          <button
            className="board-primary"
            disabled={busy}
            onClick={() =>
              void act(async () => {
                setTemplateError('');
                const diagram = createDiagram(
                  template,
                  [view.x + view.width / 2, view.y + view.height / 2],
                  color,
                );
                if (await send({ type: 'board-insert', epoch, ...diagram })) {
                  setTemplateOpen(false);
                  setRedo([]);
                  setLastMove(null);
                  viewport.fit([
                    ...state.strokes,
                    ...diagram.marks.map((mark) => ({ ...mark, world: true, author: me.id })),
                  ]);
                } else
                  setTemplateError('Could not insert this diagram. Try again or clear some marks.');
              })
            }
          >
            Insert diagram
          </button>
        </div>
      </Dialog>
      <Dialog open={exportOpen} onClose={() => setExportOpen(false)} title="Export whiteboard">
        <fieldset className="board-export-options">
          <legend>PDF area</legend>
          {(['all', 'view', 'area'] as const).map((id, i) => (
            <label key={id}>
              <input
                type="radio"
                name="pdf-area"
                checked={scope === id}
                onChange={() => {
                  setScope(id);
                  setExportError('');
                }}
              />
              {['All marks', 'Current view', 'Custom area'][i]}
            </label>
          ))}
        </fieldset>
        {scope === 'area' && (
          <button className="board-choose" onClick={chooseArea}>
            <ScanLine size={16} />
            {selection ? 'Redraw area' : 'Select area on canvas'}
          </button>
        )}
        {exportArea && (
          <svg
            className="board-print-preview"
            aria-label="PDF preview"
            role="img"
            viewBox={[exportArea.x, exportArea.y, exportArea.width, exportArea.height].join(' ')}
          >
            <svg
              x={exportArea.x}
              y={exportArea.y}
              width={exportArea.width}
              height={exportArea.height}
              viewBox={[exportArea.x, exportArea.y, exportArea.width, exportArea.height].join(' ')}
            >
              <rect {...exportArea} fill="white" />
              {ink}
            </svg>
          </svg>
        )}
        {exportError && <p role="alert">{exportError}</p>}
        <div className="board-dialog-actions">
          <button onClick={() => setExportOpen(false)}>Cancel</button>
          <button
            className="board-primary"
            disabled={!exportArea || busy}
            onClick={async () => {
              if (!exportArea) return;
              setBusy(true);
              try {
                const { downloadBoardPdf } = await import('@/lib/board-pdf');
                await downloadBoardPdf(state.strokes, meeting.id, meeting.title, exportArea);
                setExportOpen(false);
              } catch (e) {
                setExportError(e instanceof Error ? e.message : 'PDF export failed.');
              } finally {
                setBusy(false);
              }
            }}
          >
            <Download size={16} />
            Download PDF
          </button>
        </div>
      </Dialog>
    </section>
  );
}
