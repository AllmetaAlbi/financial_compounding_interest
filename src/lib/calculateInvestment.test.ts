import { describe, expect, it } from 'vitest';
import { calculateProjection, monthlyRateFromAnnualPercentage, normalizePhases } from './calculateInvestment';

describe('llogaritja e investimit', () => {
  it('përdor normën mujore ekuivalente të normës vjetore', () => {
    expect(monthlyRateFromAnnualPercentage(12)).toBeCloseTo(Math.pow(1.12, 1 / 12) - 1, 10);
  });

  it('rrit kapitalin muaj pas muaji dhe llogarit diferencën reale', () => {
    const result = calculateProjection({
      initialCapital: 10000,
      annualInvestmentReturn: 7,
      annualBankInterest: 2,
      years: 10,
      annualInflation: 2.5,
      contributionsIndexedToInflation: false,
      phases: [{ id: 'a', startYear: 0, monthlyContribution: 200 }]
    });

    expect(result.points).toHaveLength(121);
    expect(result.final.investment).toBeGreaterThan(result.final.bank);
    expect(result.final.realInvestment).toBeLessThan(result.final.investment);
    expect(result.final.realDifference).toBeGreaterThan(0);
  });

  it('zbaton fazat e kontributeve dhe indeksimin me inflacion', () => {
    const result = calculateProjection({
      initialCapital: 0,
      annualInvestmentReturn: 0,
      annualBankInterest: 0,
      years: 6,
      annualInflation: 3,
      contributionsIndexedToInflation: true,
      phases: [
        { id: 'a', startYear: 0, monthlyContribution: 100 },
        { id: 'b', startYear: 5, monthlyContribution: 300 }
      ]
    });

    expect(result.points[1].monthlyContribution).toBe(100);
    expect(result.points[61].monthlyContribution).toBeGreaterThan(300);
  });

  it('normalizon vite dhe shuma të pavlefshme pa lejuar vlera negative', () => {
    const phases = normalizePhases([{ id: 'a', startYear: -2, monthlyContribution: -100 }], 20);
    expect(phases[0]).toMatchObject({ startYear: 0, monthlyContribution: 0 });
  });
});
