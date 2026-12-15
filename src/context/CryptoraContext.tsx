"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  type CryptoraSettings,
} from "@/lib/settings";
import { playUiSound, type SoundCue } from "@/lib/sound";

interface CryptoraContextValue {
  settings: CryptoraSettings;
  hydrated: boolean;
  updateSetting: <K extends keyof CryptoraSettings>(
    key: K,
    value: CryptoraSettings[K]
  ) => void;
  resetPreferences: () => void;
  playSound: (cue: SoundCue) => void;
  clearSignal: number;
  triggerGlobalClear: () => void;
  reducedMotionActive: boolean;
}

const CryptoraContext = createContext<CryptoraContextValue | null>(null);

export function CryptoraProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<CryptoraSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const [systemPrefersReduced, setSystemPrefersReduced] = useState(false);
  const [clearSignal, setClearSignal] = useState(0);

  useEffect(() => {
    const loaded = loadSettings();
    setSettings(loaded);
    setHydrated(true);

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemPrefersReduced(media.matches);
    const onChange = (e: MediaQueryListEvent) =>
      setSystemPrefersReduced(e.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.setAttribute("data-theme", settings.theme);
    root.setAttribute(
      "data-motion",
      settings.motion === "reduced"
        ? "reduced"
        : settings.motion === "full"
        ? "full"
        : systemPrefersReduced
        ? "reduced"
        : "full"
    );
    root.setAttribute("data-readable", settings.readableText ? "true" : "false");
    saveSettings(settings);
  }, [settings, hydrated, systemPrefersReduced]);

  const updateSetting = useCallback(
    <K extends keyof CryptoraSettings>(key: K, value: CryptoraSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetPreferences = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS, onboardingCompleted: true });
  }, []);

  const playSound = useCallback(
    (cue: SoundCue) => {
      playUiSound(cue, settings.soundEnabled);
    },
    [settings.soundEnabled]
  );

  const triggerGlobalClear = useCallback(() => {
    setClearSignal((n) => n + 1);
    playUiSound("clear", settings.soundEnabled);
  }, [settings.soundEnabled]);

  const reducedMotionActive =
    settings.motion === "reduced" ||
    (settings.motion === "system" && systemPrefersReduced);

  const value = useMemo(
    () => ({
      settings,
      hydrated,
      updateSetting,
      resetPreferences,
      playSound,
      clearSignal,
      triggerGlobalClear,
      reducedMotionActive,
    }),
    [
      settings,
      hydrated,
      updateSetting,
      resetPreferences,
      playSound,
      clearSignal,
      triggerGlobalClear,
      reducedMotionActive,
    ]
  );

  return (
    <CryptoraContext.Provider value={value}>
      {children}
    </CryptoraContext.Provider>
  );
}

export function useCryptora(): CryptoraContextValue {
  const ctx = useContext(CryptoraContext);
  if (!ctx) {
    throw new Error("useCryptora must be used inside CryptoraProvider");
  }
  return ctx;
}
