import type { FC, ReactNode } from "react";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { appLink, APP_SIGN_IN_URL, APP_SIGN_UP_URL } from "../appLinks";
import { CtaLink } from "../components/CtaLink";
import { CONTAINER, EASE, ScribbleUnderline } from "../components/motion";
import { cn } from "../utils/cn";
import { BeforeAfterChat } from "../components/BeforeAfterChat";

/** One headline word that slides up from behind a mask. */
const Word: FC<{ index: number; children: ReactNode }> = ({ index, children }) => (
  <span className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
    <motion.span
      className="inline-block"
      initial={{ y: "110%" }}
      animate={{ y: 0 }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.15 + index * 0.08 }}
    >
      {children}
    </motion.span>
  </span>
);

export const Hero: FC = () => {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section ref={ref} id="hero" className="relative">
      <div className={cn(CONTAINER, "grid items-center gap-12 pt-10 pb-24 sm:pt-16 sm:pb-20 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pt-20 lg:pb-28")}>
        <motion.div
          style={reduce ? undefined : { y: textY, opacity: textOpacity }}
          className="text-center lg:text-left"
        >

          <h1 className="text-[2.6rem] leading-[1.05] font-extrabold tracking-tight text-ink sm:text-6xl lg:text-7xl">
            <Word index={0}>Big</Word>{" "}
            <Word index={1}>
              <span className="relative inline-block">
                goals
                <ScribbleUnderline delay={0.9} className="-bottom-[0.12em] h-[0.28em]" />
              </span>
              ?
            </Word>{" "}
            <Word index={2}>You're</Word> <Word index={3}>not</Word>{" "}
            <Word index={4}>
              <span className="text-gradient motion-safe:animate-gradient-pan">alone</span>
            </Word>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.6 }}
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg lg:mx-0 lg:text-xl"
          >
            Join a Padlupp group chat. Turn an idea into a task with a Paddie Pod of up to 8
            members. Check in on schedule, and your pod confirms your progress.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.75 }}
            className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-start"
          >
            <CtaLink href={appLink(APP_SIGN_UP_URL)} size="lg">
              Sign up
              <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </CtaLink>
            <CtaLink href={appLink(APP_SIGN_IN_URL)} size="lg" variant="secondary">
              Sign in
            </CtaLink>
          </motion.div>
        </motion.div>

        <motion.div
          style={reduce ? undefined : { y: visualY }}
          initial={{ opacity: 0, y: 60, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
          className="relative mx-auto w-full max-w-[30rem]"
        >
          <div aria-hidden="true" className="absolute inset-[4%] -z-10">
            <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_90deg,#4E92F4,#7938BE,#60a5fa,#4E92F4)] opacity-30 blur-3xl motion-safe:animate-spin-slow" />
          </div>
          <BeforeAfterChat />
        </motion.div>
      </div>
    </section>
  );
};
