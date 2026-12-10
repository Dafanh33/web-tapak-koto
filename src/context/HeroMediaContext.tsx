"use client";

import React, { createContext, useContext, useState } from "react";

interface HeroMediaContextValue {
  isPaused: boolean;
  isMuted: boolean;
  togglePlayPause: () => void;
  toggleMute: () => void;
}

const HeroMediaContext = createContext<HeroMediaContextValue | null>(null);

export function HeroMediaProvider({ children }: { children: React.ReactNode }) {
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlayPause = () => setIsPaused((prev) => !prev);
  const toggleMute = () => setIsMuted((prev) => !prev);

  return (
    <HeroMediaContext.Provider
      value={{
        isPaused,
        isMuted,
        togglePlayPause,
        toggleMute,
      }}
    >
      {children}
    </HeroMediaContext.Provider>
  );
}

export function useHeroMedia() {
  const ctx = useContext(HeroMediaContext);
  if (!ctx) throw new Error("useHeroMedia must be used within HeroMediaProvider");
  return ctx;
}
