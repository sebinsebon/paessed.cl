import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

/** Tarjeta que aparece al llegar a ella y se inclina apenas hacia el mouse. */
export function Tilt({ className, children }: { className?: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 220, damping: 30 });
  const rotateY = useSpring(y, { stiffness: 220, damping: 30 });
  const move = (event: PointerEvent<HTMLElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    // Las tarjetas anchas giran menos para que el borde se mueva lo mismo.
    const max = Math.min(5, 2400 / box.width);
    x.set((.5 - (event.clientY - box.top) / box.height) * max);
    y.set(((event.clientX - box.left) / box.width - .5) * max);
  };
  return <motion.article className={className} style={{ rotateX, rotateY, transformPerspective: 1100 }}
    onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}
    initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }}
    transition={{ type: "spring", bounce: 0, duration: .7 }}>{children}</motion.article>;
}
