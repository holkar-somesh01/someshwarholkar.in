"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

interface ElevatorCallButtonProps {
  readonly className?: string;
}

/**
 * Interactive physical bronze elevator call plate with illuminated purple UP
 * button. Clicking smoothly returns to the Hero section (respects
 * prefers-reduced-motion) and resets active state once top is reached.
 */
export function ElevatorCallButton({
  className = "",
}: ElevatorCallButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleClick = useCallback(() => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    setIsPressed(true);
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });

    resetTimerRef.current = window.setTimeout(() => {
      setIsPressed(false);
      resetTimerRef.current = null;
    }, reduced ? 120 : 900);
  }, []);

  return (
    <button
      type="button"
      onClick={handleClick}
      data-pressed={isPressed}
      aria-label="Back to top — return to Hero section"
      title="Back to top"
      className={`elevator-call-btn group relative block min-h-[44px] min-w-[44px] cursor-pointer rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400 ${className}`}
    >
      {/* Ambient violet glow intensified on hover/active */}
      <span
        aria-hidden="true"
        className="elevator-call-glow pointer-events-none absolute inset-[28%_10%_24%_10%] rounded-full"
      />
      <Image
        src="/images/footer/elevator-back-to-top.webp"
        alt="Back to top elevator button"
        width={320}
        height={640}
        loading="lazy"
        sizes="(max-width: 1023px) 92px, 8vw"
        className="relative z-10 h-auto w-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
      />
    </button>
  );
}
