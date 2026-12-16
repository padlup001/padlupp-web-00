import type { FC, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  BarChart3,
  CalendarClock,
  Camera,
  Check,
  CornerDownRight,
  Lock,
  MessageCircle,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  type LucideIcon,
} from "lucide-react";
import { CONTAINER, EASE, Eyebrow, SectionHeading, VIEWPORT, fadeUp, stagger } from "../components/motion";
import { cn } from "../utils/cn";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { HoloBadge } from "../components/HoloBadge";

/* ------------------------------------------------------------------ */
/* Small building blocks for the chat mock-ups                         */
/* ------------------------------------------------------------------ */

const Avatar: FC<{ name: string; tone: string }> = ({ name, tone }) => (
  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white", tone)}>
    {name.slice(0, 2).toUpperCase()}
  </span>
);

const Bubble: FC<{ name: string; tone: string; children: ReactNode; className?: string }> = ({
  name,
  tone,
  children,
  className,
}) => (
  <motion.div variants={fadeUp} className={cn("flex items-end gap-2", className)}>
    <Avatar name={name} tone={tone} />
    <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-slate-100 px-3 py-2 text-[13px] leading-snug text-slate-700">
      <span className="mb-0.5 block text-[11px] font-semibold text-slate-500">{name}</span>
      {children}
    </div>
  </motion.div>
);

/** Phone-ish frame that holds a mock conversation. */
const ChatFrame: FC<{ title: string; meta: string; icon: LucideIcon; children: ReactNode }> = ({
  title,
  meta,
  icon: Icon,
  children,
}) => (
  <div className="relative mx-auto w-full max-w-md">
    <div aria-hidden="true" className="absolute inset-[6%] -z-10 rounded-full bg-gradient-to-tr from-brand-blue/25 to-brand-purple/25 blur-3xl motion-safe:animate-blob-a" />
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_30px_60px_-20px_rgb(15_23_42/0.3)] ring-1 ring-slate-200"
    >
      <div className="flex items-center gap-3 border-b border-slate-100 bg-white/90 px-4 py-3">
        <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple text-white">
          <Icon className="size-4" />
        </span>
        <span className="leading-tight">
          <span className="block text-sm font-bold text-ink">{title}</span>
          <span className="block text-[11px] text-muted">{meta}</span>
        </span>
      </div>
      <motion.div
        variants={stagger(0.18, 0.2)}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        className="space-y-3 bg-gradient-to-b from-white to-slate-50 p-4"
      >
        {children}
      </motion.div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* The three mock-ups                                                  */
/* ------------------------------------------------------------------ */

const GroupChatMock: FC = () => (
  <ChatFrame title="AI Upskilling" meta="Group chat · 1,240 members" icon={MessageCircle}>
    <Bubble name="Ada" tone="bg-sky-500">
      Who wants to build a small AI project with me over the next two weeks?
    </Bubble>
    <motion.div variants={fadeUp} className="ml-9 flex flex-wrap gap-1.5 text-[11px]">
      <span className="rounded-full bg-white px-2 py-0.5 ring-1 ring-slate-200">🔥 12</span>
      <span className="rounded-full bg-white px-2 py-0.5 ring-1 ring-slate-200">🙋 9</span>
    </motion.div>
    <Bubble name="Tunde" tone="bg-violet-500">
      <span className="mb-1 flex items-center gap-1 text-[11px] text-slate-500">
        <CornerDownRight className="size-3" /> replying to Ada
      </span>
      I'm in! Let's make it a task.
    </Bubble>
    <motion.div variants={fadeUp} className="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
        <BarChart3 className="size-3.5" /> Poll · What should we build?
      </p>
      {[
        ["A study-buddy chatbot", 64],
        ["An image classifier", 36],
      ].map(([label, pct]) => (
        <div key={label} className="mt-2">
          <div className="flex justify-between text-[12px] text-slate-700">
            <span>{label}</span>
            <span className="font-semibold">{pct}%</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-purple" style={{ width: `${pct}%` }} />
          </div>
        </div>
      ))}
    </motion.div>
  </ChatFrame>
);

/** Exploded view of a Paddie Pod: its layers lift apart to show what a pod is made of. */
const POD_LAYERS: { label: string; body: ReactNode }[] = [
  {
    label: "Pod chat",
    body: (
      <div className="space-y-2 p-3">
        {["Welcome, everyone! The plan is pinned", "Dataset picked", "Who's free for a call Friday?"].map((text, i) => (
          <div key={text} className="flex items-end gap-1.5">
            <span className={cn("size-5 shrink-0 rounded-full", ["bg-sky-500", "bg-violet-500", "bg-emerald-500"][i])} />
            <span className="rounded-xl rounded-bl-sm bg-slate-100 px-2 py-1 text-[11px] text-slate-700">{text}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    label: "Members",
    body: (
      <div className="flex h-full flex-col justify-center gap-3 p-4">
        <div className="flex -space-x-2">
          {["bg-sky-500", "bg-violet-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"].map((tone) => (
            <span key={tone} className={cn("size-8 rounded-full ring-2 ring-white", tone)} />
          ))}
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-8 rounded-full bg-slate-100 ring-2 ring-white ring-offset-0 outline-1 -outline-offset-4 outline-slate-300 outline-dashed" />
          ))}
        </div>
        <p className="text-[12px] font-semibold text-ink">5 of 8 joined · 3 spots left</p>
      </div>
    ),
  },
  {
    label: "Check-ins",
    body: (
      <div className="flex h-full flex-col justify-center gap-3 p-4">
        <div className="grid grid-cols-5 gap-1.5">
          {["done", "done", "done", "due", "next"].map((state, i) => (
            <span
              key={i}
              className={cn(
                "grid h-9 place-items-center rounded-lg text-[11px] font-bold",
                state === "done" && "bg-emerald-100 text-emerald-700",
                state === "due" && "bg-amber-100 text-amber-700 ring-2 ring-amber-300",
                state === "next" && "bg-slate-100 text-slate-400"
              )}
            >
              {state === "done" ? <Check className="size-4" /> : `#${i + 1}`}
            </span>
          ))}
        </div>
        <p className="text-[12px] font-semibold text-ink">Check-in #4 due today</p>
      </div>
    ),
  },
  {
    label: "The task",
    body: (
      <div className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-blue-600 to-brand-purple p-4 text-white">
        <div>
          <p className="text-[10px] font-semibold tracking-wide uppercase opacity-80">From AI Upskilling</p>
          <p className="mt-0.5 text-base font-bold">Build a study-buddy chatbot</p>
        </div>
        <div className="flex gap-1.5 text-[11px]">
          <span className="flex items-center gap-1 rounded-md bg-white/15 px-1.5 py-1">
            <CalendarClock className="size-3" /> 14 days
          </span>
          <span className="flex items-center gap-1 rounded-md bg-white/15 px-1.5 py-1">
            <Lock className="size-3" /> Private
          </span>
        </div>
      </div>
    ),
  },
];

const PodLayer: FC<{ index: number; spread: MotionValue<number>; label: string; children: ReactNode }> = ({
  index,
  spread,
  label,
  children,
}) => {
  const z = useTransform(spread, [0, 1], [index * 10, index * 92]);
  return (
    <motion.div
      style={{ z, transformStyle: "preserve-3d" }}
      className="absolute inset-0 rounded-2xl bg-white shadow-[0_18px_40px_-12px_rgb(15_23_42/0.35)] ring-1 ring-slate-200"
    >
      {children}
      <motion.span
        style={{ opacity: spread }}
        className="absolute bottom-3 -right-2 translate-x-full rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-white"
      >
        {label}
      </motion.span>
    </motion.div>
  );
};

const PodMock: FC<{ progress?: MotionValue<number> }> = ({ progress }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const own = useTransform(scrollYProgress, [0.2, 0.45], [0, 1]);
  const still = useMotionValue(1);
  const spread = reduce ? still : (progress ?? own);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Exploded view of a Paddie Pod: the task, check-ins every 3 days, up to 8 members, and the pod chat"
      className="relative mx-auto flex h-[25rem] w-full max-w-md items-center justify-center [perspective:1400px] sm:h-[28rem]"
    >
      <div aria-hidden="true" className="absolute inset-[10%] -z-10 rounded-full bg-gradient-to-tr from-brand-blue/25 to-brand-purple/25 blur-3xl motion-safe:animate-blob-a" />
      <div
        className="relative h-[10rem] w-[14rem] -translate-x-6 translate-y-24 sm:h-[11rem] sm:w-[16rem] sm:-translate-x-8 sm:translate-y-20"
        style={{ transformStyle: "preserve-3d", transform: "rotateX(55deg) rotateZ(-35deg)" }}
      >
        {POD_LAYERS.map((layer, i) => (
          <PodLayer key={layer.label} index={i} spread={spread} label={layer.label}>
            {layer.body}
          </PodLayer>
        ))}
      </div>
    </div>
  );
};

const CheckInMock: FC = () => (
  <div className="relative mx-auto w-full max-w-md">
    <ChatFrame title="Build an AI chatbot" meta="Paddie Pod · check-in day" icon={ShieldCheck}>
      <motion.div variants={fadeUp} className="rounded-2xl bg-amber-50 p-3 text-[12px] text-amber-900 ring-1 ring-amber-200">
        <p className="font-bold">Check-in due today</p>
        <p className="mt-0.5">What did you get done? What's blocking you? Add your proof.</p>
      </motion.div>
      <motion.div variants={fadeUp} className="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
        <div className="flex items-center gap-2">
          <Avatar name="Tunde" tone="bg-violet-500" />
          <span className="text-[12px] font-semibold text-ink">Tunde checked in</span>
          <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Submitted</span>
        </div>
        <p className="mt-2 text-[12px] leading-snug text-slate-700">
          Cleaned the dataset and trained a first model. Blocked on hosting. Any tips?
        </p>
        <div className="mt-2 flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-2 text-[11px] text-slate-600 ring-1 ring-slate-200">
          <Camera className="size-3.5 text-brand-blue" /> evidence · training-results.png
        </div>
        <div className="mt-3 flex items-center gap-2 text-[11px]">
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 font-semibold text-emerald-700">
            <ThumbsUp className="size-3.5" /> 4
          </span>
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-slate-500">
            <ThumbsDown className="size-3.5" /> 0
          </span>
          <span className="ml-auto text-slate-500">Confirmed by Ada, Kemi +2</span>
        </div>
      </motion.div>
    </ChatFrame>
    {/* Earned when the pod closes */}
    <HoloBadge className="mx-auto mt-6 w-fit sm:absolute sm:-bottom-12 sm:-left-10 sm:mt-0" />
  </div>
);

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

type Stage = {
  id: string;
  step: string;
  title: string;
  body: string;
  points: string[];
  mock: FC<{ progress?: MotionValue<number> }>;
};

const STAGES: Stage[] = [
  {
    id: "group-chats",
    step: "01 · Group chats",
    title: "Start in a group chat",
    body: "Join open group chats run by the Padlupp team around topics like AI, job hunting, fitness and exams. Chat like you would on WhatsApp, but with people who are working on the same things as you.",
    points: [
      "Messages, replies, reactions and polls",
      "Catch up on the last month of chat, plus every goal and resource shared",
      "Message any member privately",
    ],
    mock: GroupChatMock,
  },
  {
    id: "paddie-pods",
    step: "02 · Paddie Pods",
    title: "Turn an idea into a Paddie Pod",
    body: "When someone in the chat asks \"who's in?\", they can create a task in the chat. Padlupp then creates a Paddie Pod for the task. A Paddie Pod is a small chat for the members who commit.",
    points: [
      "Up to 8 members for each task",
      "Public to join, or private with approval",
      "Deadlines, milestones and progress, plus the task on every member's dashboard",
    ],
    mock: PodMock,
  },
  {
    id: "check-ins",
    step: "03 · Check-ins",
    title: "Check in with proof",
    body: "Padlupp prompts the whole pod to check in on the schedule you set. Share what you did, what is blocking you and proof of your work. Your pod confirms each check-in with a thumbs up.",
    points: [
      "Daily, every 3 days, weekly or a custom schedule",
      "A check-in counts even when you fall behind",
      "Check-ins earn streaks and badges when the pod closes",
    ],
    mock: CheckInMock,
  },
];

const N = STAGES.length;

/** Desktop-only progress labels shown while the stages scroll sideways. */
const StageNav: FC<{ progress: MotionValue<number> }> = ({ progress }) => {
  const [active, setActive] = useState(0);
  useMotionValueEvent(progress, "change", (v) => setActive(Math.min(N - 1, Math.round(((v - 0.05) / 0.9) * (N - 1)))));
  return (
    <div aria-hidden="true" className={cn(CONTAINER, "mb-8")}>
      <div className="flex justify-between text-sm font-bold">
        {STAGES.map((stage, i) => (
          <span key={stage.id} className={cn("transition-colors duration-300", i === active ? "text-blue-600" : "text-slate-500")}>
            {stage.step}
          </span>
        ))}
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-200">
        <motion.div style={{ scaleX: progress }} className="h-full origin-left rounded-full bg-gradient-to-r from-brand-blue to-brand-purple" />
      </div>
    </div>
  );
};

export const CoreLoop: FC = () => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const reduce = useReducedMotion();
  const horizontal = isDesktop && !reduce;
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], ["0%", `${(-(N - 1) / N) * 100}%`]);
  const podSpread = useTransform(scrollYProgress, [0.32, 0.5], [0, 1]);

  // In the sideways layout, header links to a stage scroll to its point on the track.
  useEffect(() => {
    if (!horizontal) return;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const i = STAGES.findIndex((stage) => link?.getAttribute("href") === `#${stage.id}`);
      const track = trackRef.current;
      if (i < 0 || !track) return;
      e.preventDefault();
      const top = track.getBoundingClientRect().top + window.scrollY;
      const travel = track.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + travel * (0.05 + (0.9 * i) / (N - 1)), behavior: "smooth" });
      history.replaceState(null, "", `#${STAGES[i].id}`);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [horizontal]);

  return (
    <section id="how-it-works" aria-label="Group chats, Paddie Pods and check-ins" className="relative pt-20 pb-20 sm:pt-28 sm:pb-28">
      <div className={CONTAINER}>
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              How a chat becomes a <span className="text-gradient motion-safe:animate-gradient-pan">task</span>
            </>
          }
          sub="Ideas start in group chats. The members who commit to a task get a Paddie Pod, and they check in until the task is done."
        />
      </div>

      <div ref={trackRef} className="relative mt-16 sm:mt-20" style={horizontal ? { height: `${N * 100}vh` } : undefined}>
        <div className={cn(horizontal && "sticky top-0 flex h-screen flex-col justify-center overflow-clip pt-16 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]")}>
          {horizontal && <StageNav progress={scrollYProgress} />}
          <motion.div
            style={horizontal ? { x, width: `${N * 100}%` } : undefined}
            className={horizontal ? "flex" : "space-y-24 sm:space-y-32"}
          >
            {STAGES.map(({ id, step, title, body, points, mock: Mock }, i) => (
              <article key={id} id={id} className={cn("scroll-mt-24", horizontal && "shrink-0")} style={horizontal ? { width: `${100 / N}%` } : undefined}>
                <div className={cn(CONTAINER, "grid items-center gap-12 lg:grid-cols-2 lg:gap-16")}>
                  <motion.div
                    initial={{ opacity: 0, y: 32 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT}
                    transition={{ duration: 0.8, ease: EASE }}
                    className={cn("text-center lg:text-left", i % 2 === 1 && "lg:order-last")}
                  >
                    <p className="text-base font-bold text-brand-purple sm:text-lg">
                      <Eyebrow>{step}</Eyebrow>
                    </p>
                    <h3 className="mt-3 text-[1.75rem] leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">
                      {title}
                    </h3>
                    <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg lg:mx-0">{body}</p>
                    <motion.ul
                      variants={stagger(0.1, 0.2)}
                      initial="hidden"
                      whileInView="show"
                      viewport={VIEWPORT}
                      className="mx-auto mt-7 inline-flex flex-col gap-3 text-left lg:mx-0"
                    >
                      {points.map((point) => (
                        <motion.li key={point} variants={fadeUp} className="flex items-start gap-3 font-medium text-slate-700">
                          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-blue to-brand-purple text-white">
                            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                          </span>
                          {point}
                        </motion.li>
                      ))}
                    </motion.ul>
                  </motion.div>
                  <Mock progress={horizontal && id === "paddie-pods" ? podSpread : undefined} />
                </div>
              </article>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
