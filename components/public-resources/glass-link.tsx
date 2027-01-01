"use client";
import Link from "next/link";
import { Glass } from "glisse";
import type { ReactNode } from "react";
import styles from "./resources.module.css";

// Keep real crawlable links, with the same Glisse material as the study app.
export function GlassLink({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) {
  return <Link href={href} className={`${styles.glassLink} ${primary ? styles.primary : styles.secondary}`}>
    <Glass interactive tint={primary ? "rgb(255 130 45 / .55)" : undefined} className={styles.glassSurface} aria-hidden="true" />
    <span>{children}</span>
  </Link>;
}
