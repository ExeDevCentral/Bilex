import type { ParagraphPair } from '../types';

const ROMAN_MAP: ReadonlyArray<readonly [number, string]> = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/**
 * Converts a positive integer into its classical Roman numeral representation
 * for codex folio headers. Falls back to 'I' for values <= 0.
 */
export function toRomanNumeral(num: number): string {
  if (!Number.isFinite(num) || num <= 0) {
    return 'I';
  }
  let res = '';
  let n = Math.floor(num);
  for (const [val, sym] of ROMAN_MAP) {
    while (n >= val) {
      res += sym;
      n -= val;
    }
  }
  return res || 'I';
}

/**
 * Escapes all RegExp metacharacters so arbitrary user search queries never throw.
 */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Counts case-insensitive occurrences of a query across both original and translated paragraphs.
 */
export function countSearchMatches(pairs: readonly ParagraphPair[], query: string): number {
  const trimmed = query.trim();
  if (!trimmed || pairs.length === 0) {
    return 0;
  }

  const pattern = new RegExp(escapeRegExp(trimmed), 'gi');
  return pairs.reduce((acc, pair) => {
    const origMatches = (pair.original.match(pattern) || []).length;
    const transMatches = ((pair.translated || '').match(pattern) || []).length;
    return acc + origMatches + transMatches;
  }, 0);
}

/**
 * Formats a byte size into a concise human-readable label (B, KB, MB).
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Computes the next stanza index when stepping through the codex with keyboard navigation.
 */
export function getNextParagraphIndex(
  currentIndex: number,
  total: number,
  direction: 'next' | 'prev'
): number {
  if (total <= 0) return -1;
  if (currentIndex < 0) {
    return direction === 'next' ? 0 : total - 1;
  }
  if (direction === 'next') {
    return Math.min(total - 1, currentIndex + 1);
  }
  return Math.max(0, currentIndex - 1);
}

/**
 * Computes reading progress percentage (0..100) from the active stanza index.
 */
export function calculateReadingProgress(activeIndex: number, total: number): number {
  if (total <= 0 || activeIndex < 0) return 0;
  const clamped = Math.min(total - 1, activeIndex);
  return Math.round(((clamped + 1) / total) * 100);
}
