import { describe, expect, it } from 'vitest';
import {
  computeMonthlyPerPersonTotal,
  computeSharePreview,
  formatCurrency,
  formatDate,
  getOptionLabel,
  getVacancyCount,
  parseOptionalInt,
} from './formatters';
import { DIET_OPTIONS } from './constants';

describe('formatters', () => {
  it('formats INR currency and falls back to em dash for missing values', () => {
    expect(formatCurrency(null)).toBe('—');
    expect(formatCurrency(undefined)).toBe('—');
    expect(formatCurrency(Number.NaN)).toBe('—');
    expect(formatCurrency(14000)).toContain('14,000');
  });

  it('formats ISO date strings and handles invalid or empty dates', () => {
    expect(formatDate('')).toBe('—');
    expect(formatDate('not-a-date')).toBe('not-a-date');
    expect(formatDate('2026-12-20')).toContain('2026');
  });

  it('looks up option labels and falls back safely', () => {
    expect(getOptionLabel(DIET_OPTIONS, 'veg')).toBe('Vegetarian');
    expect(getOptionLabel(DIET_OPTIONS, 'unknown_val')).toBe('unknown_val');
    expect(getOptionLabel(DIET_OPTIONS, '', 'Unset')).toBe('Unset');
  });

  it('parses optional non-negative integers safely', () => {
    expect(parseOptionalInt('')).toBeNull();
    expect(parseOptionalInt(null)).toBeNull();
    expect(parseOptionalInt(-50)).toBe(0);
    expect(parseOptionalInt('1249.6')).toBe(1250);
  });

  it('computes equal shares and respects custom overrides', () => {
    expect(computeSharePreview('30000', '', 3)).toEqual({
      share: 10000,
      isOverride: false,
    });
    expect(computeSharePreview('30000', '12500', 3)).toEqual({
      share: 12500,
      isOverride: true,
    });
    expect(computeSharePreview('', '', 3)).toEqual({
      share: null,
      isOverride: false,
    });
  });

  it('computes total monthly per-person cost across available shares', () => {
    expect(computeMonthlyPerPersonTotal(null)).toBeNull();
    expect(computeMonthlyPerPersonTotal({})).toBeNull();
    expect(
      computeMonthlyPerPersonTotal({
        rent_share: 14000,
        grocery_share: 3000,
        cleaning_share: 800,
        cooking_share: 2000,
      }),
    ).toBe(19800);
  });

  it('computes vacancy counts from explicit field or capacity minus occupancy', () => {
    expect(getVacancyCount(null)).toBe(0);
    expect(getVacancyCount({ vacancies: 2, max_flatmates: 4, current_people: 3 })).toBe(2);
    expect(getVacancyCount({ max_flatmates: 4, current_people: 1 })).toBe(3);
    expect(getVacancyCount({ max_flatmates: 2, current_people: 5 })).toBe(0);
  });
});
