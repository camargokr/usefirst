export type Ingredient = {
  name: string;
  expiresOn: string;
};

export type IngredientError = 'both' | 'name' | 'date';

export type ExpiryStatus = 'use-now' | 'high' | 'later' | 'past';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const STATUS_LABELS: Record<ExpiryStatus, string> = {
  'use-now': '지금 사용',
  high: '우선 사용',
  later: '나중에',
  past: '날짜 지남',
};

function isRealDate(expiresOn: string): boolean {
  const match = DATE_PATTERN.exec(expiresOn);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return false;
  const daysInMonth = new Date(year, month, 0).getDate();
  return day <= daysInMonth;
}

export function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const year = Number(value.slice(0, 4));
  return year >= 1900 && year <= 2100 && isRealDate(value);
}

export function parseIngredientInput(
  name: string,
  expiresOn: string,
): { ok: true; ingredient: Ingredient } | { ok: false; error: IngredientError } {
  const trimmedName = name.trim();
  if (!trimmedName && !expiresOn) return { ok: false, error: 'both' };
  if (!trimmedName) return { ok: false, error: 'name' };
  if (!isValidDateString(expiresOn)) return { ok: false, error: 'date' };
  return { ok: true, ingredient: { name: trimmedName, expiresOn } };
}

export function getReferenceDate(search: string = window.location.search): string {
  const requested = new URLSearchParams(search).get('today');
  if (requested && isValidDateString(requested)) return requested;
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function toUtcMs(dateString: string): number {
  const match = DATE_PATTERN.exec(dateString)!;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function getDaysLeft(expiresOn: string, referenceDate: string): number {
  return Math.round((toUtcMs(expiresOn) - toUtcMs(referenceDate)) / MS_PER_DAY);
}

export function classifyExpiry(daysLeft: number): ExpiryStatus {
  if (daysLeft <= -1) return 'past';
  if (daysLeft <= 1) return 'use-now';
  if (daysLeft <= 3) return 'high';
  return 'later';
}

export function getDaysLeftText(daysLeft: number): string {
  if (daysLeft === 0) return '오늘 만료';
  if (daysLeft > 0) return `${daysLeft}일 남음`;
  return `${-daysLeft}일 지남`;
}

const STATUS_ORDER: Record<ExpiryStatus, number> = {
  'use-now': 0,
  high: 1,
  later: 2,
  past: 3,
};

export function compareIngredients(a: Ingredient, b: Ingredient, referenceDate: string): number {
  const statusDiff =
    STATUS_ORDER[classifyExpiry(getDaysLeft(a.expiresOn, referenceDate))] -
    STATUS_ORDER[classifyExpiry(getDaysLeft(b.expiresOn, referenceDate))];
  if (statusDiff !== 0) return statusDiff;
  return toUtcMs(a.expiresOn) - toUtcMs(b.expiresOn);
}

export function sortIngredients(ingredients: Ingredient[], referenceDate: string): Ingredient[] {
  return [...ingredients].sort((a, b) => compareIngredients(a, b, referenceDate));
}

export function updateIngredientAt(
  ingredients: Ingredient[],
  index: number,
  name: string,
  expiresOn: string,
): { ok: true; ingredients: Ingredient[] } | { ok: false; error: IngredientError } {
  const result = parseIngredientInput(name, expiresOn);
  if (!result.ok) return result;
  if (index < 0 || index >= ingredients.length) {
    return { ok: true, ingredients: [...ingredients] };
  }
  return {
    ok: true,
    ingredients: ingredients.map((item, i) => (i === index ? result.ingredient : item)),
  };
}

export function removeIngredientAt(ingredients: Ingredient[], index: number): Ingredient[] {
  return ingredients.filter((_, i) => i !== index);
}
