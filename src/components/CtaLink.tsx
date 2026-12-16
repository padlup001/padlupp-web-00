import type { FC, PointerEvent, ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { cn } from "../utils/cn";

type CtaLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const base =
  "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl font-semibold no-underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

const variants = {
  primary: cn(
    "btn-shine text-white hover:text-white",
    "bg-gradient-to-r from-blue-600 via-brand-purple to-blue-600 bg-[length:200%_100%] bg-[position:0%_0%] hover:bg-[position:100%_0%]",
    "shadow-[0_10px_30px_-10px_rgb(121_56_190/0.6)] hover:shadow-[0_18px_40px_-12px_rgb(121_56_190/0.7)]",
    "transition-[background-position,box-shadow] duration-500"
  ),
  secondary:
    "bg-white/80 text-ink hover:text-ink ring-1 ring-slate-200 hover:ring-slate-300 backdrop-blur shadow-sm hover:shadow-md transition-shadow duration-300",
};

const sizes = {
  sm: "min-h-11 px-3 py-2 text-sm sm:px-4",
  md: "px-6 py-3 text-base",
  lg: "px-7 py-3.5 text-base sm:px-8 sm:py-4 sm:text-lg",
};

/** How far the button follows the cursor, as a share of the pointer's offset from its centre. */
const PULL = 0.3;
const MAX_SHIFT = 10;

export const CtaLink: FC<CtaLinkProps> = ({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
}) => {
  // Magnetic pull towards a mouse pointer; touch and reduced motion get a plain button.
  const reduce = useReducedMotion();
  const spring = { stiffness: 260, damping: 18, mass: 0.6 };
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, spring);
  const y = useSpring(my, spring);
  const labelX = useTransform(x, (v) => v * 0.4);
  const labelY = useTransform(y, (v) => v * 0.4);

  const clamp = (v: number) => Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, v));
  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(clamp((e.clientX - (rect.left + rect.width / 2)) * PULL));
    my.set(clamp((e.clientY - (rect.top + rect.height / 2)) * PULL));
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.a
      href={href}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={reduce ? undefined : { x, y }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(base, variants[variant], sizes[size], className)}
    >
      <motion.span
        style={reduce ? undefined : { x: labelX, y: labelY }}
        className="relative z-10 inline-flex items-center gap-2"
      >
        {children}
      </motion.span>
    </motion.a>
  );
};
