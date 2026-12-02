import { describe, expect, test } from 'vitest';
import { SAFETY_DISCLAIMER } from './messages';

describe('하단 안전 안내 문구', () => {
  test('요청된 원문과 정확히 일치한다', () => {
    expect(SAFETY_DISCLAIMER).toBe(
      '이 앱은 식사 계획을 돕는 도구이며, 식품 안전 판단을 대신하지 않습니다. 의심스러우면 드시지 마세요.',
    );
  });
});
