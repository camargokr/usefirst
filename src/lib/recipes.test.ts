import { describe, expect, test } from 'vitest';
import { NO_RECIPE_MESSAGE, recommendRecipes } from './recipes';
import type { Ingredient } from './ingredients';

const REF_DATE = '2026-12-10';
const ingredient = (name: string, expiresOn: string): Ingredient => ({ name, expiresOn });

describe('레시피 추천', () => {
  test('R-T1: 지금 사용 재료를 가장 많이 쓰는 토마토 달걀볶음을 먼저 추천한다', () => {
    const result = recommendRecipes([
      ingredient('달걀', '2026-12-10'), ingredient('토마토', '2026-12-11'), ingredient('양파', '2026-12-20'),
    ], REF_DATE);
    expect(result[0]?.name).toBe('토마토 달걀볶음');
  });

  test('R-T2: 날짜 지난 토마토가 필요한 요리는 제외하고 볶음밥을 추천한다', () => {
    const result = recommendRecipes([
      ingredient('쌀', '2026-12-20'), ingredient('달걀', '2026-12-12'), ingredient('당근', '2026-12-20'),
      ingredient('양파', '2026-12-13'), ingredient('토마토', '2026-12-09'),
    ], REF_DATE);
    expect(result.some((recipe) => recipe.name === '채소 볶음밥')).toBe(true);
    expect(result.some((recipe) => recipe.name === '토마토 달걀볶음')).toBe(false);
  });

  test('R-T3: 필수 재료 중 날짜 지난 재료가 있으면 추천이 없고 안내 문구를 사용할 수 있다', () => {
    const result = recommendRecipes([
      ingredient('바나나', '2026-12-09'), ingredient('달걀', '2026-12-12'), ingredient('밀가루', '2026-12-20'), ingredient('우유', '2026-12-20'),
    ], REF_DATE);
    expect(result).toHaveLength(0);
    expect(NO_RECIPE_MESSAGE).toBe('추천할 수 있는 요리가 아직 없습니다. 재료를 더 추가해 보세요.');
  });

  test('선택 재료가 없어도 채소 카레를 추천한다', () => {
    const result = recommendRecipes([
      ingredient('감자', '2026-12-20'), ingredient('당근', '2026-12-20'), ingredient('양파', '2026-12-20'), ingredient('쌀', '2026-12-20'),
    ], REF_DATE);
    expect(result.some((recipe) => recipe.name === '채소 카레')).toBe(true);
  });

  test('추천은 최대 3개로 제한한다', () => {
    const all: Ingredient[] = ['달걀', '토마토', '양파', '쌀', '당근', '감자', '파스타면', '마늘', '닭고기', '참치캔', '국수', '오이', '바나나', '밀가루', '우유']
      .map((name) => ingredient(name, '2026-12-20'));
    expect(recommendRecipes(all, REF_DATE)).toHaveLength(3);
  });

  test('입력 재료 배열을 변경하지 않는다', () => {
    const input = [ingredient('달걀', '2026-12-10'), ingredient('토마토', '2026-12-11'), ingredient('양파', '2026-12-20')];
    const original = structuredClone(input);
    recommendRecipes(input, REF_DATE);
    expect(input).toEqual(original);
  });
});
