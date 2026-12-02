import { describe, expect, test } from 'vitest';
import type { Ingredient } from './ingredients';
import { countIngredientsByStatus, getObjectParticle, selectHeroIngredient } from './dashboard';

const REF_DATE = '2026-12-10';
const ingredient = (name: string, expiresOn: string): Ingredient => ({ name, expiresOn });

describe('대시보드 요약', () => {
  test('소비기한 상태별 재료 개수를 계산한다', () => {
    const items = [
      ingredient('달걀', '2026-12-10'),
      ingredient('토마토', '2026-12-12'),
      ingredient('양파', '2026-12-20'),
      ingredient('우유', '2026-12-09'),
    ];
    expect(countIngredientsByStatus(items, REF_DATE)).toEqual({ 'use-now': 1, high: 1, later: 1, past: 1 });
  });

  test('히어로는 날짜 지난 재료를 건너뛰고 소비기한이 가장 빠른 재료를 고른다', () => {
    const items = [
      ingredient('우유', '2026-12-09'),
      ingredient('양파', '2026-12-20'),
      ingredient('토마토', '2026-12-12'),
    ];
    expect(selectHeroIngredient(items, REF_DATE)).toEqual(ingredient('토마토', '2026-12-12'));
  });

  test('날짜 지난 재료만 있으면 히어로 재료가 없다', () => {
    expect(selectHeroIngredient([ingredient('우유', '2026-12-09')], REF_DATE)).toBeNull();
  });

  test('히어로 선택은 원본 재료 목록을 바꾸지 않는다', () => {
    const items = [ingredient('양파', '2026-12-20'), ingredient('토마토', '2026-12-12')];
    const snapshot = structuredClone(items);
    selectHeroIngredient(items, REF_DATE);
    expect(items).toEqual(snapshot);
  });

  test('히어로 문구의 목적격 조사를 이름에 맞춘다', () => {
    expect(getObjectParticle('토마토')).toBe('를');
    expect(getObjectParticle('달걀')).toBe('을');
  });
});
