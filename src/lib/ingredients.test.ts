import { describe, expect, test } from 'vitest';
import {
  classifyExpiry,
  getDaysLeft,
  getDaysLeftText,
  getReferenceDate,
  isValidDateString,
  parseIngredientInput,
  removeIngredientAt,
  sortIngredients,
  STATUS_LABELS,
  updateIngredientAt,
  type Ingredient,
} from '@/lib/ingredients';

const REF_DATE = '2026-12-10';

describe('getReferenceDate', () => {
  test('?today=2026-12-10이면 해당 기준일을 반환한다', () => {
    expect(getReferenceDate('?today=2026-12-10')).toBe('2026-12-10');
  });

  test('잘못된 today 파라미터(2026-02-30)는 오늘 날짜(YYYY-MM-DD)를 반환한다', () => {
    expect(getReferenceDate('?today=2026-02-30')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('잘못된 today 파라미터(abc)는 오늘 날짜(YYYY-MM-DD)를 반환한다', () => {
    expect(getReferenceDate('?today=abc')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('today 파라미터가 없으면 오늘 날짜(YYYY-MM-DD)를 반환한다', () => {
    expect(getReferenceDate('')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('분류 및 남은 일수 (기준일 2026-12-10)', () => {
  test('T01: 2026-12-10 → 0일, 지금 사용, 표시 "오늘 만료"', () => {
    const daysLeft = getDaysLeft('2026-12-10', REF_DATE);
    const status = classifyExpiry(daysLeft);
    expect(daysLeft).toBe(0);
    expect(status).toBe('use-now');
    expect(STATUS_LABELS[status]).toBe('지금 사용');
    expect(getDaysLeftText(daysLeft)).toBe('오늘 만료');
  });

  test('T02: 2026-12-11 → 1일, 지금 사용', () => {
    const daysLeft = getDaysLeft('2026-12-11', REF_DATE);
    const status = classifyExpiry(daysLeft);
    expect(daysLeft).toBe(1);
    expect(status).toBe('use-now');
    expect(STATUS_LABELS[status]).toBe('지금 사용');
    expect(getDaysLeftText(daysLeft)).toBe('1일 남음');
  });

  test('T03: 2026-12-12 → 2일, 우선 사용', () => {
    const daysLeft = getDaysLeft('2026-12-12', REF_DATE);
    const status = classifyExpiry(daysLeft);
    expect(daysLeft).toBe(2);
    expect(status).toBe('high');
    expect(STATUS_LABELS[status]).toBe('우선 사용');
    expect(getDaysLeftText(daysLeft)).toBe('2일 남음');
  });

  test('T04: 2026-12-13 → 3일, 우선 사용', () => {
    const daysLeft = getDaysLeft('2026-12-13', REF_DATE);
    const status = classifyExpiry(daysLeft);
    expect(daysLeft).toBe(3);
    expect(status).toBe('high');
    expect(STATUS_LABELS[status]).toBe('우선 사용');
    expect(getDaysLeftText(daysLeft)).toBe('3일 남음');
  });

  test('T05: 2026-12-14 → 4일, 나중에', () => {
    const daysLeft = getDaysLeft('2026-12-14', REF_DATE);
    const status = classifyExpiry(daysLeft);
    expect(daysLeft).toBe(4);
    expect(status).toBe('later');
    expect(STATUS_LABELS[status]).toBe('나중에');
    expect(getDaysLeftText(daysLeft)).toBe('4일 남음');
  });

  test('T06: 2026-12-20 → 10일, 나중에', () => {
    const daysLeft = getDaysLeft('2026-12-20', REF_DATE);
    const status = classifyExpiry(daysLeft);
    expect(daysLeft).toBe(10);
    expect(status).toBe('later');
    expect(STATUS_LABELS[status]).toBe('나중에');
    expect(getDaysLeftText(daysLeft)).toBe('10일 남음');
  });

  test('T07: 2026-12-09 → -1일, 날짜 지남, 표시 "1일 지남"', () => {
    const daysLeft = getDaysLeft('2026-12-09', REF_DATE);
    const status = classifyExpiry(daysLeft);
    expect(daysLeft).toBe(-1);
    expect(status).toBe('past');
    expect(STATUS_LABELS[status]).toBe('날짜 지남');
    expect(getDaysLeftText(daysLeft)).toBe('1일 지남');
  });
});

describe('sortIngredients (T10)', () => {
  test('T10: 우유 → 토마토 → 당근 → 달걀 순서로 정렬되고 원본 배열은 유지된다', () => {
    const original: Ingredient[] = [
      { name: '달걀', expiresOn: '2026-12-09' },
      { name: '당근', expiresOn: '2026-12-18' },
      { name: '토마토', expiresOn: '2026-12-12' },
      { name: '우유', expiresOn: '2026-12-10' },
    ];
    const snapshot = original.map((item) => ({ ...item }));

    const sorted = sortIngredients(original, REF_DATE);

    expect(sorted.map((item) => item.name)).toEqual(['우유', '토마토', '당근', '달걀']);
    expect(original).toEqual(snapshot);
  });
});

describe('날짜 및 입력 검증 (isValidDateString, parseIngredientInput)', () => {
  test('2026-02-30은 거부된다', () => {
    expect(isValidDateString('2026-02-30')).toBe(false);
    expect(parseIngredientInput('우유', '2026-02-30')).toEqual({ ok: false, error: 'date' });
  });

  test('2026-09-31은 거부된다', () => {
    expect(isValidDateString('2026-09-31')).toBe(false);
    expect(parseIngredientInput('우유', '2026-09-31')).toEqual({ ok: false, error: 'date' });
  });

  test('1900-01-01은 허용된다', () => {
    expect(isValidDateString('1900-01-01')).toBe(true);
    expect(parseIngredientInput('우유', '1900-01-01')).toEqual({
      ok: true,
      ingredient: { name: '우유', expiresOn: '1900-01-01' },
    });
  });

  test('2100-12-31은 허용된다', () => {
    expect(isValidDateString('2100-12-31')).toBe(true);
    expect(parseIngredientInput('우유', '2100-12-31')).toEqual({
      ok: true,
      ingredient: { name: '우유', expiresOn: '2100-12-31' },
    });
  });

  test('1899-12-31은 연도 범위 밖이므로 error: date로 거부된다', () => {
    expect(isValidDateString('1899-12-31')).toBe(false);
    expect(parseIngredientInput('우유', '1899-12-31')).toEqual({ ok: false, error: 'date' });
  });

  test('2101-01-01은 연도 범위 밖이므로 error: date로 거부된다', () => {
    expect(isValidDateString('2101-01-01')).toBe(false);
    expect(parseIngredientInput('우유', '2101-01-01')).toEqual({ ok: false, error: 'date' });
  });

  test('99999-09-31은 거부된다', () => {
    expect(isValidDateString('99999-09-31')).toBe(false);
    expect(parseIngredientInput('우유', '99999-09-31')).toEqual({ ok: false, error: 'date' });
  });

  test('2026-12-01 (과거 날짜)은 허용된다', () => {
    expect(isValidDateString('2026-12-01')).toBe(true);
    expect(parseIngredientInput('우유', '2026-12-01')).toEqual({
      ok: true,
      ingredient: { name: '우유', expiresOn: '2026-12-01' },
    });
  });

  test('2024-02-29 (윤년)은 허용된다', () => {
    expect(isValidDateString('2024-02-29')).toBe(true);
    expect(parseIngredientInput('우유', '2024-02-29')).toEqual({
      ok: true,
      ingredient: { name: '우유', expiresOn: '2024-02-29' },
    });
  });

  test('재료명과 날짜가 모두 비어 있으면 error: "both"', () => {
    expect(parseIngredientInput('', '')).toEqual({ ok: false, error: 'both' });
    expect(parseIngredientInput('   ', '')).toEqual({ ok: false, error: 'both' });
  });

  test('재료명만 공백이면 error: "name"', () => {
    expect(parseIngredientInput('   ', '2026-12-10')).toEqual({ ok: false, error: 'name' });
  });

  test('날짜가 비어 있으면 error: "date"', () => {
    expect(parseIngredientInput('우유', '')).toEqual({ ok: false, error: 'date' });
  });

  test('정상 입력은 ok: true이고 재료명 앞뒤 공백이 제거된다', () => {
    expect(parseIngredientInput('  우유  ', '2026-12-10')).toEqual({
      ok: true,
      ingredient: { name: '우유', expiresOn: '2026-12-10' },
    });
  });
});

describe('재료 수정·삭제 (updateIngredientAt, removeIngredientAt)', () => {
  const sampleList: Ingredient[] = [
    { name: '우유', expiresOn: '2026-12-10' },
    { name: '토마토', expiresOn: '2026-12-12' },
    { name: '당근', expiresOn: '2026-12-18' },
  ];

  test('재료명만 바꾸기 → 해당 항목의 name만 바뀌고, 다른 항목과 expiresOn은 그대로', () => {
    const result = updateIngredientAt(sampleList, 0, '  저지방 우유  ', '2026-12-10');
    expect(result).toEqual({
      ok: true,
      ingredients: [
        { name: '저지방 우유', expiresOn: '2026-12-10' },
        { name: '토마토', expiresOn: '2026-12-12' },
        { name: '당근', expiresOn: '2026-12-18' },
      ],
    });
  });

  test('소비기한만 바꾸기 → 해당 항목의 expiresOn만 바뀌고, classifyExpiry 결과가 기준일로 다시 계산됨', () => {
    const result = updateIngredientAt(sampleList, 2, '당근', '2026-12-11');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.ingredients[2]).toEqual({ name: '당근', expiresOn: '2026-12-11' });
      const newStatus = classifyExpiry(getDaysLeft(result.ingredients[2].expiresOn, REF_DATE));
      expect(newStatus).toBe('use-now');
    }
  });

  test('재료명을 공백으로 바꾸기 → 거부되고, 원본 목록은 그대로', () => {
    const snapshot = sampleList.map((item) => ({ ...item }));
    const result = updateIngredientAt(sampleList, 1, '   ', '2026-12-12');
    expect(result).toEqual({ ok: false, error: 'name' });
    expect(sampleList).toEqual(snapshot);
  });

  test('존재하지 않는 날짜(2026-02-30)로 바꾸기 → 거부되고, 원본 목록은 그대로', () => {
    const snapshot = sampleList.map((item) => ({ ...item }));
    const result = updateIngredientAt(sampleList, 1, '토마토', '2026-02-30');
    expect(result).toEqual({ ok: false, error: 'date' });
    expect(sampleList).toEqual(snapshot);
  });

  test('과거 날짜(2026-12-01)로 바꾸기 → 허용', () => {
    const result = updateIngredientAt(sampleList, 0, '우유', '2026-12-01');
    expect(result).toEqual({
      ok: true,
      ingredients: [
        { name: '우유', expiresOn: '2026-12-01' },
        { name: '토마토', expiresOn: '2026-12-12' },
        { name: '당근', expiresOn: '2026-12-18' },
      ],
    });
  });

  test('한 항목 삭제 → 해당 항목만 제거되고, 나머지 순서와 값은 그대로', () => {
    const next = removeIngredientAt(sampleList, 1);
    expect(next).toEqual([
      { name: '우유', expiresOn: '2026-12-10' },
      { name: '당근', expiresOn: '2026-12-18' },
    ]);
  });

  test('수정·삭제 함수가 원본 배열을 변경하지 않는다 (불변성)', () => {
    const original: Ingredient[] = [
      { name: '우유', expiresOn: '2026-12-10' },
      { name: '토마토', expiresOn: '2026-12-12' },
    ];
    const snapshot = original.map((item) => ({ ...item }));

    updateIngredientAt(original, 0, '두유', '2026-12-15');
    removeIngredientAt(original, 1);

    expect(original).toEqual(snapshot);
  });
});
