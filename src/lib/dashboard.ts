import {
  classifyExpiry,
  getDaysLeft,
  type ExpiryStatus,
  type Ingredient,
} from './ingredients';

export type ExpiryCounts = Record<ExpiryStatus, number>;

export const QUICK_ADD_INGREDIENTS = ['달걀', '우유', '토마토', '양파', '당근', '감자', '두부', '바나나'] as const;

export function getObjectParticle(name: string): '을' | '를' {
  const lastCode = name.charCodeAt(name.length - 1);
  const isHangulSyllable = lastCode >= 0xac00 && lastCode <= 0xd7a3;
  return isHangulSyllable && (lastCode - 0xac00) % 28 !== 0 ? '을' : '를';
}

export function countIngredientsByStatus(
  ingredients: Ingredient[],
  referenceDate: string,
): ExpiryCounts {
  return ingredients.reduce<ExpiryCounts>((counts, ingredient) => {
    const status = classifyExpiry(getDaysLeft(ingredient.expiresOn, referenceDate));
    counts[status] += 1;
    return counts;
  }, { 'use-now': 0, high: 0, later: 0, past: 0 });
}

export function selectHeroIngredient(
  ingredients: Ingredient[],
  referenceDate: string,
): Ingredient | null {
  return ingredients.reduce<Ingredient | null>((selected, ingredient) => {
    if (classifyExpiry(getDaysLeft(ingredient.expiresOn, referenceDate)) === 'past') return selected;
    if (!selected || ingredient.expiresOn < selected.expiresOn) return ingredient;
    return selected;
  }, null);
}
