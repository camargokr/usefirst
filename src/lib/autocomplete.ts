import { QUICK_ADD_INGREDIENTS } from './foods';

const HANGUL_BASE = 0xac00;
const HANGUL_LAST = 0xd7a3;
const HANGUL_INITIAL_BLOCK_SIZE = 21 * 28;
const INITIAL_CONSONANTS = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ',
  'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
] as const;
const INITIAL_QUERY_PATTERN = /^[ㄱ-ㅎ]+$/;
const MAX_SUGGESTIONS = 6;

export function extractInitialConsonants(value: string): string {
  return Array.from(value, (character) => {
    const codePoint = character.codePointAt(0)!;
    if (codePoint < HANGUL_BASE || codePoint > HANGUL_LAST) return character;
    const initialIndex = Math.floor((codePoint - HANGUL_BASE) / HANGUL_INITIAL_BLOCK_SIZE);
    return INITIAL_CONSONANTS[initialIndex] ?? character;
  }).join('');
}

export function matchesPrefix(query: string, ingredient: string): boolean {
  const normalizedQuery = query.trim();
  return normalizedQuery.length > 0 && ingredient.startsWith(normalizedQuery);
}

export function matchesKoreanInitials(query: string, ingredient: string): boolean {
  const normalizedQuery = query.trim();
  return INITIAL_QUERY_PATTERN.test(normalizedQuery) &&
    extractInitialConsonants(ingredient).startsWith(normalizedQuery);
}

export function getAutocompleteSuggestions(
  input: string,
  ingredients: readonly string[] = QUICK_ADD_INGREDIENTS,
): string[] {
  const query = input.trim();
  if (!query) return [];

  return ingredients
    .filter((ingredient) => matchesPrefix(query, ingredient) || matchesKoreanInitials(query, ingredient))
    .slice(0, MAX_SUGGESTIONS);
}
