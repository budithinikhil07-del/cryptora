export type ThemeMode = "dark" | "light";
export type MotionMode = "system" | "reduced" | "full";
export type DefaultVisibilityMode = "hidden" | "first-letter";

export interface CryptoraSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  motion: MotionMode;
  readableText: boolean;
  defaultVisibility: DefaultVisibilityMode;
  aiShortMode: boolean;
  onboardingCompleted: boolean;
}

export const DEFAULT_SETTINGS: CryptoraSettings = {
  theme: "dark",
  soundEnabled: false, // Restrained default: opt-in subtle cues, clear mute control
  motion: "system",
  readableText: false,
  defaultVisibility: "hidden",
  aiShortMode: true,
  onboardingCompleted: false,
};

const STORAGE_KEY = "cryptora_preferences_v1";

/**
 * Reads ONLY non-sensitive UI preferences from localStorage.
 * Passwords, hashes, and analysis inputs are NEVER persisted.
 */
export function loadSettings(): CryptoraSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<CryptoraSettings>;
    return {
      theme: parsed.theme === "light" ? "light" : "dark",
      soundEnabled: Boolean(parsed.soundEnabled),
      motion:
        parsed.motion === "reduced" || parsed.motion === "full"
          ? parsed.motion
          : "system",
      readableText: Boolean(parsed.readableText),
      defaultVisibility:
        parsed.defaultVisibility === "first-letter" ? "first-letter" : "hidden",
      aiShortMode: parsed.aiShortMode === undefined ? true : Boolean(parsed.aiShortMode),
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: CryptoraSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Graceful no-op if storage is restricted (e.g. private browsing quota)
  }
}
