"use client";

import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import land from "./land.json";
import styles from "./about.module.css";

const rad = Math.PI / 180;
const radius = 191;
const tilt = 13 * rad;

// Natural Earth 1:110m land polygons, sampled every 1.6 degrees.
// Each row holds a latitude and its ordered coastline crossings.
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
function surface(lat: number, lon: number) {
  const ring = Math.cos(lat * rad);
  return [ring * Math.sin(lon * rad), Math.sin(lat * rad), ring * Math.cos(lon * rad)];
}

const dots = land.flatMap(([lat, ...edges]) => {
  const row = [];
  const step = 1.6 / Math.cos(lat * rad);
  for (let i = 0; i < edges.length; i += 2) {
    for (let x = Math.ceil(edges[i] / step) * step; x < edges[i + 1]; x += step) row.push(surface(lat, x));
  }
  return row;
});

// Illustrative connections, independent of account or participant data.
const places = [[51, 0], [6, 3], [28, 77], [1, 104], [-34, 151], [35, 140], [38, -122], [41, -74], [-23, -46]];

function paint(ctx: CanvasRenderingContext2D, longitude: number) {
  const cos = Math.cos(longitude), sin = Math.sin(longitude);
  const vertical = Math.cos(tilt), depth = Math.sin(tilt);
  function project([x, y, z]: number[]) {
    const front = z * cos + x * sin;
    return [240 + radius * (x * cos - z * sin), 240 - radius * (y * vertical - front * depth), front * vertical + y * depth];
  }

  ctx.clearRect(0, 0, 480, 480);
  const sea = ctx.createRadialGradient(166, 115, 20, 240, 240, radius);
  sea.addColorStop(0, "#337e81");
  sea.addColorStop(.8, "#124650");
  sea.addColorStop(.96, "#0b3847");
  sea.addColorStop(1, "#518d8e");
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.arc(240, 240, radius, 0, 2 * Math.PI);
  ctx.fill();

  ctx.beginPath();
  for (const point of dots) {
    const [x, y, z] = project(point);
    if (z <= 0) continue;
    const size = .75 + z * 1.24;
    ctx.moveTo(x + size, y);
    ctx.arc(x, y, size, 0, 2 * Math.PI);
  }
  ctx.fillStyle = "#b5e7cb";
  ctx.fill();

  const pins = places.map(([lat, lon]) => project(surface(lat, lon)));
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "#ffdc85bc";
  pins.forEach(([x, y, z], i) => {
    if (z < .07) return;
    const [u, v, w] = pins[(i + 1) % pins.length];
    if (w > .07) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + u) / 2 + (v - y) * .28, (y + v) / 2 - Math.abs(u - x) * .4, u, v);
      ctx.stroke();
    }
    for (const size of [10, 4]) {
      ctx.fillStyle = size === 4 ? "#ffdc85" : "#ffbd4b66";
      ctx.beginPath();
      ctx.arc(x, y, size, 0, 2 * Math.PI);
      ctx.fill();
    }
  });
}

export function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const angle = useRef(65 * rad);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    paint(ctx, angle.current);
    if (!playing) return;
    let frame = 0;
    let last = 0;
    const spin = (now: number) => {
      if (now - last >= 40) {
        angle.current += Math.min(now - last, 70) * .00014;
        paint(ctx, angle.current);
        last = now;
      }
      frame = requestAnimationFrame(spin);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(spin);
    });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [playing]);

  function turn(step: number) {
    setPlaying(false);
    angle.current += step * rad;
    const ctx = canvas.current?.getContext("2d");
    if (ctx) paint(ctx, angle.current);
  }

  return <div className={styles.globe}>
    <canvas ref={canvas} width="960" height="960" role="img" aria-label="Illustration of connections around the globe" />
    <div role="group" aria-label="Globe controls">
      <button type="button" aria-label="Rotate west" onClick={() => turn(-30)}><RotateCcw size={17} /></button>
      <button type="button" aria-label={playing ? "Pause rotation" : "Start rotation"} onClick={() => setPlaying(v => !v)}>
        {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
      </button>
      <button type="button" aria-label="Rotate east" onClick={() => turn(30)}><RotateCw size={17} /></button>
    </div>
  </div>;
}
