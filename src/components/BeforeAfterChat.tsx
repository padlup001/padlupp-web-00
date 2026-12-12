import type { FC, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { CalendarClock, ChevronsLeftRight, Moon, Rocket, ThumbsUp, Users } from "lucide-react";
import { cn } from "../utils/cn";

/* Drag-to-compare hero visual: an ordinary group chat where the idea dies (left)
   against the same idea in a Padlupp group chat, where it becomes a task (right). */

const Msg: FC<{ name: string; tone: string; children: ReactNode; muted?: boolean }> = ({
  name,
  tone,
  children,
  muted,
}) => (
  <div className="flex items-end gap-2">
    <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white", tone)}>
      {name.slice(0, 2).toUpperCase()}
    </span>
    <div
      className={cn(
        "max-w-[80%] rounded-2xl rounded-bl-md px-3 py-2 text-[13px] leading-snug",
        muted ? "bg-slate-200/70 text-slate-500" : "bg-white text-slate-700 shadow-sm ring-1 ring-slate-200"
      )}
    >
      <span className="mb-0.5 block text-[11px] font-semibold opacity-70">{name}</span>
      {children}
    </div>
  </div>
);

const Header: FC<{ title: string; meta: string; tone: string }> = ({ title, meta, tone }) => (
  <div className="flex items-center gap-3 border-b border-black/5 px-4 py-3">
    <span className={cn("grid size-9 place-items-center rounded-xl text-white", tone)}>
      <Users className="size-4" />
    </span>
    <span className="leading-tight">
      <span className="block text-sm font-bold">{title}</span>
      <span className="block text-[11px] opacity-60">{meta}</span>
    </span>
  </div>
);

const BeforeChat: FC = () => (
  <div className="flex h-full flex-col bg-[#ece8e1] text-slate-700">
    <Header title="Running crew 🏃" meta="8 members · 247 unread" tone="bg-slate-400" />
    <div className="flex flex-1 flex-col gap-3 p-4">
      <Msg name="Kemi" tone="bg-slate-400" muted>We should totally do a 1K run together sometime</Msg>
      <Msg name="Dayo" tone="bg-slate-400" muted>yesss I'm in 🔥</Msg>
      <Msg name="Ife" tone="bg-slate-400" muted>fr this time 😂</Msg>
      <p className="my-1 self-center rounded-full bg-black/5 px-3 py-1 text-[11px] text-slate-500">3 weeks later</p>
      <Msg name="Kemi" tone="bg-slate-400" muted>so… when are we starting?</Msg>
      <p className="self-end text-[11px] text-slate-400">Seen by 7 · no replies</p>
      <p className="mt-auto inline-flex items-center gap-1.5 self-start rounded-full bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white">
        <Moon className="size-3.5" /> Idea forgotten
      </p>
    </div>
  </div>
);

const AfterChat: FC = () => (
  <div className="flex h-full flex-col bg-gradient-to-b from-blue-50 to-white text-ink">
    <Header title="Running crew 🏃" meta="Padlupp group chat · 1,240 members" tone="bg-gradient-to-br from-brand-blue to-brand-purple" />
    <div className="flex flex-1 flex-col gap-3 p-4">
      <Msg name="Kemi" tone="bg-sky-500">Who wants to run 1K this weekend?</Msg>
      <div className="ml-9 flex gap-1.5 text-[11px]">
        <span className="rounded-full bg-white px-2 py-0.5 ring-1 ring-slate-200">🙋 9</span>
        <span className="rounded-full bg-white px-2 py-0.5 ring-1 ring-slate-200">🔥 14</span>
      </div>
      <div className="ml-9 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple p-3 text-white shadow-lg">
        <p className="text-[10px] font-semibold tracking-wide uppercase opacity-80">New task · Paddie Pod created</p>
        <p className="mt-0.5 text-sm font-bold">Run 1K this weekend</p>
        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
          <span className="flex items-center gap-1 rounded-md bg-white/15 px-1.5 py-1">
            <Users className="size-3" /> 5 of 8 joined
          </span>
          <span className="flex items-center gap-1 rounded-md bg-white/15 px-1.5 py-1">
            <CalendarClock className="size-3" /> Check-in on Sunday
          </span>
        </div>
      </div>
      <div className="ml-9 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-[12px] shadow-sm ring-1 ring-slate-200">
        <ThumbsUp className="size-3.5 text-emerald-600" />
        <span>
          <b>Dayo</b> checked in · confirmed by 4
        </span>
      </div>
      <p className="mt-auto inline-flex items-center gap-1.5 self-end rounded-full bg-gradient-to-r from-brand-blue to-brand-purple px-3 py-1.5 text-xs font-semibold text-white">
        <Rocket className="size-3.5" /> Goal in progress
      </p>
    </div>
  </div>
);

export const BeforeAfterChat: FC = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const touched = useRef(false);
  const [pos, setPos] = useState(50);

  // A one-off nudge so people notice the handle can be dragged.
  useEffect(() => {
    if (reduce) return;
    const controls = animate(50, [50, 28, 72, 50], {
      duration: 2.6,
      delay: 1.4,
      ease: "easeInOut",
      onUpdate: (v) => {
        if (!touched.current) setPos(v);
      },
    });
    return () => controls.stop();
  }, [reduce]);

  const moveTo = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    setPos(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    touched.current = true;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(e.clientX);
  };
  const stop = () => {
    dragging.current = false;
  };

  return (
    <figure className="relative">
      <div aria-hidden="true" className="mb-3 flex justify-between px-1 text-[11px] font-bold tracking-wide uppercase">
        <span className="rounded-full bg-slate-700 px-2.5 py-1 text-white">Any group chat</span>
        <span className="rounded-full bg-gradient-to-r from-brand-blue to-brand-purple px-2.5 py-1 text-white">On Padlupp</span>
      </div>
      <div
        ref={ref}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stop}
        onPointerCancel={stop}
        className="relative h-[26rem] cursor-ew-resize touch-pan-y overflow-hidden rounded-[1.75rem] shadow-[0_40px_70px_-25px_rgb(15_23_42/0.35)] ring-1 ring-slate-900/10 select-none sm:h-[29rem]"
      >
        <div aria-hidden="true" className="absolute inset-0">
          <BeforeChat />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
        >
          <AfterChat />
        </div>

        {/* Divider and grip */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(15_23_42/0.08)]" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-purple shadow-lg ring-1 ring-slate-900/10">
            <ChevronsLeftRight className="size-5" />
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(pos)}
          onChange={(e) => {
            touched.current = true;
            setPos(Number(e.target.value));
          }}
          aria-label="Compare an ordinary group chat with a Padlupp group chat"
          aria-valuetext={`${Math.round(pos)}% ordinary group chat shown`}
          className="peer sr-only"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-brand-blue peer-focus-visible:ring-4" />
      </div>
      <figcaption className="mt-3 text-center text-sm text-muted">
        Drag to see what happens to an idea on Padlupp
      </figcaption>
    </figure>
  );
};
