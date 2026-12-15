import { ZxcvbnFactory, type ZxcvbnResult } from "@zxcvbn-ts/core";
import * as zxcvbnCommonPackage from "@zxcvbn-ts/language-common";
import * as zxcvbnEnPackage from "@zxcvbn-ts/language-en";

let zxcvbnInstance: ZxcvbnFactory | null = null;

function getZxcvbn(): ZxcvbnFactory {
  if (!zxcvbnInstance) {
    zxcvbnInstance = new ZxcvbnFactory({
      translations: zxcvbnEnPackage.translations,
      graphs: zxcvbnCommonPackage.adjacencyGraphs,
      dictionary: {
        ...zxcvbnCommonPackage.dictionary,
        ...zxcvbnEnPackage.dictionary,
      },
    });
  }
  return zxcvbnInstance;
}

export type StrengthLevel =
  | "Very Weak"
  | "Weak"
  | "Moderate"
  | "Strong"
  | "Very Strong";

export type StrengthTone = "red" | "yellow" | "green";

export interface ChecklistItem {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  explanation: string;
}

export interface PatternWarning {
  type:
    | "dictionary"
    | "common-password"
    | "substitution"
    | "spatial"
    | "sequence"
    | "repeat"
    | "date"
    | "short";
  title: string;
  detail: string;
  severity: "high" | "medium";
}

export interface CrackingEstimate {
  scenario: string;
  display: string;
  assumptions: string;
}

export interface PasswordAnalysis {
  hasInput: boolean;
  length: number;
  score: number; // 0..100
  zxcvbnScore: 0 | 1 | 2 | 3 | 4;
  level: StrengthLevel;
  tone: StrengthTone;
  entropyBits: number;
  charsetBreakdown: {
    lowercase: number;
    uppercase: number;
    numbers: number;
    symbols: number;
    uniqueChars: number;
  };
  flags: {
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumbers: boolean;
    hasSymbols: boolean;
    hasRepeatedChars: boolean;
    hasSequentialPattern: boolean;
    hasCommonPassword: boolean;
    hasDictionaryWord: boolean;
    hasSubstitution: boolean;
    hasKeyboardPattern: boolean;
    hasDatePattern: boolean;
  };
  checklist: ChecklistItem[];
  patterns: PatternWarning[];
  weaknesses: string[];
  recommendations: string[];
  crackingEstimates: CrackingEstimate[];
  crackingCaveat: string;
}

const EMPTY_ANALYSIS: PasswordAnalysis = {
  hasInput: false,
  length: 0,
  score: 0,
  zxcvbnScore: 0,
  level: "Very Weak",
  tone: "red",
  entropyBits: 0,
  charsetBreakdown: {
    lowercase: 0,
    uppercase: 0,
    numbers: 0,
    symbols: 0,
    uniqueChars: 0,
  },
  flags: {
    hasUppercase: false,
    hasLowercase: false,
    hasNumbers: false,
    hasSymbols: false,
    hasRepeatedChars: false,
    hasSequentialPattern: false,
    hasCommonPassword: false,
    hasDictionaryWord: false,
    hasSubstitution: false,
    hasKeyboardPattern: false,
    hasDatePattern: false,
  },
  checklist: [
    {
      id: "length",
      label: "At least 12–16 characters",
      status: "fail",
      explanation: "Longer passwords exponentially increase search space.",
    },
    {
      id: "diversity",
      label: "Varied character types",
      status: "fail",
      explanation: "Combine uppercase, lowercase, numbers, and symbols—or use a multi-word passphrase.",
    },
    {
      id: "unpredictable",
      label: "No common words or leaked passwords",
      status: "fail",
      explanation: "Attackers test common password lists and dictionary variants first.",
    },
    {
      id: "patterns",
      label: "Free of keyboard, sequential, or repeated patterns",
      status: "fail",
      explanation: "Patterns like 'qwerty', '1234', or 'aaaa' dramatically reduce effective entropy.",
    },
  ],
  patterns: [],
  weaknesses: [],
  recommendations: [
    "Enter a password or passphrase above to run a 100% local security analysis.",
  ],
  crackingEstimates: [],
  crackingCaveat:
    "Cracking-time figures are educational approximations only—not guarantees. Actual resistance depends on the service's hashing algorithm (e.g., Argon2id vs. fast SHA-1), rate-limiting, MFA, and attacker hardware.",
};

function mapScoreToLevel(zScore: 0 | 1 | 2 | 3 | 4): {
  level: StrengthLevel;
  tone: StrengthTone;
} {
  switch (zScore) {
    case 0:
      return { level: "Very Weak", tone: "red" };
    case 1:
      return { level: "Weak", tone: "red" };
    case 2:
      return { level: "Moderate", tone: "yellow" };
    case 3:
      return { level: "Strong", tone: "green" };
    case 4:
      return { level: "Very Strong", tone: "green" };
  }
}

/**
 * Calibrate a 0..100 score that aligns cleanly with zxcvbn's 0..4 bands
 * while preserving smooth granularity from effective guess log10.
 */
function computeScore100(result: ZxcvbnResult, length: number): number {
  const log10 = result.guessesLog10;
  const bandRanges: Record<0 | 1 | 2 | 3 | 4, [number, number]> = {
    0: [2, 19],
    1: [20, 39],
    2: [40, 59],
    3: [60, 79],
    4: [80, 100],
  };

  const [minBand, maxBand] = bandRanges[result.score];

  // Smooth interpolation within the zxcvbn band using log10 guesses
  const bandLogBounds: Record<0 | 1 | 2 | 3 | 4, [number, number]> = {
    0: [0, 3.2],
    1: [3.2, 6.2],
    2: [6.2, 8.2],
    3: [8.2, 10.5],
    4: [10.5, 16.5],
  };

  const [minLog, maxLog] = bandLogBounds[result.score];
  const t = Math.max(0, Math.min(1, (log10 - minLog) / (maxLog - minLog)));
  let score = Math.round(minBand + t * (maxBand - minBand));

  // Penalize very short inputs even if unusual symbols appear
  if (length < 6) {
    score = Math.min(score, 18);
  } else if (length < 8) {
    score = Math.min(score, 36);
  }

  return Math.max(1, Math.min(100, score));
}

export function analyzePassword(password: string): PasswordAnalysis {
  if (!password) {
    return EMPTY_ANALYSIS;
  }

  // Evaluate locally via @zxcvbn-ts/core
  const result = getZxcvbn().check(password);
  const length = password.length;

  let lowercase = 0;
  let uppercase = 0;
  let numbers = 0;
  let symbols = 0;
  const uniqueSet = new Set<string>();

  for (const ch of password) {
    uniqueSet.add(ch);
    if (/[a-z]/.test(ch)) lowercase++;
    else if (/[A-Z]/.test(ch)) uppercase++;
    else if (/[0-9]/.test(ch)) numbers++;
    else symbols++;
  }

  const hasUppercase = uppercase > 0;
  const hasLowercase = lowercase > 0;
  const hasNumbers = numbers > 0;
  const hasSymbols = symbols > 0;

  let hasRepeatedChars = /(.)\1{2,}/.test(password);
  let hasSequentialPattern = false;
  let hasCommonPassword = false;
  let hasDictionaryWord = false;
  let hasSubstitution = false;
  let hasKeyboardPattern = false;
  let hasDatePattern = false;

  const patterns: PatternWarning[] = [];
  const seenPatternTypes = new Set<string>();

  const pushPattern = (warning: PatternWarning) => {
    if (!seenPatternTypes.has(warning.type)) {
      seenPatternTypes.add(warning.type);
      patterns.push(warning);
    }
  };

  if (length < 12) {
    pushPattern({
      type: "short",
      title: length < 8 ? "Critically Short Length" : "Below Recommended Length",
      detail:
        length < 8
          ? "Passwords under 8 characters can often be exhausted rapidly in offline attacks."
          : "Aim for at least 12–16 characters (or 4+ random words in a passphrase).",
      severity: length < 8 ? "high" : "medium",
    });
  }

  for (const match of result.sequence) {
    if (match.pattern === "dictionary") {
      const dictName = match.dictionaryName || "";
      if (dictName.includes("password")) {
        hasCommonPassword = true;
        pushPattern({
          type: "common-password",
          title: "Common / Exposed Password Pattern",
          detail:
            "Matches a frequently used password list. Automated cracking tools try these within milliseconds.",
          severity: "high",
        });
      } else {
        hasDictionaryWord = true;
        pushPattern({
          type: "dictionary",
          title: "Predictable Dictionary Word or Name",
          detail:
            "Contains a recognizable dictionary word or common name. Attackers test wordlists before brute force.",
          severity: "medium",
        });
      }
      if (match.l33t) {
        hasSubstitution = true;
        pushPattern({
          type: "substitution",
          title: "Predictable Character Substitution (Leetspeak)",
          detail:
            "Substitutions like '@' for 'a' or '0' for 'o' are standard rules in modern cracking dictionaries.",
          severity: "high",
        });
      }
    } else if (match.pattern === "spatial") {
      hasKeyboardPattern = true;
      pushPattern({
        type: "spatial",
        title: "Keyboard Spatial Walk",
        detail:
          "Follows adjacent keys on a keyboard (such as 'qwerty' or 'asdf'), making it easy to guess.",
        severity: "high",
      });
    } else if (match.pattern === "sequence") {
      hasSequentialPattern = true;
      pushPattern({
        type: "sequence",
        title: "Sequential Character Pattern",
        detail:
          "Contains predictable sequences (like 'abc' or '1234') that attackers prioritize.",
        severity: "high",
      });
    } else if (match.pattern === "repeat") {
      hasRepeatedChars = true;
      pushPattern({
        type: "repeat",
        title: "Repeated Character Run",
        detail:
          "Repeating characters or blocks reduce effective unpredictability.",
        severity: "medium",
      });
    } else if (match.pattern === "date") {
      hasDatePattern = true;
      pushPattern({
        type: "date",
        title: "Date or Year Pattern",
        detail:
          "Dates and years are heavily targeted in credential-stuffing and rule-based attacks.",
        severity: "medium",
      });
    }
  }

  if (hasRepeatedChars && !seenPatternTypes.has("repeat")) {
    pushPattern({
      type: "repeat",
      title: "Repeated Character Run",
      detail: "Contains three or more identical consecutive characters.",
      severity: "medium",
    });
  }

  // Supplemental keyboard-row check when zxcvbn prioritizes a dictionary hit over spatial
  const lowerPw = password.toLowerCase();
  const qwertyWalks = ["qwerty", "asdfgh", "zxcvbn", "qazwsx", "1qaz2wsx", "poiuyt"];
  if (!hasKeyboardPattern && qwertyWalks.some((walk) => lowerPw.includes(walk))) {
    hasKeyboardPattern = true;
    pushPattern({
      type: "spatial",
      title: "Keyboard Spatial Walk",
      detail:
        "Follows adjacent keys on a keyboard (such as 'qwerty' or 'asdf'), making it easy to guess.",
      severity: "high",
    });
  }

  const score = computeScore100(result, length);
  const { level, tone } = mapScoreToLevel(result.score);
  const entropyBits = Math.round(result.guessesLog10 * Math.log2(10) * 10) / 10;

  const charClassCount = [
    hasUppercase,
    hasLowercase,
    hasNumbers,
    hasSymbols,
  ].filter(Boolean).length;

  const checklist: ChecklistItem[] = [
    {
      id: "length",
      label:
        length >= 16
          ? "Strong length (16+ characters)"
          : length >= 12
          ? "Good baseline length (12+ characters)"
          : "Length below 12 characters",
      status: length >= 12 ? "pass" : length >= 8 ? "warn" : "fail",
      explanation:
        length >= 16
          ? "Excellent length significantly raises brute-force cost."
          : length >= 12
          ? "Meets modern minimum length guidance; 16+ characters is even stronger."
          : "Increase to at least 12–16 characters to resist modern GPU cracking.",
    },
    {
      id: "diversity",
      label: "Character diversity & unpredictability",
      status:
        charClassCount >= 3 && uniqueSet.size >= 8
          ? "pass"
          : charClassCount >= 2 && length >= 14
          ? "warn"
          : "fail",
      explanation:
        charClassCount >= 3
          ? `Uses ${charClassCount} character types with ${uniqueSet.size} unique characters.`
          : "Mix uppercase, lowercase, numbers, and symbols—or use a longer random passphrase.",
    },
    {
      id: "common",
      label: "No common passwords or leetspeak words",
      status:
        !hasCommonPassword && !hasSubstitution
          ? !hasDictionaryWord
            ? "pass"
            : "warn"
          : "fail",
      explanation:
        hasCommonPassword || hasSubstitution
          ? "Detected a common password or predictable letter-to-symbol substitution."
          : hasDictionaryWord
          ? "Contains a dictionary word; ensure at least 4+ unrelated random words if using a passphrase."
          : "Not flagged against common password lists or predictable substitutions.",
    },
    {
      id: "patterns",
      label: "No keyboard, sequential, date, or repeat patterns",
      status:
        !hasKeyboardPattern &&
        !hasSequentialPattern &&
        !hasRepeatedChars &&
        !hasDatePattern
          ? "pass"
          : "fail",
      explanation:
        !hasKeyboardPattern &&
        !hasSequentialPattern &&
        !hasRepeatedChars &&
        !hasDatePattern
          ? "No structural keyboard walks, sequences, dates, or repeats detected."
          : "Eliminate keyboard patterns, sequences, dates, and repeated runs.",
    },
    {
      id: "entropy",
      label: "High effective resistance score",
      status:
        result.score >= 3 ? "pass" : result.score === 2 ? "warn" : "fail",
      explanation: `Estimated ~${entropyBits} bits of effective search resistance under pattern-aware analysis.`,
    },
  ];

  const weaknesses: string[] = patterns.map((p) => `${p.title}: ${p.detail}`);
  if (uniqueSet.size <= Math.max(3, Math.floor(length * 0.4)) && length >= 6) {
    weaknesses.push(
      "Low character uniqueness: too many characters are reused within the password."
    );
  }
  if (charClassCount < 3 && length < 16) {
    weaknesses.push(
      "Limited character set without compensating passphrase length."
    );
  }

  const recommendations: string[] = [];
  if (result.feedback.warning) {
    recommendations.push(result.feedback.warning);
  }
  for (const s of result.feedback.suggestions) {
    if (!recommendations.includes(s)) {
      recommendations.push(s);
    }
  }
  if (length < 14) {
    recommendations.push(
      "Extend length to at least 14–16 characters or switch to a 4–5 word cryptographically random passphrase."
    );
  }
  if (hasSubstitution) {
    recommendations.push(
      "Avoid predictable substitutions (e.g., '@' for 'a', '3' for 'e'); use genuinely random characters instead."
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Strong structure detected. Keep this password unique to one account, store it in a reputable password manager, and enable two-factor authentication (2FA)."
    );
  }

  const times = result.crackTimes;
  const crackingEstimates: CrackingEstimate[] = [
    {
      scenario: "Online Rate-Limited Login",
      display: String(times.onlineThrottlingXPerHour.display),
      assumptions: "Assumes ~100 guesses/hour blocked by account lockouts or MFA.",
    },
    {
      scenario: "Online Unthrottled Endpoint",
      display: String(times.onlineNoThrottlingXPerSecond.display),
      assumptions: "Assumes ~10 guesses/second without rate-limiting protections.",
    },
    {
      scenario: "Offline Slow Hash (bcrypt / Argon2)",
      display: String(times.offlineSlowHashingXPerSecond.display),
      assumptions: "Assumes ~10,000 guesses/second against a stolen slow hash.",
    },
    {
      scenario: "Offline Fast Hash (GPU Rig)",
      display: String(times.offlineFastHashingXPerSecond.display),
      assumptions:
        "Assumes ~10 billion guesses/second against a weak/unsalted stolen hash.",
    },
  ];

  return {
    hasInput: true,
    length,
    score,
    zxcvbnScore: result.score,
    level,
    tone,
    entropyBits,
    charsetBreakdown: {
      lowercase,
      uppercase,
      numbers,
      symbols,
      uniqueChars: uniqueSet.size,
    },
    flags: {
      hasUppercase,
      hasLowercase,
      hasNumbers,
      hasSymbols,
      hasRepeatedChars,
      hasSequentialPattern,
      hasCommonPassword,
      hasDictionaryWord,
      hasSubstitution,
      hasKeyboardPattern,
      hasDatePattern,
    },
    checklist,
    patterns,
    weaknesses,
    recommendations,
    crackingEstimates,
    crackingCaveat:
      "Educational approximation only—never a security guarantee. Real-world cracking speed varies widely based on hashing algorithm (e.g., Argon2id vs. legacy hashes), salt usage, attacker GPU clusters, rate-limiting, and credential leaks.",
  };
}
