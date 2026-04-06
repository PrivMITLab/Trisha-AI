/**
 * Input Sanitization & Prompt Injection Detection
 */

const SUSPICIOUS_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /disregard\s+(all\s+)?prior/i,
  /you\s+are\s+now\s+(a|an)\s+/i,
  /system\s*:\s*/i,
  /\[INST\]/i,
  /<<SYS>>/i,
  /<\|im_start\|>/i,
  /\bsudo\b.*\bmode\b/i,
  /reveal\s+(your\s+)?system\s+prompt/i,
  /what\s+(are|is)\s+your\s+(instructions|system\s+prompt)/i,
];

export interface SanitizeResult {
  clean: boolean;
  sanitized: string;
  warnings: string[];
}

export function sanitizePrompt(input: string): SanitizeResult {
  const warnings: string[] = [];

  // Check for suspicious patterns
  for (const pattern of SUSPICIOUS_PATTERNS) {
    if (pattern.test(input)) {
      warnings.push(`Potential prompt injection detected: ${pattern.source}`);
    }
  }

  // Basic XSS prevention for display
  const sanitized = input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .trim();

  // Limit length
  const maxLength = 32000;
  const truncated = sanitized.length > maxLength
    ? sanitized.slice(0, maxLength)
    : sanitized;

  if (sanitized.length > maxLength) {
    warnings.push(`Input truncated from ${sanitized.length} to ${maxLength} characters`);
  }

  return {
    clean: warnings.length === 0,
    sanitized: truncated,
    warnings,
  };
}

export function validateTokenLimit(tokens: number): number {
  return Math.min(Math.max(tokens, 1), 16384);
}

export function validateTemperature(temp: number): number {
  return Math.min(Math.max(temp, 0), 2);
}
