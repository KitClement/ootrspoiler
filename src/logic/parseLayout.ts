// Parsers for the compact 2-letter-code strings the racer types. Both layout
// boxes share one parser; rewards use a variant validated against reward codes.

import { DUNGEON_CODES } from "../data/dungeons";
import { REWARDS } from "../data/rewards";

export interface ParseResult {
  /** Parsed 2-letter codes, in order. May contain invalid codes (see errors). */
  codes: string[];
  /** Per-index error message, or null when that code is valid. */
  errors: (string | null)[];
  valid: boolean;
}

/**
 * Split into 2-letter tokens. Separators (spaces/commas/etc.) are stripped first,
 * then the remaining letters are chunked into pairs — so "de do ja", "dedoja", and
 * "de,do,ja" all parse identically. Every valid code is exactly two letters.
 */
export function tokenize(input: string): string[] {
  const letters = input.toLowerCase().replace(/[^a-z]/g, "");
  if (!letters) return [];
  const tokens: string[] = [];
  for (let i = 0; i < letters.length; i += 2) {
    tokens.push(letters.slice(i, i + 2));
  }
  return tokens;
}

const DUNGEON_SET = new Set<string>(DUNGEON_CODES);

/**
 * Parse a dungeon-layout box (entrances or actual dungeons). Expects 11 codes,
 * each a known dungeon, with no duplicates.
 */
export function parseDungeonLayout(input: string): ParseResult {
  const codes = tokenize(input);
  const seen = new Map<string, number>();
  const errors = codes.map((code, i) => {
    if (code.length !== 2) return `"${code}" is not a 2-letter code`;
    if (!DUNGEON_SET.has(code)) return `"${code}" is not a dungeon code`;
    if (seen.has(code)) return `"${code}" is duplicated`;
    seen.set(code, i);
    return null;
  });

  let valid = errors.every((e) => e === null);
  if (codes.length !== 0 && codes.length !== DUNGEON_CODES.length) {
    valid = false;
  }
  return { codes, errors, valid };
}

const REWARD_SET = new Set<string>(Object.keys(REWARDS));
const REWARD_SLOT_COUNT = 9;

/**
 * Parse the rewards box. Expects 9 codes (Free + 8 dungeons). Stones may repeat
 * (there are three), so duplicates are allowed here.
 */
export function parseRewards(input: string): ParseResult {
  const codes = tokenize(input);
  const errors = codes.map((code) => {
    if (code.length !== 2) return `"${code}" is not a 2-letter code`;
    if (!REWARD_SET.has(code)) return `"${code}" is not a reward code`;
    return null;
  });

  let valid = errors.every((e) => e === null);
  if (codes.length !== 0 && codes.length !== REWARD_SLOT_COUNT) {
    valid = false;
  }
  return { codes, errors, valid };
}
