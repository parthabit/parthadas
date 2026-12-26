import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { uniqueSkills } from "../data/skills";

function logoUrl(icon) {
  return icon ? `https://cdn.jsdelivr.net/gh/devicons/devicon@2.16.0/icons/${icon}/${icon}-original.svg` : null;
}

export default function SkillWheel() {
  const wheelRef = useRef(null);
  const sectionRef = useRef(null);
  const dragRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const offsetRef = useRef(0);
  const [rotation, setRotation] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [wheelWidth, setWheelWidth] = useState(650);

  const cards = useMemo(() => {
    const items = [];
    while (items.length < 28) {
      items.push(...uniqueSkills);
    }
    return items.slice(0, 28).map((skill, index) => ({ ...skill, cardKey: `${skill.name}-${index}` }));
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.15 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!wheelRef.current) return undefined;
    const observer = new ResizeObserver(([entry]) => setWheelWidth(entry.contentRect.width));
    observer.observe(wheelRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    offsetRef.current = rotation;
  }, [rotation]);

  useEffect(() => {
    if (!isVisible || isDragging || isPaused || reducedMotion) return undefined;

    let frameId;
    let previous = performance.now();
    const animate = (now) => {
      const elapsed = Math.min(now - previous, 32);
      previous = now;
      setRotation((value) => value + elapsed * 0.003);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [isVisible, isDragging, isPaused, reducedMotion]);

  function closestCardIndex(rotationValue = rotation) {
    let closest = 0;
    let closestDistance = Number.POSITIVE_INFINITY;
    cards.forEach((_, index) => {
      const base = (index * 360) / cards.length;
      const distance = Math.abs(((((base + rotationValue - 270) + 540) % 360) - 180));
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = index;
      }
    });
    return closest;
  }

  function pauseAndResume() {
    setIsPaused(true);
    window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => setIsPaused(false), 2500);
  }

  useEffect(() => () => window.clearTimeout(resumeTimerRef.current), []);

  function snapToIndex(index) {
    const base = (index * 360) / cards.length;
    const desired = 270 - base;
    const normalized = desired + Math.round((offsetRef.current - desired) / 360) * 360;
    setRotation(normalized);
  }

  function moveOne(direction) {
    const currentCard = cards[closestCardIndex()];
    const currentSkillIndex = uniqueSkills.findIndex((skill) => skill.name === currentCard.name);
    const nextSkillIndex = (currentSkillIndex + direction + uniqueSkills.length) % uniqueSkills.length;
    const nextSkill = uniqueSkills[nextSkillIndex];
    const nextCardIndex = cards.findIndex((card) => card.name === nextSkill.name);

    pauseAndResume();
    snapToIndex(nextCardIndex);
  }

  function handlePointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = { x: event.clientX, rotation: offsetRef.current };
    setIsDragging(true);
    setIsPaused(true);
  }

  function handlePointerMove(event) {
    if (!dragRef.current) return;
    const delta = event.clientX - dragRef.current.x;
    const nextRotation = dragRef.current.rotation + delta * 0.22;
    dragRef.current.rotationAtPointer = nextRotation;
    setRotation(nextRotation);
  }

  function handlePointerUp(event) {
    if (!dragRef.current) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    const finalRotation = dragRef.current.rotationAtPointer ?? dragRef.current.rotation;
    dragRef.current = null;
    setIsDragging(false);
    snapToIndex(closestCardIndex(finalRotation));
    pauseAndResume();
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

  const selectedIndex = closestCardIndex();
  const selected = cards[selectedIndex];

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="py-20 sm:py-24 border-t border-ink-800/60 scroll-mt-16 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-[210px_minmax(0,1fr)]">
          <div className="w-full text-center lg:text-right">
            <p className="font-display text-3xl sm:text-4xl font-medium text-fog-500 leading-none">My</p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-paper-50 leading-none">
              Skillset
            </h2>
          </div>

          <div
            ref={wheelRef}
            role="region"
            aria-label="Draggable skill wheel"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="relative min-w-0 w-full outline-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ touchAction: "pan-y", userSelect: "none" }}
          >
            <div className="relative left-1/2 h-[210px] w-[min(86vw,650px)] -translate-x-1/2 sm:h-[260px]">
              {cards.map((skill, index) => {
                const base = (index * 360) / cards.length;
                const angle = ((base + rotation) % 360 + 360) % 360;
                const radians = (angle * Math.PI) / 180;
                const radiusX = Math.min(310, Math.max(145, wheelWidth * 0.48));
                const radiusY = wheelWidth < 500 ? 105 : 190;
                const x = Math.cos(radians) * radiusX;
                const y = Math.sin(radians) * radiusY;
                const cardRotation = angle + 90;
                const isTop = index === selectedIndex;
                const inView = angle >= 180 && angle <= 360;

                return (
                  <div
                    key={skill.cardKey}
                    aria-hidden="true"
                    className={`absolute left-1/2 top-[75%] flex h-[62px] w-[62px] items-center justify-center rounded-[14px] border border-black/5 bg-white text-[#171717] shadow-[0_10px_30px_rgba(15,23,42,0.16)] transition-[opacity,filter] duration-300 sm:h-[72px] sm:w-[72px] ${
                      isTop ? "scale-110 shadow-[0_14px_38px_rgba(139,92,246,0.28)]" : ""
                    } ${inView ? "opacity-100" : "opacity-0"}`}
                    style={{
                      transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${cardRotation}deg) scale(${isTop ? 1.1 : 1})`,
                    }}
                  >
                    {skill.icon ? (
                      <>
                        <span className="max-w-[52px] text-center text-[9px] font-semibold leading-tight text-neutral-700">
                          {skill.cardLabel || skill.name}
                        </span>
                        <img
                          src={logoUrl(skill.icon)}
                          alt=""
                          draggable="false"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                          className="absolute h-9 w-9 object-contain sm:h-10 sm:w-10"
                        />
                      </>
                    ) : (
                      <span className="max-w-[52px] text-center text-[10px] font-semibold leading-tight text-neutral-700">
                        {skill.cardLabel || skill.name}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="absolute right-[2%] top-0 hidden items-center gap-2 text-fog-500 sm:flex" aria-hidden="true">
              <span className="font-mono text-xs">drag me</span>
              <svg width="58" height="42" viewBox="0 0 58 42" fill="none">
                <path d="M55 36C43 12 24 8 6 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M11 11L5 20L15 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <div className="relative z-10 mt-6 flex flex-col items-center text-center">
              <div className="w-[min(280px,78vw)]">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-fog-500">{selected.category}</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-paper-50 sm:text-2xl">{selected.name}</h3>
                <p className="mx-auto mt-1 max-w-[280px] text-xs leading-relaxed text-fog-400 sm:text-sm">
                  {selected.description}
                </p>
              </div>

              <div className="mt-6">
              <button
                type="button"
                aria-label="Show next skill"
                onClick={() => moveOne(1)}
                className="skill-wheel-next flex h-[64px] w-[64px] items-center justify-center rounded-full text-white shadow-[0_12px_42px_rgba(147,51,234,0.32)] transition duration-200 hover:-translate-y-1 hover:scale-[1.03] active:translate-y-0 active:scale-[0.96] sm:h-[72px] sm:w-[72px]"
              >
                <ArrowRight size={26} strokeWidth={1.8} />
              </button>
              </div>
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
