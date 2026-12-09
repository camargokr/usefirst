import { describe, expect, test } from 'vitest';
import { extractInitialConsonants, getAutocompleteSuggestions, matchesKoreanInitials, matchesPrefix } from './autocomplete';
import { QUICK_ADD_INGREDIENTS } from './foods';

describe('재료명 자동완성', () => {
  test('초성 추출은 한글 음절의 첫 자음을 반환한다', () => {
    expect(extractInitialConsonants('달걀')).toBe('ㄷㄱ');
    expect(extractInitialConsonants('달걀 123')).toBe('ㄷㄱ 123');
  });

  test('입력한 글자로 시작하는 재료를 제안한다', () => {
    expect(matchesPrefix('달', '달걀')).toBe(true);
    expect(getAutocompleteSuggestions('달')).toContain('달걀');
  });

  test('초성 ㄷ으로 시작하는 재료를 제안한다', () => {
    const suggestions = getAutocompleteSuggestions('ㄷ');
    expect(suggestions).toContain('달걀');
    expect(suggestions).toContain('당근');
    expect(suggestions).toContain('두부');
    expect(suggestions).toContain('대파');
    expect(matchesKoreanInitials('ㄷ', '대파')).toBe(true);
  });

  test('초성 ㄷㄱ으로 달걀을 찾는다', () => {
    expect(getAutocompleteSuggestions('ㄷㄱ')).toContain('달걀');
  });

  test('입력이 비어 있으면 제안 목록이 비어 있다', () => {
    expect(getAutocompleteSuggestions('')).toEqual([]);
    expect(getAutocompleteSuggestions('   ')).toEqual([]);
  });

  test('매칭되는 재료가 없으면 제안 목록이 비어 있다', () => {
    expect(getAutocompleteSuggestions('zz')).toEqual([]);
  });

  test('제안은 최대 6개로 제한된다', () => {
    expect(getAutocompleteSuggestions('ㄷ')).toHaveLength(6);
  });

  test('빠른 추가 목록은 기존 8개와 추가 32개로 구성된다', () => {
    expect(QUICK_ADD_INGREDIENTS).toHaveLength(40);
    expect(QUICK_ADD_INGREDIENTS.slice(0, 8)).toEqual([
      '달걀', '우유', '토마토', '양파', '당근', '감자', '두부', '바나나',
    ]);
  });
});
