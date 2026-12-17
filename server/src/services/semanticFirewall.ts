// Conservative cloud policy: only the explicitly submitted current prompt.
// This pattern filter is not a general-purpose PII detector.
export function cloudPrompt(prompt: string): string {
  return prompt.slice(0,12000)
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[EMAIL]')
    .replace(/\b(?:\d[ -]?){9,19}\b/g,'[NUMBER]')
    .replace(/\b(?:sk|pk|ghp|gho|github_pat)[_-][A-Za-z0-9_-]{12,}\b/gi,'[SECRET]');
}
