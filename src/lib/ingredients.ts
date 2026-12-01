export type Ingredient = {
  name: string;
  expiresOn: string;
};

export type IngredientError = 'both' | 'name' | 'date';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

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

export function parseIngredientInput(
  name: string,
  expiresOn: string,
): { ok: true; ingredient: Ingredient } | { ok: false; error: IngredientError } {
  const trimmedName = name.trim();
  if (!trimmedName && !expiresOn) return { ok: false, error: 'both' };
  if (!trimmedName) return { ok: false, error: 'name' };
  if (!isRealDate(expiresOn)) return { ok: false, error: 'date' };
  return { ok: true, ingredient: { name: trimmedName, expiresOn } };
}
