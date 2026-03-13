import bcrypt from "bcryptjs";

// Cost factor: 12 is OWASP-recommended minimum for bcrypt in 2024+
// Increase to 13 or 14 before production if hardware allows
const BCRYPT_ROUNDS = 12;

// Password complexity rules (enforced server-side — always validate server-side)
const PASSWORD_MIN_LENGTH = 10;
const PASSWORD_RULES = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;

export type PasswordValidationResult =
  | { valid: true }
  | { valid: false; reason: string };

export function validatePasswordStrength(password: string): PasswordValidationResult {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      valid: false,
      reason: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
    };
  }
  if (!PASSWORD_RULES.test(password)) {
    return {
      valid: false,
      reason: "Password must contain uppercase letters, lowercase letters, and numbers.",
    };
  }
  return { valid: true };
}

export async function hashPassword(plaintext: string): Promise<string> {
  return bcrypt.hash(plaintext, BCRYPT_ROUNDS);
}

export async function verifyPassword(
  plaintext: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plaintext, hash);
}
