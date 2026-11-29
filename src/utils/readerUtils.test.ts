import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { ParagraphPair } from '../types/index.ts';
import {
  toRomanNumeral,
  escapeRegExp,
  countSearchMatches,
  formatFileSize,
  getNextParagraphIndex,
  calculateReadingProgress,
} from './readerUtils.ts';

function makePair(id: string, original: string, translated = ''): ParagraphPair {
  return {
    id,
    pageNumber: 1,
    original,
    translated,
    status: 'done',
  };
}

describe('readerUtils', () => {
  it('converts positive integers to Roman numerals and falls back cleanly', () => {
    assert.equal(toRomanNumeral(1), 'I');
    assert.equal(toRomanNumeral(4), 'IV');
    assert.equal(toRomanNumeral(9), 'IX');
    assert.equal(toRomanNumeral(42), 'XLII');
    assert.equal(toRomanNumeral(1999), 'MCMXCIX');
    assert.equal(toRomanNumeral(0), 'I');
    assert.equal(toRomanNumeral(-5), 'I');
  });

  it('escapes regex metacharacters safely', () => {
    assert.equal(escapeRegExp('C++ (v2.0) [beta]*?'), 'C\\+\\+ \\(v2\\.0\\) \\[beta\\]\\*\\?');
  });

  it('counts search matches across original and translated text without throwing on regex chars', () => {
    const pairs = [
      makePair('1', 'Using C++ (v2) [fast]', 'Usando C++ (v2) [rápido]'),
      makePair('2', 'Another C++ paragraph', 'Otro párrafo'),
    ];

    assert.equal(countSearchMatches(pairs, ''), 0);
    assert.equal(countSearchMatches(pairs, '   '), 0);
    assert.equal(countSearchMatches(pairs, 'c++'), 3);
    assert.equal(countSearchMatches(pairs, '(v2)'), 2);
    assert.equal(countSearchMatches(pairs, '[fast'), 1);
  });

  it('formats file sizes in B, KB, and MB', () => {
    assert.equal(formatFileSize(-1), '0 B');
    assert.equal(formatFileSize(512), '512 B');
    assert.equal(formatFileSize(2048), '2.0 KB');
    assert.equal(formatFileSize(1024 * 1024 * 2.5), '2.50 MB');
  });

  it('computes bounded keyboard stanza navigation indices', () => {
    assert.equal(getNextParagraphIndex(-1, 0, 'next'), -1);
    assert.equal(getNextParagraphIndex(-1, 5, 'next'), 0);
    assert.equal(getNextParagraphIndex(-1, 5, 'prev'), 4);
    assert.equal(getNextParagraphIndex(2, 5, 'next'), 3);
    assert.equal(getNextParagraphIndex(4, 5, 'next'), 4);
    assert.equal(getNextParagraphIndex(0, 5, 'prev'), 0);
  });

  it('calculates reading progress percentage accurately', () => {
    assert.equal(calculateReadingProgress(-1, 5), 0);
    assert.equal(calculateReadingProgress(0, 0), 0);
    assert.equal(calculateReadingProgress(0, 4), 25);
    assert.equal(calculateReadingProgress(1, 4), 50);
    assert.equal(calculateReadingProgress(3, 4), 100);
    assert.equal(calculateReadingProgress(99, 4), 100);
  });
});
