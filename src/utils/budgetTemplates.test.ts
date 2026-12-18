import { describe, expect, it } from 'vitest';
import { SEED_CATEGORIES } from '../data/seedCategories';
import { BUDGET_TEMPLATES, buildBudgetFromTemplate } from './budgetTemplates';

function template(id: 'balanced' | 'student' | 'saver') {
  const found = BUDGET_TEMPLATES.find((item) => item.id === id);
  if (!found) throw new Error(`Missing template: ${id}`);
  return found;
}

describe('budget templates', () => {
  it('builds the 50/30/20 balanced budget from monthly income', () => {
    const built = buildBudgetFromTemplate(template('balanced'), 100000, SEED_CATEGORIES);

    expect(built.amount).toBe(80000);
    expect(built.categoryLimits['cat-food']).toBe(25000);
    expect(built.categoryLimits['cat-rent']).toBe(25000);
    expect(built.categoryLimits['cat-shopping']).toBe(10000);
    expect(built.categoryLimits['cat-coffee']).toBe(10000);
    expect(built.categoryLimits['cat-gifts']).toBe(10000);
    expect(built.categoryLimits['cat-salary']).toBeUndefined();
  });

  it('builds the student / tight budget and keeps savings out of spending limits', () => {
    const built = buildBudgetFromTemplate(template('student'), 100000, SEED_CATEGORIES);

    expect(built.amount).toBe(90000);
    expect(built.categoryLimits['cat-transport']).toBe(15000);
    expect(built.categoryLimits['cat-food']).toBe(32500);
  });

  it('builds the aggressive saver budget from monthly income', () => {
    const built = buildBudgetFromTemplate(template('saver'), 100000, SEED_CATEGORIES);

    expect(built.amount).toBe(60000);
    expect(built.categoryLimits['cat-food']).toBe(22500);
    expect(built.categoryLimits['cat-shopping']).toBe(5000);
  });

  it('returns an empty plan when there is no income yet', () => {
    const built = buildBudgetFromTemplate(template('balanced'), 0, SEED_CATEGORIES);

    expect(built.amount).toBe(0);
    expect(built.categoryLimits).toEqual({});
  });
});
