"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import land from "./land.json";
import styles from "./about.module.css";

const size = 720;
const width = 1800;
const height = width / 2;

// Natural Earth 1:110m land polygons in a plate carrée projection, 5px per degree.
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
function atlas() {
  const map = document.createElement("canvas");
  map.width = width;
  map.height = height;
  const ctx = map.getContext("2d")!;
  ctx.fillStyle = "#2168d2";
  ctx.fillRect(0, 0, width, height);
  const coastline = new Path2D(land.join(""));
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#123e7b";
  ctx.stroke(coastline);
  ctx.fillStyle = "#93cf5f";
  ctx.fill(coastline, "evenodd");
  ctx.beginPath();
  for (let x = 0; x <= width; x += 150) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y < height; y += 150) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.strokeStyle = "#fffacc55";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  return new Uint32Array(ctx.getImageData(0, 0, width, height).data.buffer);
}

// Precompute each visible pixel’s coordinates on the sphere. Only the
// longitude changes during a turn, so no trigonometry runs per frame.
function renderer(ctx: CanvasRenderingContext2D) {
  const texture = atlas();
  const frame = ctx.createImageData(size, size);
  const pixels = new Uint32Array(frame.data.buffer);
  const coords = new Int32Array(pixels.length).fill(-1);
  const angle = 16 * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  for (let i = 0; i < coords.length; i++) {
    const x = ((i % size) + .5) * 2 / size - 1;
    const y = 1 - (Math.floor(i / size) + .5) * 2 / size;
    const square = 1 - x * x - y * y;
    if (square < 0) continue;
    const z = Math.sqrt(square);
    const lat = Math.asin(y * cos + z * sin);
    const lon = Math.atan2(x, z * cos - y * sin);
    const row = Math.floor(height * (.5 - lat / Math.PI));
    coords[i] = row * width + Math.floor(width * (.5 + lon / (2 * Math.PI)));
  }
  return (offset: number) => {
    for (let i = 0; i < coords.length; i++) {
      const source = coords[i];
      if (source < 0) continue;
      const wrap = source % width + offset >= width;
      pixels[i] = texture[source + offset - (wrap ? width : 0)];
    }
    ctx.putImageData(frame, 0, 0);
  };
}

export function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const phase = useRef(305);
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
    const context = element?.getContext("2d");
    if (!element || !context) return;
    let draw: ReturnType<typeof renderer> | undefined;
    let frame = 0;
    let last = 0;
    const spin = (now: number) => {
      if (now - last >= 40) {
        phase.current = (phase.current + Math.min(now - last, 80) * .038) % width;
        draw?.(Math.floor(phase.current));
        last = now;
      }
      frame = requestAnimationFrame(spin);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      draw ??= renderer(context);
      draw(Math.floor(phase.current));
      if (playing) frame = requestAnimationFrame(spin);
    }, { rootMargin: "120px" });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [playing]);

  return <div className={styles.globe}>
    <Image className={styles.cloudBack} src="/research/faq/cloud.png" alt="" width={380} height={196} />
    <button type="button" aria-label={playing ? "Pause globe rotation" : "Start globe rotation"}
      onClick={() => setPlaying(value => !value)}>
      <canvas ref={canvas} width={size} height={size} aria-hidden="true" />
    </button>
    <Image className={styles.cloudFront} src="/research/faq/cloud.png" alt="" width={380} height={196} />
    <svg className={styles.orbit} viewBox="0 0 500 440" fill="none" aria-hidden="true">
      <path d="M64 282C-8 341 11 386 143 349S456 193 478 118q6-25-44-24" stroke="#102e59" strokeWidth="2" strokeDasharray="7 7" strokeLinecap="round" />
      <g stroke="#122d53" strokeWidth="2.5" strokeLinejoin="round">
        <path d="m387 220 66-17-39 57-5-25Z" fill="#fff8db" />
        <path d="m409 235 44-32-32 36-7 21Z" fill="#ffbc47" />
        <path d="m421 239 22 13 10-49Z" fill="#fff8db" />
        <path d="m84 69 6 18 17 6-17 5-6 20-6-20-17-5 17-6Z" fill="#ffcc4c" />
        <path d="m375 334 4 11 12 4-12 5-4 13-4-13-12-5 12-4Z" fill="#fff8db" />
      </g>
    </svg>
  </div>;
}
