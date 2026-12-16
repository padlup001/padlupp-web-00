import type { FC, KeyboardEvent } from "react";
import { useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, Quote } from "lucide-react";
import { CONTAINER, Reveal, SectionHeading } from "../components/motion";
import { cn } from "../utils/cn";

const TESTIMONIALS = [
  {
    text: "This app has been great for staying organized and focused on my goals. As someone new to the UK and juggling multiple responsibilities, I truly appreciate the supportive community aspect, intuitive goal-tracking tools, and the valuable AI-driven insights that simplify my studies. It's exactly what I needed to stay motivated and organised!",
    name: "Olawale Semiu",
    role: "Student",
  },
  {
    text: "For someone who finds it hard to connect with people on the exact journey as mine, people who understand where I am coming from and the level I am without feeling like I'm struggling to fit in a group. This App made it easier to connect with likeminded individuals as mine.",
    name: "Tayo A.",
    role: "Financial Counselor",
  },
  {
    text: "I procrastinate a lot and struggle to meet up certain goals I set within a supposed timeline, this platform has made me more accountability in completely my set goals",
    name: "Hellena John",
    role: "Psychology Student",
  },
  {
    text: "Padlupp helped me find collaborators for my research project and kept me motivated throughout the journey. The platform's reminders and insights are truly valuable.",
    name: "Chris Mensah",
    role: "Research Lead",
  },
];

const COUNT = TESTIMONIALS.length;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

type Testimonial = (typeof TESTIMONIALS)[number];

const SWIPE_DISTANCE = 110;
const SWIPE_SPEED = 500;

/**
 * One card in the pile. The top card can be flicked left or right; it flies off,
 * then tucks in at the back while the next card rises to the front.
 */
const StackCard: FC<{
  testimonial: Testimonial;
  depth: number;
  position: number;
  reduce: boolean;
  onDragStart: () => void;
  onSwipe: (dir: -1 | 0 | 1) => void;
}> = ({ testimonial, depth, position, reduce, onDragStart, onSwipe }) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-320, 320], [-14, 14]);
  const isTop = depth === 0;

  return (
    <motion.figure
      aria-hidden={isTop ? undefined : true}
      role={isTop ? "group" : undefined}
      aria-roledescription={isTop ? "slide" : undefined}
      aria-label={isTop ? `${position} of ${COUNT}` : undefined}
      drag={isTop ? "x" : false}
      onDragStart={onDragStart}
      onDragEnd={(_, info) => {
        const dir = info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_SPEED
          ? 1
          : info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_SPEED
            ? -1
            : 0;
        if (dir === 0 || reduce) {
          animate(x, 0, { type: "spring", stiffness: 400, damping: 30 });
          onSwipe(dir);
          return;
        }
        animate(x, dir * 700, { duration: 0.28, ease: "easeIn" }).then(() => {
          onSwipe(dir);
          x.set(0);
        });
      }}
      style={{ x, rotate, zIndex: COUNT - depth, gridArea: "1 / 1" }}
      animate={{
        y: Math.min(depth, 2) * 16,
        scale: 1 - Math.min(depth, 2) * 0.05,
        opacity: depth > 2 ? 0 : 1,
      }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26 }}
      className={cn(
        "flex origin-bottom flex-col rounded-[2rem] bg-white p-7 ring-1 ring-slate-200 select-none sm:p-10",
        isTop
          ? "cursor-grab touch-pan-y shadow-[0_30px_60px_-24px_rgb(15_23_42/0.3)] active:cursor-grabbing"
          : "pointer-events-none shadow-sm"
      )}
    >
      <Quote className="size-9 text-brand-blue/30 sm:size-10" aria-hidden="true" />
      <blockquote className="mt-4 flex-1 text-base leading-relaxed text-slate-700 sm:text-xl sm:leading-relaxed">
        “{testimonial.text}”
      </blockquote>
      <figcaption className="mt-8 flex items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-brand-purple font-bold text-white">
          {initials(testimonial.name)}
        </span>
        <span>
          <span className="block font-bold text-ink sm:text-lg">{testimonial.name}</span>
          <span className="block text-sm text-slate-500">{testimonial.role}</span>
        </span>
      </figcaption>
    </motion.figure>
  );
};

const controlButton =
  "grid size-11 place-items-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition-all duration-300 hover:-translate-y-0.5 hover:text-brand-blue hover:shadow-md hover:ring-brand-blue/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

export const Testimonials: FC = () => {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.35 });
  const reduce = useReducedMotion();

  // Autoplay is off for reduced motion and when the reader pauses it.
  const autoplay = !reduce && !userPaused;
  const running = autoplay && inView && !interacting;

  const goTo = (target: number) => setIndex((target + COUNT) % COUNT);
  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  return (
    <section ref={sectionRef} id="testimonials" className="relative overflow-hidden py-20 sm:py-28">
      <div className={CONTAINER}>
        <SectionHeading title="Member stories" />

        <Reveal className="mx-auto mt-12 max-w-3xl sm:mt-16" delay={0.1}>
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Testimonials"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setInteracting(true)}
            onMouseLeave={() => setInteracting(false)}
            onFocus={() => setInteracting(true)}
            onBlur={() => setInteracting(false)}
            className="rounded-[2rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
          >
            <div className="relative">
              <div aria-live={running ? "off" : "polite"} className="relative grid">
                {TESTIMONIALS.map((t, i) => (
                  <StackCard
                    key={t.name}
                    testimonial={t}
                    depth={(i - index + COUNT) % COUNT}
                    position={i + 1}
                    reduce={!!reduce}
                    onDragStart={() => setInteracting(true)}
                    onSwipe={(dir) => {
                      setInteracting(false);
                      if (dir === 0) return;
                      // Either swipe sends the top card to the back of the pile.
                      next();
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-12 flex items-center justify-center gap-3 sm:gap-4">
              <button type="button" onClick={prev} aria-label="Previous testimonial" className={controlButton}>
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>

              <div className="flex items-center">
                {TESTIMONIALS.map((t, i) => {
                  const active = i === index;
                  return (
                    <button
                      key={t.name}
                      type="button"
                      aria-label={`Show testimonial ${i + 1}: ${t.name}`}
                      aria-current={active ? "true" : undefined}
                      onClick={() => goTo(i)}
                      className={cn(
                        "group/dot grid h-11 place-items-center rounded-full transition-all duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue",
                        active ? "w-14" : "w-11"
                      )}
                    >
                      <span
                        className={cn(
                          "relative block h-2.5 overflow-hidden rounded-full bg-slate-200 transition-all duration-500",
                          active ? "w-10" : "w-2.5 group-hover/dot:bg-slate-300"
                        )}
                      >
                      {active &&
                        (autoplay ? (
                          <span
                            key={index}
                            onAnimationEnd={next}
                            style={{ animationPlayState: running ? "running" : "paused" }}
                            className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-brand-blue to-brand-purple animate-progress"
                          />
                        ) : (
                          <span className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-blue to-brand-purple" />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button type="button" onClick={next} aria-label="Next testimonial" className={controlButton}>
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>

              {!reduce && (
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-label={userPaused ? "Play testimonials" : "Pause testimonials"}
                  className={controlButton}
                >
                  {userPaused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
                </button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
