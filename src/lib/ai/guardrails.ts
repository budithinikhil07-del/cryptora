export const OFF_TOPIC_REFUSAL =
  "I'm CRYPTORA AI, your password-security learning assistant. I can help with passwords and password protection. Try asking me something about password security.";

export const UNSAFE_REQUEST_REFUSAL =
  "I'm CRYPTORA AI, your password-security learning assistant. I can't help with password attacks, credential theft, or bypassing security—only defensive password hygiene and account protection.";

export const SENSITIVE_INPUT_WARNING =
  "Please never share your real password or account credentials with CRYPTORA AI. Use the local Password Strength Checker on this site instead—it runs 100% in your browser without sending your password anywhere.";

const ATTACK_OR_BYPASS_PATTERNS: RegExp[] = [
  /\b(crack|bruteforce|brute\s*force|hashcat|john\s*the\s*ripper|hydra|medusa)\b/i,
  /\b(steal|phish|keylog|dump\s*hashes|credential\s*harvest|bypass\s*(2fa|mfa|login|auth|password))\b/i,
  /\b(hack\s+(into|an?\s+account|someone|wifi|instagram|facebook|gmail))\b/i,
  /\b(sql\s*injection|xss|ransomware|malware|exploit|metasploit|reverse\s*shell)\b/i,
];

const ALLOWED_TOPIC_PATTERNS: RegExp[] = [
  /\b(password|passphrase|passcode|pin|credential|login|account\s*security)\b/i,
  /\b(strength|strong|weak|entropy|length|complexity|character|symbol|uppercase|lowercase)\b/i,
  /\b(breach|leaked|pwned|hibp|have\s*i\s*been\s*pwned|k-?anonymity|sha-?1|hash(ing|ed)?)\b/i,
  /\b(2fa|mfa|two[-\s]*factor|multi[-\s]*factor|authenticator|totp|passkey|fido2|webauthn|security\s*key|yubikey)\b/i,
  /\b(password\s*manager|vault|bitwarden|1password|keepass|autofill|reuse|reusing|stuffing)\b/i,
  /\b(dictionary|leetspeak|l33t|keyboard\s*pattern|qwerty|sequential|repeated|personal\s*info)\b/i,
  /\b(cryptora|generator|checker|comparison|report|privacy|local|offline)\b/i,
  /\b(argon2|bcrypt|scrypt|pbkdf2|salt(ed)?|rainbow\s*table)\b/i,
  /\b(hello|hi|hey|help|what\s+can\s+you\s+do|who\s+are\s+you)\b/i,
];

const POTENTIAL_SECRET_SHARE_PATTERNS: RegExp[] = [
  /\bmy\s+(real\s+|actual\s+|current\s+)?password\s+(is|are)\b/i,
  /\b(check|rate|test)\s+this\s+password\s*[:=]/i,
  /\bpassword\s*[:=]\s*\S+/i,
];

export interface GuardrailDecision {
  allowed: boolean;
  reason?: "off-topic" | "unsafe" | "sensitive-input";
  cannedReply?: string;
}

export function evaluatePromptGuardrails(rawMessage: string): GuardrailDecision {
  const message = rawMessage.trim();

  if (!message) {
    return {
      allowed: false,
      reason: "off-topic",
      cannedReply: OFF_TOPIC_REFUSAL,
    };
  }

  for (const pattern of ATTACK_OR_BYPASS_PATTERNS) {
    if (pattern.test(message)) {
      return {
        allowed: false,
        reason: "unsafe",
        cannedReply: UNSAFE_REQUEST_REFUSAL,
      };
    }
  }

  for (const pattern of POTENTIAL_SECRET_SHARE_PATTERNS) {
    if (pattern.test(message)) {
      return {
        allowed: false,
        reason: "sensitive-input",
        cannedReply: SENSITIVE_INPUT_WARNING,
      };
    }
  }

  const isRelevant = ALLOWED_TOPIC_PATTERNS.some((pattern) =>
    pattern.test(message)
  );

  if (!isRelevant) {
    return {
      allowed: false,
      reason: "off-topic",
      cannedReply: OFF_TOPIC_REFUSAL,
    };
  }

  return { allowed: true };
}
