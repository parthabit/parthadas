import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { uniqueSkills } from "../data/skills";

function logoUrl(icon) {
  return icon
    ? `https://cdn.jsdelivr.net/gh/devicons/devicon@2.16.0/icons/${icon}/${icon}-original.svg`
    : null;
}

function normalizeAngle(angle) {
  return ((angle % 360) + 360) % 360;
}

function signedAngleDifference(angle, target) {
  return ((target - angle + 540) % 360) - 180;
}

export default function SkillWheel() {
  const sectionRef = useRef(null);
  const wheelRef = useRef(null);
  const arcRef = useRef(null);
  const cardRefs = useRef([]);
  const dragRef = useRef(null);
  const frameRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const angleRef = useRef(270);
  const velocityRef = useRef(0);
  const snappingRef = useRef(false);
  const draggingRef = useRef(false);
  const pausedRef = useRef(false);
  const visibleRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const radiusRef = useRef(216);
  const selectedIndexRef = useRef(0);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failedIcons, setFailedIcons] = useState(() => new Set());

  const cards = useMemo(() => {
    const items = [];
    while (items.length < 15) items.push(...uniqueSkills);
    return items.slice(0, 15).map((skill, index) => ({
      ...skill,
      cardKey: `${skill.name}-${index}`,
    }));
  }, []);

  const setPausedWithTimer = (delay = 2500) => {
    pausedRef.current = true;
    window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      pausedRef.current = false;
    }, delay);
  };

  const findNearestCard = (angle = angleRef.current) => {
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    cards.forEach((_, index) => {
      const base = index * 24;
      const screenAngle = normalizeAngle(base + angle);
      const distance = Math.abs(signedAngleDifference(screenAngle, 270));
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  };

  const updateCardTransforms = () => {
    const radius = radiusRef.current;
    const radiusY = radius * 0.72;
    const cardSize = radius * 0.38;
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;

      const base = index * 24;
      const angle = normalizeAngle(base + angleRef.current);
      const radians = (angle * Math.PI) / 180;
      const x = Math.cos(radians) * radius;
      const y = Math.sin(radians) * radiusY;
      const cardRotation = angle + 90;
      const inTopHalf = angle >= 178 && angle <= 362;
      const distance = Math.abs(signedAngleDifference(angle, 270));

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }

      card.style.width = `${cardSize}px`;
      card.style.height = `${cardSize}px`;
      card.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${cardRotation}deg)`;
      card.style.opacity = inTopHalf ? "1" : "0";
      card.style.visibility = inTopHalf ? "visible" : "hidden";
    });

    if (nearestIndex !== selectedIndexRef.current) {
      selectedIndexRef.current = nearestIndex;
      setSelectedIndex(nearestIndex);
    }
  };

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedMotionRef.current = media.matches;
      setReducedMotion(media.matches);
      if (media.matches) {
        velocityRef.current = 0;
        snappingRef.current = true;
      }
    };
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!wheelRef.current) return undefined;

    const updateRadius = () => {
      const mobile = window.innerWidth < 640;
      radiusRef.current = mobile
        ? window.innerWidth * 0.6
        : Math.min(560, window.innerWidth * 0.38);

      if (arcRef.current) {
        const radius = radiusRef.current;
        const radiusY = radius * 0.72;
        const cardSize = radius * 0.38;
        arcRef.current.style.height = `${radiusY + cardSize * 1.25}px`;
        arcRef.current.style.setProperty("--arc-center-y", `${radiusY + cardSize / 2}px`);
      }
      updateCardTransforms();
    };

    updateRadius();
    const observer = new ResizeObserver(updateRadius);
    observer.observe(wheelRef.current);
    window.addEventListener("resize", updateRadius);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateRadius);
    };
  }, [cards]);

  useEffect(() => {
    let previous = performance.now();

    const animate = (now) => {
      const dt = Math.min(now - previous, 32);
      previous = now;

      if (!draggingRef.current) {
        if (reducedMotionRef.current) {
          snappingRef.current = true;
        } else if (Math.abs(velocityRef.current) > 0.012) {
          angleRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.exp(-dt / 700);
          snappingRef.current = false;
        } else if (snappingRef.current) {
          let nearestIndex = 0;
          let nearestDistance = Number.POSITIVE_INFINITY;
          cards.forEach((_, index) => {
            const base = index * 24;
            const screenAngle = normalizeAngle(base + angleRef.current);
            const distance = Math.abs(signedAngleDifference(screenAngle, 270));
            if (distance < nearestDistance) {
              nearestDistance = distance;
              nearestIndex = index;
            }
          });
          const base = nearestIndex * 24;
          const difference = signedAngleDifference(
            normalizeAngle(base + angleRef.current),
            270,
          );
          angleRef.current += difference * (1 - Math.exp(-dt / 180));

          if (Math.abs(difference) < 0.08) {
            angleRef.current = target;
            snappingRef.current = false;
            velocityRef.current = 0;
            setPausedWithTimer(2500);
          }
        } else if (visibleRef.current && !pausedRef.current) {
          angleRef.current += dt * 0.006;
        }
      }

      updateCardTransforms();
      frameRef.current = requestAnimationFrame(animate);
    };

    updateCardTransforms();
    frameRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frameRef.current);
      window.clearTimeout(resumeTimerRef.current);
    };
  }, [cards, isVisible, reducedMotion]);

  useEffect(() => () => window.clearTimeout(resumeTimerRef.current), []);

  function handlePointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    event.currentTarget.setPointerCapture?.(event.pointerId);
    draggingRef.current = true;
    velocityRef.current = 0;
    snappingRef.current = false;
    pausedRef.current = true;
    window.clearTimeout(resumeTimerRef.current);

    const now = performance.now();
    dragRef.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastTime: now,
      cumulativeAngle: 0,
      velocity: 0,
      samples: [{ x: event.clientX, angle: 0, time: now }],
    };
  }

  function handlePointerMove(event) {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;

    const now = performance.now();
    const dx = event.clientX - dragRef.current.lastX;
    const degrees = (dx / radiusRef.current) * (180 / Math.PI);

    angleRef.current += degrees;
    dragRef.current.cumulativeAngle += degrees;
    dragRef.current.lastX = event.clientX;
    dragRef.current.lastTime = now;

    dragRef.current.samples.push({
      x: event.clientX,
      angle: dragRef.current.cumulativeAngle,
      time: now,
    });
    dragRef.current.samples = dragRef.current.samples.filter(
      (sample) => now - sample.time <= 100,
    );

    const oldest = dragRef.current.samples[0];
    const sampleDt = Math.max(now - oldest.time, 8);
    const candidateVelocity =
      (dragRef.current.cumulativeAngle - oldest.angle) / sampleDt;
    dragRef.current.velocity =
      candidateVelocity * 0.75 + dragRef.current.velocity * 0.25;
    dragRef.current.velocity = Math.max(
      -1.1,
      Math.min(1.1, dragRef.current.velocity),
    );

    updateCardTransforms();
  }

  function handlePointerUp(event) {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;

    event.currentTarget.releasePointerCapture?.(event.pointerId);
    draggingRef.current = false;

    if (reducedMotionRef.current) {
      velocityRef.current = 0;
      snappingRef.current = true;
    } else {
      velocityRef.current = dragRef.current.velocity;
      if (Math.abs(velocityRef.current) < 0.012) {
        velocityRef.current = 0;
        snappingRef.current = true;
      } else {
        snappingRef.current = false;
      }
    }

    dragRef.current = null;
  }

  function moveOne(direction) {
    if (!draggingRef.current) {
      const currentIndex = findNearestCard();
      const currentCard = cards[currentIndex];
      const currentSkillIndex = uniqueSkills.findIndex(
        (skill) => skill.name === currentCard.name,
      );
      const nextSkillIndex =
        (currentSkillIndex + direction + uniqueSkills.length) %
        uniqueSkills.length;
      const nextSkill = uniqueSkills[nextSkillIndex];
      const nextCardIndex = cards.findIndex(
        (card) => card.name === nextSkill.name,
      );

      velocityRef.current = 0;
      snappingRef.current = true;
      draggingRef.current = false;
      pausedRef.current = true;
      window.clearTimeout(resumeTimerRef.current);
      selectedIndexRef.current = nextCardIndex;
      setSelectedIndex(nextCardIndex);

      const base = nextCardIndex * 24;
      angleRef.current += signedAngleDifference(
        normalizeAngle(base + angleRef.current),
        270,
      );

      setPausedWithTimer(2500);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveOne(1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveOne(-1);
    }
  }

  const selected = cards[selectedIndex];

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="skill-wheel-section relative overflow-hidden border-t border-ink-800/60 py-20 sm:py-24 scroll-mt-16"
    >
      <div className="skill-wheel-glow skill-wheel-glow-purple" aria-hidden="true" />
      <div className="skill-wheel-glow skill-wheel-glow-blue" aria-hidden="true" />
      <div className="skill-wheel-glow skill-wheel-glow-orange" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6">
        <div className="mb-6 w-full text-left sm:mb-8">
          <p className="font-display text-3xl font-medium leading-none text-fog-500 sm:text-4xl">
            My
          </p>
          <h2 className="mt-2 font-display text-4xl font-semibold leading-none text-paper-50 sm:text-5xl">
            Skillset
          </h2>
        </div>

        <div
          ref={wheelRef}
          role="region"
          aria-label="Draggable skill wheel"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative min-w-0 w-full outline-none"
          style={{ touchAction: "pan-y", userSelect: "none" }}
        >
          <div
            ref={arcRef}
            className="relative left-1/2 w-[min(100%,1120px)] -translate-x-1/2 overflow-hidden"
          >
            {cards.map((skill, index) => (
              <div
                key={skill.cardKey}
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                aria-hidden="true"
                className="absolute left-1/2 top-[var(--arc-center-y)] flex items-center justify-center rounded-[14px] border border-black/5 bg-white text-[#171717] shadow-[0_10px_30px_rgba(15,23,42,0.16)]"
                style={{ willChange: "transform" }}
              >
                {(!skill.icon || failedIcons.has(skill.name)) && (
                  <span className="max-w-[82%] text-center text-[10px] font-semibold leading-tight text-neutral-700 sm:text-xs">
                    {skill.cardLabel || skill.name}
                  </span>
                )}
                {skill.icon && !failedIcons.has(skill.name) && (
                  <img
                    src={logoUrl(skill.icon)}
                    alt=""
                    draggable="false"
                    onError={() => {
                      setFailedIcons((current) => {
                        const next = new Set(current);
                        next.add(skill.name);
                        return next;
                      });
                    }}
                    className="relative z-10 h-[55%] w-[55%] object-contain"
                  />
                )}
              </div>
            ))}
          </div>

          <div
            className="absolute right-[2%] top-[1%] hidden items-center gap-2 text-fog-500 sm:flex"
            aria-hidden="true"
          >
            <span className="font-serif text-xl italic">drag me</span>
            <svg width="76" height="52" viewBox="0 0 76 52" fill="none">
              <path
                d="M72 42C56 12 31 8 7 24"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M14 15L6 25L18 27"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="relative z-10 -mt-2 flex flex-col items-center text-center">
            <div className="w-[min(300px,78vw)]">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-fog-500">
                {selected.category}
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold text-paper-50 sm:text-2xl">
                {selected.name}
              </h3>
              <p className="mx-auto mt-1 max-w-[300px] text-xs leading-relaxed text-fog-400 sm:text-sm">
                {selected.description}
              </p>
            </div>

            <div className="mt-6">
              <button
                type="button"
                aria-label="Show next skill"
                onClick={() => moveOne(1)}
                className="skill-wheel-next flex h-16 w-16 items-center justify-center rounded-full text-white shadow-[0_12px_42px_rgba(147,51,234,0.32)] transition duration-200 hover:-translate-y-1 hover:scale-[1.03] active:translate-y-0 active:scale-[0.96] sm:h-[72px] sm:w-[72px]"
              >
                <ArrowRight size={26} strokeWidth={1.8} />
              </button>
            </div>
          </div>
        </div>

        <ul className="sr-only">
          {uniqueSkills.map((skill) => (
            <li key={skill.name}>
              {skill.name}: {skill.category}. {skill.description}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
