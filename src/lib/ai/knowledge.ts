interface KnowledgeEntry {
  keywords: RegExp[];
  reply: string;
}

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    keywords: [/\b(who\s+are\s+you|what\s+can\s+you\s+do|hello|hi|hey|help)\b/i],
    reply:
      "I'm CRYPTORA AI, your password-security learning assistant. Ask me about creating strong passwords, passphrases, password managers, two-factor authentication, data breaches, or how Cryptora analyzes strength privately on your device.",
  },
  {
    keywords: [/\b(what\s+makes\s+a?\s*password\s+strong|strong\s+password|length|entropy)\b/i],
    reply:
      "A strong password combines high length (at least 14–16 characters) with genuine unpredictability. Length matters more than clever substitutions like '@' for 'a'. Use a unique, randomly generated password or a 4–6 word random passphrase for every account so no single breach exposes your other logins.",
  },
  {
    keywords: [/\b(password\s*manager|vault|bitwarden|1password|keepass)\b/i],
    reply:
      "A password manager creates and securely stores a unique, random password for every website, so you only need to memorize one strong master passphrase. It also prevents phishing mistakes by refusing to autofill on lookalike domains and eliminates the risk of password reuse across accounts.",
  },
  {
    keywords: [/\b(2fa|mfa|two[-\s]*factor|multi[-\s]*factor|authenticator|passkey|totp)\b/i],
    reply:
      "Two-factor authentication (2FA) requires a second proof of identity alongside your password—such as an authenticator app code or a hardware security key. Even if attackers steal your password in a breach, 2FA usually blocks them from signing in. Prefer app-based codes or security keys over SMS.",
  },
  {
    keywords: [/\b(breach|pwned|hibp|k-?anonymity|leaked|credential\s*stuffing)\b/i],
    reply:
      "Password breaches happen when attackers steal user databases from a breached website. They then test those leaked email-and-password pairs on other sites—an attack called credential stuffing. Cryptora's Breach Checker hashes your input locally and sends only the first 5 SHA-1 characters so your password stays private.",
  },
  {
    keywords: [/\b(passphrase|words|memorable)\b/i],
    reply:
      "A passphrase strings together four or more unrelated, randomly chosen words—for example, four or five random dictionary words separated by dashes. Because it is long and unpredictable, a true random passphrase is much harder to crack than a short password with symbols, yet easier to type when needed.",
  },
  {
    keywords: [/\b(reuse|reusing|same\s+password)\b/i],
    reply:
      "Reusing one password across websites creates a domino effect: if one minor site suffers a data breach, automated tools immediately try that exact password on your email, banking, and cloud accounts. Always give every account its own unique password.",
  },
  {
    keywords: [/\b(leetspeak|l33t|substitution|keyboard|qwerty|pattern|personal|birthday|name)\b/i],
    reply:
      "Attackers know common human habits—like replacing 'a' with '@', walking across keyboard rows ('qwerty'), or adding birth years to a name. Modern cracking tools test those patterns automatically in seconds. True randomness or unrelated passphrase words defeat these predictable rules.",
  },
  {
    keywords: [/\b(cryptora|privacy|local|offline|how\s+does\s+this\s+work)\b/i],
    reply:
      "Cryptora runs password strength analysis, comparison, generation, and PDF reporting locally inside your browser—your password is never stored or sent to any server. For breach lookups, only a 5-character SHA-1 hash prefix leaves your device via Have I Been Pwned's k-anonymity API.",
  },
  {
    keywords: [/\b(argon2|bcrypt|scrypt|pbkdf2|hash|salt)\b/i],
    reply:
      "Websites should store passwords using slow, salted cryptographic hashes like Argon2id or bcrypt—never plaintext. A unique salt blocks precomputed lookup tables, while deliberate slowness makes offline guessing vastly more expensive for attackers.",
  },
];

export function getPlaceholderEducationalReply(message: string): string {
  for (const entry of KNOWLEDGE_BASE) {
    if (entry.keywords.some((re) => re.test(message))) {
      return entry.reply;
    }
  }

  return "Great password-security question. As a core rule, use a unique 14+ character random password or 5-word passphrase for every account, store it in a trusted password manager, and turn on two-factor authentication. Ask me about passphrases, 2FA, breaches, or password managers for specifics!";
}
