import type { FC, ReactNode } from "react";
import { Award, BarChart3, Sparkle, ThumbsUp, Trophy, UserPlus, Users, type LucideIcon } from "lucide-react";
import { Reveal } from "../components/motion";
import { cn } from "../utils/cn";

const ROW_ONE = [
  "AI Upskilling",
  "Job Hunting",
  "Fitness",
  "Exam Prep",
  "Side Hustles",
  "Reading Club",
];

const ROW_TWO = [
  "Learning Languages",
  "Portfolio Builders",
  "Research & Study",
  "Creative Writing",
  "Money Goals",
  "Tech Careers",
];

/** Example activity: what a busy day in Padlupp looks like. Names are illustrative. */
const ACTIVITY: { icon: LucideIcon; tone: string; who: string; what: string; where: string }[] = [
  { icon: UserPlus, tone: "bg-sky-500", who: "Kemi", what: "joined", where: "AI Upskilling" },
  { icon: ThumbsUp, tone: "bg-emerald-500", who: "Tunde", what: "checked in, confirmed by 4 paddies", where: "" },
  { icon: Users, tone: "bg-brand-purple", who: "New Paddie Pod:", what: "", where: "Run 1K this weekend" },
  { icon: Trophy, tone: "bg-amber-500", who: "Ada's pod", what: "finished", where: "Build a study-buddy chatbot" },
  { icon: BarChart3, tone: "bg-brand-blue", who: "Ife", what: "voted in a poll in", where: "Exam Prep" },
  { icon: Award, tone: "bg-fuchsia-500", who: "Dayo", what: "earned the", where: "Showed Up badge" },
  { icon: Users, tone: "bg-rose-500", who: "3 spots left in", what: "", where: "Portfolio in 14 days" },
];

const chip =
  "mx-1.5 inline-flex items-center gap-2 rounded-full bg-white whitespace-nowrap shadow-sm ring-1 ring-slate-200 sm:mx-2";

/** An endlessly scrolling row. The list is rendered twice so the loop is seamless. */
const Row: FC<{ items: { key: string; node: ReactNode }[]; animation: string; itemClassName: string }> = ({
  items,
  animation,
  itemClassName,
}) => (
  <div className="mask-fade-x flex overflow-hidden motion-reduce:justify-center">
    <ul
      className={cn(
        "flex w-max shrink-0 py-1.5 hover:[animation-play-state:paused]",
        animation,
        "motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3"
      )}
    >
      {[...items, ...items].map((item, i) => (
        <li
          key={`${item.key}-${i}`}
          aria-hidden={i >= items.length ? true : undefined}
          className={cn(chip, itemClassName, i >= items.length && "motion-reduce:hidden")}
        >
          {item.node}
        </li>
      ))}
    </ul>
  </div>
);

const topics = (list: string[]) =>
  list.map((topic) => ({
    key: topic,
    node: (
      <>
        <Sparkle className="size-3.5 text-brand-purple" aria-hidden="true" />
        {topic}
      </>
    ),
  }));

const activity = ACTIVITY.map(({ icon: Icon, tone, who, what, where }) => ({
  key: `${who}${where}`,
  node: (
    <>
      <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-white", tone)}>
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <span>
        <b className="font-semibold text-ink">{who}</b>
        {what && ` ${what}`}
        {where && <b className="font-semibold text-ink"> {where}</b>}
      </span>
    </>
  ),
}));

export const GoalMarquee: FC = () => (
  <section aria-label="Group chat topics and recent activity" className="relative py-10 sm:py-14">
    <Reveal y={16}>
      <p className="mb-6 px-4 text-center text-sm font-semibold tracking-[0.14em] text-slate-500 uppercase">
        Find a group chat for whatever you're chasing
      </p>
      <div className="space-y-3">
        <Row
          items={topics(ROW_ONE)}
          animation="motion-safe:animate-marquee"
          itemClassName="px-4 py-2 text-sm font-medium text-slate-700 sm:px-5 sm:py-2.5 sm:text-base"
        />
        <Row
          items={topics(ROW_TWO)}
          animation="motion-safe:animate-marquee-reverse"
          itemClassName="px-4 py-2 text-sm font-medium text-slate-700 sm:px-5 sm:py-2.5 sm:text-base"
        />
        {/* Live-feel activity line: slower, and a different chip so it reads as events, not topics */}
        <Row
          items={activity}
          animation="motion-safe:animate-marquee-slow"
          itemClassName="bg-gradient-to-r from-white to-blue-50/80 py-1.5 pr-4 pl-1.5 text-sm text-slate-600"
        />
      </div>
    </Reveal>
  </section>
);
