import {
  classifyExpiry,
  getDaysLeft,
  type Ingredient,
} from './ingredients';

export type Recipe = {
  id: string;
  name: string;
  requiredIngredients: string[];
  optionalIngredients?: string[];
};

export type RecipeRecommendation = Recipe & {
  soonestExpiry: string;
};

export const RECIPES: Recipe[] = [
  { id: 'RC-01', name: '토마토 달걀볶음', requiredIngredients: ['달걀', '토마토', '양파'] },
  { id: 'RC-02', name: '채소 볶음밥', requiredIngredients: ['쌀', '달걀', '당근', '양파'] },
  { id: 'RC-03', name: '감자 오믈렛', requiredIngredients: ['달걀', '감자', '양파'] },
  { id: 'RC-04', name: '토마토 파스타', requiredIngredients: ['파스타면', '토마토', '마늘'] },
  { id: 'RC-05', name: '닭고기 채소 수프', requiredIngredients: ['닭고기', '당근', '감자', '양파'] },
  { id: 'RC-06', name: '참치 달걀 덮밥', requiredIngredients: ['쌀', '참치캔', '달걀'] },
  { id: 'RC-07', name: '채소 볶음국수', requiredIngredients: ['국수', '당근', '양파', '달걀'] },
  { id: 'RC-08', name: '채소 카레', requiredIngredients: ['감자', '당근', '양파', '쌀'], optionalIngredients: ['카레 가루'] },
  { id: 'RC-09', name: '바나나 팬케이크', requiredIngredients: ['바나나', '달걀', '밀가루', '우유'] },
  { id: 'RC-10', name: '토마토 오이 샐러드', requiredIngredients: ['토마토', '오이', '양파'] },
];

export const NO_RECIPE_MESSAGE = '추천할 수 있는 요리가 아직 없습니다. 재료를 더 추가해 보세요.';

export function recommendRecipes(
  ingredients: Ingredient[],
  referenceDate: string,
): RecipeRecommendation[] {
  const byName = new Map<string, Ingredient[]>();
  for (const ingredient of ingredients) {
    const entries = byName.get(ingredient.name) ?? [];
    entries.push(ingredient);
    byName.set(ingredient.name, entries);
  }

  return RECIPES.flatMap((recipe) => {
    const required = recipe.requiredIngredients.map((name) => byName.get(name));
    if (required.some((matches) => !matches || matches.length === 0)) return [];
    const selected = required.flatMap((matches) => matches ?? []);
    if (selected.some((ingredient) => classifyExpiry(getDaysLeft(ingredient.expiresOn, referenceDate)) === 'past')) return [];
    const soonestExpiry = selected.reduce(
      (soonest, ingredient) => ingredient.expiresOn < soonest ? ingredient.expiresOn : soonest,
      selected[0].expiresOn,
    );
    return [{ ...recipe, soonestExpiry }];
  }).sort((a, b) => {
    const countStatus = (recipe: RecipeRecommendation, status: 'use-now' | 'high') =>
      recipe.requiredIngredients.filter((name) =>
        (byName.get(name) ?? []).some((ingredient) =>
          classifyExpiry(getDaysLeft(ingredient.expiresOn, referenceDate)) === status,
        ),
      ).length;
    const useNowDiff = countStatus(b, 'use-now') - countStatus(a, 'use-now');
    if (useNowDiff !== 0) return useNowDiff;
    const highDiff = countStatus(b, 'high') - countStatus(a, 'high');
    if (highDiff !== 0) return highDiff;
    if (a.soonestExpiry !== b.soonestExpiry) return a.soonestExpiry.localeCompare(b.soonestExpiry);
    return a.id.localeCompare(b.id);
  }).slice(0, 3);
}
