"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const blob = "https://sxzfpa6th8ee4c62.public.blob.vercel-storage.com";
const slides = [
  {
    video: `${blob}/Grilling_suya_with_fire_373dff52.mp4`,
    photo: "/images/beef-suya.jpg",
    alt: "Charcoal-grilled beef suya with golden masa, onions and tomatoes",
    badge: "House Favourite",
    title: "Charcoal Suya",
    detail: "Lamb, beef & chicken",
  },
  {
    video: `${blob}/Corn_grilling_on_grill_271cafae.mp4`,
    photo: "/images/roasted-corn-toppings.jpg",
    alt: "Golden roasted corn with charred grill marks",
    badge: "From the Grill",
    title: "Roasted Corn",
    detail: "Sweet, smoky & golden",
  },
  {
    video: `${blob}/Water_splashing_on_moving_fruits_5db48b9f.mp4`,
    photo: "/images/northern-drinks.jpg",
    alt: "Chilled bottles of zobo, fura and kunu aya with fresh fruit",
    badge: "Served Chilled",
    title: "Northern Drinks",
    detail: "Zobo, fura & kunu aya",
  },
];

export function HeroShowcase() {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const slide = slides[index];

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setPaused(motion.matches);
    updateMotion();
    motion.addEventListener("change", updateMotion);

    let inView = false;
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateVisibility();
    });
    observer.observe(frame.current!);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      motion.removeEventListener("change", updateMotion);
    };
  }, []);

  const select = useCallback((next: number) => {
    setReady(false);
    setFailed(false);
    setIndex(next);
  }, []);

  useEffect(() => {
    const player = video.current;
    if (!player || !visible || paused) return;
    if (failed) {
      // Leave the photo up for the duration of the missing clip.
      const timer = window.setTimeout(() => select((index + 1) % slides.length), 8000);
      return () => window.clearTimeout(timer);
    }
    let active = true;
    player.play().catch((error) => {
      if (!active) return;
      if (error.name === "NotAllowedError") setPaused(true);
      else setFailed(true);
    });
    return () => {
      active = false;
      player.pause();
    };
  }, [index, visible, paused, failed, select]);

  return (
    <div ref={frame} role="group" aria-label="Featured food and drinks"
      className="relative aspect-[4/4.3] overflow-hidden rounded-[2rem] border border-[#3d2e26] bg-[#1c1410] shadow-2xl">
      <Image
        src={slide.photo}
        alt={slide.alt}
        fill
        preload={index === 0}
        sizes="(max-width: 1024px) 100vw, 42vw"
        className="object-cover"
      />
      <video
        key={slide.video}
        ref={video}
        src={slide.video}
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        onPlaying={() => setReady(true)}
        onEnded={() => select((index + 1) % slides.length)}
        onError={() => setFailed(true)}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-500 ${ready && !failed ? "opacity-100" : "opacity-0"}`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120d0a]/90 via-transparent to-[#120d0a]/15" />

      <button type="button" aria-label={paused ? "Play featured videos" : "Pause featured videos"}
        onClick={() => setPaused(!paused)}
        className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur-sm hover:bg-black/80">
        {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
      </button>
      <div className="absolute bottom-5 left-5 right-3 flex items-end justify-between gap-1">
        <div>
          <span className="inline-block rounded-full bg-[#b91c2e] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
            {slide.badge}
          </span>
          <p className="mt-1.5 font-display text-xl font-semibold text-white">{slide.title}</p>
          <p className="text-xs text-[#e0d2c2]">{slide.detail}</p>
        </div>
        <div className="flex">
          {slides.map((item, i) => (
            <button type="button" key={item.video} aria-label={`Show ${item.title}`}
              aria-pressed={index === i} onClick={() => { if (index !== i) select(i); }}
              className="grid h-10 w-7 place-items-center rounded-full sm:w-8">
              <span className={`h-2 rounded-full ${index === i ? "w-5 bg-[#dfa447]" : "w-2 bg-white/75"}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
