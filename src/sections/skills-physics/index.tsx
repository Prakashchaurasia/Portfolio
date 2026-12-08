"use client";

import Matter from "matter-js";
import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SkillItem } from "@/lib/supabase/types";
import type { SkillsPhysicsProps } from "./types";

interface BodyMeta {
  skill: SkillItem;
  radius: number;
}

const VARIANT_CLASSES: Record<SkillItem["variant"], string> = {
  dark: "bg-[#060B19] text-[#F5F5F0] border border-[#060B19]",
  blue: "bg-[#1D5BFF] text-[#F5F5F0] border border-[#1D5BFF]",
  light: "bg-white text-[#060B19] border border-[#060B19]/15 shadow-sm",
};

export function SkillsPhysics({ skills }: SkillsPhysicsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hasEntered, setHasEntered] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  const visibleSkills = skills.slice(0, 24);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const initPhysics = useCallback(() => {
    const container = containerRef.current;
    if (!container || !hasEntered || visibleSkills.length === 0) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    const { Engine, World, Bodies, Mouse, MouseConstraint, Runner, Events } =
      Matter;

    const engine = Engine.create({
      gravity: { x: 0, y: 1.05, scale: 0.001 },
    });

    const wallThickness = 80;
    const walls = [
      // Floor
      Bodies.rectangle(
        width / 2,
        height + wallThickness / 2 - 4,
        width + 120,
        wallThickness,
        { isStatic: true, restitution: 0.55 }
      ),
      // Left wall
      Bodies.rectangle(
        -wallThickness / 2,
        height / 2,
        wallThickness,
        height * 2,
        { isStatic: true }
      ),
      // Right wall
      Bodies.rectangle(
        width + wallThickness / 2,
        height / 2,
        wallThickness,
        height * 2,
        { isStatic: true }
      ),
      // Ceiling (above spawn zone)
      Bodies.rectangle(
        width / 2,
        -height,
        width + 120,
        wallThickness,
        { isStatic: true }
      ),
    ];

    const isCompact = width < 640;
    const bodyEntries: { body: Matter.Body; meta: BodyMeta }[] =
      visibleSkills.map((skill, idx) => {
        const baseRadius = isCompact ? 34 : 42;
        const radius = Math.min(
          isCompact ? 46 : 56,
          Math.max(baseRadius, 28 + skill.name.length * 1.55)
        );
        const cols = Math.max(3, Math.floor(width / (radius * 2.2)));
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const spawnX =
          ((col + 0.65) / cols) * (width - 80) + 40 + ((idx % 3) - 1) * 10;
        const spawnY = -70 - row * 105 - (idx % 2) * 30;

        const body = Bodies.circle(spawnX, spawnY, radius, {
          restitution: 0.62,
          friction: 0.14,
          frictionAir: 0.008,
          density: 0.002,
        });

        return { body, meta: { skill, radius } };
      });

    World.add(engine.world, [
      ...walls,
      ...bodyEntries.map((entry) => entry.body),
    ]);

    const mouse = Mouse.create(container);
    // Prevent Matter.js from capturing page wheel scrolling
    const noop = () => {};
    mouse.element.removeEventListener("mousewheel", noop);
    const mouseAny = mouse as unknown as {
      mousewheel?: EventListener;
    };
    if (mouseAny.mousewheel) {
      mouse.element.removeEventListener("wheel", mouseAny.mousewheel);
      mouse.element.removeEventListener("mousewheel", mouseAny.mousewheel);
      mouse.element.removeEventListener("DOMMouseScroll", mouseAny.mousewheel);
    }

    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: 0.22,
        render: { visible: false },
      },
    });

    World.add(engine.world, mouseConstraint);

    const runner = Runner.create();
    Runner.run(runner, engine);

    let rafId = 0;
    const syncDom = () => {
      bodyEntries.forEach(({ body, meta }, index) => {
        const el = badgeRefs.current[index];
        if (!el) return;
        const x = body.position.x - meta.radius;
        const y = body.position.y - meta.radius;
        el.style.width = `${meta.radius * 2}px`;
        el.style.height = `${meta.radius * 2}px`;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${body.angle}rad)`;
        el.style.opacity = "1";
      });
      rafId = requestAnimationFrame(syncDom);
    };

    Events.on(engine, "afterUpdate", () => {
      // Keep badges inside bounds even if tossed aggressively
      bodyEntries.forEach(({ body, meta }) => {
        if (body.position.y > height + 120) {
          Matter.Body.setPosition(body, {
            x: width / 2,
            y: -meta.radius,
          });
          Matter.Body.setVelocity(body, { x: 0, y: 2 });
        }
      });
    });

    rafId = requestAnimationFrame(syncDom);

    return () => {
      cancelAnimationFrame(rafId);
      Runner.stop(runner);
      World.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, [hasEntered, visibleSkills]);

  useEffect(() => {
    const cleanup = initPhysics();
    const handleResize = () => {
      setResetTick((t) => t + 1);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      cleanup?.();
    };
  }, [initPhysics, resetTick]);

  return (
    <section
      id="skills"
      className="relative overflow-hidden bg-[#F5F5F0] pt-24 pb-32 sm:pt-32 sm:pb-40 text-[#060B19]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#1D5BFF]">
              04 — Interactive Stack
            </span>
            <h2 className="mt-3 font-serif text-4xl sm:text-6xl tracking-tight">
              The stack, <em className="italic text-[#1D5BFF]">in your hands</em>
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-[#060B19]/70">
              Grab, drag, and toss any badge inside the Matter.js physics arena.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setResetTick((prev) => prev + 1)}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[#060B19]/20 bg-white px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#060B19] transition hover:border-[#1D5BFF] hover:text-[#1D5BFF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Drop Stack Again</span>
          </button>
        </div>

        {/* Matter.js Physics Pit */}
        <div
          ref={containerRef}
          className="relative mt-10 h-[430px] sm:h-[490px] w-full select-none overflow-hidden rounded-[2.25rem] border border-[#060B19]/12 bg-[#ECEBE3] shadow-inner cursor-grab active:cursor-grabbing"
        >
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="font-serif text-5xl sm:text-7xl italic text-[#060B19]/[0.05]">
              Drag &amp; Toss
            </span>
          </div>

          {visibleSkills.map((skill, idx) => (
            <div
              key={`${skill.id}-${resetTick}`}
              ref={(el) => {
                badgeRefs.current[idx] = el;
              }}
              style={{ opacity: 0 }}
              className={`pointer-events-none absolute left-0 top-0 flex flex-col items-center justify-center rounded-full text-center px-2 shadow-md ${
                VARIANT_CLASSES[skill.variant] ?? VARIANT_CLASSES.dark
              }`}
            >
              <span className="text-xs sm:text-sm font-semibold leading-tight">
                {skill.name}
              </span>
              <span className="mt-0.5 font-mono text-[9px] uppercase tracking-wider opacity-70">
                {skill.category}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Rising Curved Royal Blue Transition Wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 leading-none"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="h-16 sm:h-24 w-full"
        >
          <path
            d="M0,96 C320,10 640,120 960,42 C1180,-8 1340,36 1440,68 L1440,120 L0,120 Z"
            fill="#1D5BFF"
            fillOpacity="0.16"
          />
          <path
            d="M0,104 C360,30 720,120 1080,52 C1260,18 1370,58 1440,84 L1440,120 L0,120 Z"
            fill="#1D5BFF"
          />
          <path
            d="M0,114 C420,64 840,128 1440,94 L1440,120 L0,120 Z"
            fill="#F5F5F0"
          />
        </svg>
      </div>
    </section>
  );
}
