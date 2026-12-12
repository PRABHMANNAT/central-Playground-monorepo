"use client";

import type { ReactNode } from "react";
import { resetTilt, tilt } from "@/components/pointerTilt";
import styles from "./about.module.css";

export function TiltCard({ children }: { children: ReactNode }) {
  return (
    <article className={styles.pathCard} onPointerMove={tilt} onPointerLeave={resetTilt} onPointerCancel={resetTilt}>
      {children}
    </article>
  );
}
