import type { CSSProperties, FC, PointerEvent } from "react";
import { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Award } from "lucide-react";
import { cn } from "../utils/cn";

/* A badge card with a foil sheen that follows the mouse and tilts towards it.
   On touch screens the foil drifts slowly on its own; with reduced motion it stays still. */

export const HoloBadge: FC<{ className?: string }> = ({ className }) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 180, damping: 18 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-14, 14]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [12, -12]), spring);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    px.set(x - 0.5);
    py.set(y - 0.5);
    setPointer({ x, y });
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
    setPointer(null);
  };

  const foil: CSSProperties = pointer
    ? { backgroundPosition: `${pointer.x * 100}% ${pointer.y * 100}%` }
    : {};
  const glare: CSSProperties = {
    background: pointer
      ? `radial-gradient(circle at ${pointer.x * 100}% ${pointer.y * 100}%, rgb(255 255 255 / 0.55), transparent 55%)`
      : "radial-gradient(circle at 30% 20%, rgb(255 255 255 / 0.3), transparent 55%)",
  };

  return (
    <div className={cn("[perspective:900px]", className)}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        role="img"
        aria-label="Badge earned: Showed Up, for completing 5 of 5 check-ins"
        className="relative w-52 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 text-white shadow-[0_24px_50px_-18px_rgb(49_46_129/0.7)] ring-1 ring-white/15"
      >
        {/* Rainbow foil */}
        <div
          aria-hidden="true"
          style={foil}
          className={cn(
            "pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_15%,rgb(255_0_153/0.55)_32%,rgb(0_204_255/0.55)_47%,rgb(255_230_0/0.5)_62%,rgb(140_82_255/0.55)_75%,transparent_90%)] bg-[length:260%_260%] opacity-70 mix-blend-color-dodge",
            !pointer && "bg-[position:30%_40%] motion-safe:animate-holo"
          )}
        />
        {/* Fine diagonal lines, like printed foil */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(135deg,rgb(255_255_255/0.07)_0_1px,transparent_1px_6px)]" />
        <div aria-hidden="true" style={glare} className="pointer-events-none absolute inset-0 mix-blend-overlay" />

        <div className="relative flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-300 via-fuchsia-400 to-sky-400 text-slate-900 shadow-inner">
            <Award className="size-6" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-[10px] font-semibold tracking-wide text-white/70 uppercase">Badge earned</span>
            <span className="block text-lg font-extrabold">Showed Up</span>
          </span>
        </div>
        <div className="relative mt-3 flex items-center justify-between border-t border-white/15 pt-2.5 text-[11px] text-white/80">
          <span>5 of 5 check-ins</span>
          <span className="font-semibold text-white">Pod closed ✓</span>
        </div>
      </motion.div>
    </div>
  );
};
