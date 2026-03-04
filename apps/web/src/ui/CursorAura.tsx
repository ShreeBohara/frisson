"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { type ReactElement, useEffect } from "react";

type CursorAuraProps = {
  accent: string;
  reducedMotion: boolean;
};

const blendWithAlpha = (hex: string, alpha: number): string => {
  const normalized = hex.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((ch) => `${ch}${ch}`)
          .join("")
      : normalized;

  return `#${full}${Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, "0")}`;
};

export const CursorAura = ({ accent, reducedMotion }: CursorAuraProps): ReactElement | null => {
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const x = useSpring(mouseX, { stiffness: 100, damping: 22, mass: 0.42 });
  const y = useSpring(mouseY, { stiffness: 100, damping: 22, mass: 0.42 });

  useEffect(() => {
    const onPointerMove = (event: PointerEvent): void => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [mouseX, mouseY]);

  if (reducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden
      className="cursor-aura"
      style={{
        x,
        y,
        background: `radial-gradient(circle, ${blendWithAlpha(accent, 0.11)} 0%, ${blendWithAlpha(
          accent,
          0.03,
        )} 34%, transparent 72%)`,
      }}
    />
  );
};
