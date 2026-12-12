import type { FC, ReactNode } from "react";
import { motion } from "framer-motion";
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
  Users,
  type LucideIcon,
} from "lucide-react";
import { CONTAINER, EASE, SectionHeading, VIEWPORT, fadeUp, stagger } from "../components/motion";
import { cn } from "../utils/cn";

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
  <ChatFrame title="AI Learning" meta="Group chat · 1,240 members" icon={MessageCircle}>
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

const PodMock: FC = () => (
  <ChatFrame title="Build an AI chatbot" meta="Paddie Pod · 5 of 8 members" icon={Users}>
    <motion.div
      variants={fadeUp}
      className="rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple p-4 text-white shadow-lg"
    >
      <p className="text-[11px] font-semibold tracking-wide uppercase opacity-80">Task created in AI Learning</p>
      <p className="mt-1 text-base font-bold">Build a study-buddy chatbot</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
        <span className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2 py-1.5">
          <CalendarClock className="size-3.5" /> Due in 14 days
        </span>
        <span className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2 py-1.5">
          <Check className="size-3.5" /> Check-in every 3 days
        </span>
        <span className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2 py-1.5">
          <Lock className="size-3.5" /> Private · approval
        </span>
        <span className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2 py-1.5">
          <Users className="size-3.5" /> 3 spots left
        </span>
      </div>
    </motion.div>
    <motion.div variants={fadeUp} className="flex items-center justify-between rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-200">
      <span className="flex -space-x-2">
        {["bg-sky-500", "bg-violet-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"].map((tone, i) => (
          <span key={tone} className={cn("size-7 rounded-full ring-2 ring-white", tone)} style={{ zIndex: 5 - i }} />
        ))}
      </span>
      <span className="text-[12px] font-semibold text-brand-blue">Milestone 1 of 3 done</span>
    </motion.div>
    <Bubble name="Ada" tone="bg-sky-500">
      Welcome, everyone! I've added the plan. First milestone: pick a dataset.
    </Bubble>
  </ChatFrame>
);

const CheckInMock: FC = () => (
  <ChatFrame title="Build an AI chatbot" meta="Paddie Pod · check-in day" icon={ShieldCheck}>
    <motion.div variants={fadeUp} className="rounded-2xl bg-amber-50 p-3 text-[12px] text-amber-900 ring-1 ring-amber-200">
      <p className="font-bold">⏰ Check-in due today</p>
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
  mock: FC;
};

const STAGES: Stage[] = [
  {
    id: "group-chats",
    step: "01 · Group Chats",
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
    body: "When someone in the chat says “who's in?”, they can create a task right there. Padlupp creates a Paddie Pod for it automatically: a small chat for the people who actually commit.",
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
    title: "Check in, show proof, back each other",
    body: "Padlupp prompts the whole pod to check in on the schedule you set. Share what you did, what's blocking you, and evidence of your work. Your pod confirms it with a thumbs up.",
    points: [
      "Daily, every 3 days, weekly or a custom schedule",
      "Honest updates over perfect ones",
      "Check-ins earn streaks and badges when the pod closes",
    ],
    mock: CheckInMock,
  },
];

export const CoreLoop: FC = () => (
  <section aria-label="Group chats, Paddie Pods and check-ins" className="relative py-20 sm:py-28">
    <div className={CONTAINER}>
      <SectionHeading
          eyebrow="The new Padlupp"
          title={
            <>
              From conversation to <span className="text-gradient motion-safe:animate-gradient-pan">commitment</span>
            </>
          }
          sub="Group chats are where ideas start. Paddie Pods are where small crews get them done, with check-ins along the way."
        />

      <div className="mt-16 space-y-24 sm:mt-20 sm:space-y-32">
        {STAGES.map(({ id, step, title, body, points, mock: Mock }, i) => (
          <article
            key={id}
            id={id}
            className="grid scroll-mt-24 items-center gap-12 lg:grid-cols-2 lg:gap-16"
          >
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.8, ease: EASE }}
              className={cn("text-center lg:text-left", i % 2 === 1 && "lg:order-last")}
            >
              <p className="text-sm font-bold tracking-[0.14em] text-brand-blue uppercase">{step}</p>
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
            <Mock />
          </article>
        ))}
      </div>
    </div>
  </section>
);
