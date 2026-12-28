const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BLOCKED_FRAGMENTS = [
  "example.com",
  "example.org",
  "mailinator.com",
  "guerrillamail",
  "10minutemail",
  "tempmail",
  "trashmail",
  "yopmail",
];

const BLOCKED_TOKENS = ["fake", "asdf"];

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isBlockedEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  if (!EMAIL_PATTERN.test(normalized)) return true;

  const [local, domain] = normalized.split("@");
  if (!local || !domain) return true;
  if (normalized.startsWith("test@") || local === "test") return true;
  if (BLOCKED_FRAGMENTS.some((fragment) => normalized.includes(fragment))) {
    return true;
  }
  if (BLOCKED_TOKENS.some((token) => local.includes(token) || domain.includes(token))) {
    return true;
  }
  return false;
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function asTrimmedString(value: unknown, max = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function asOptionalNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
