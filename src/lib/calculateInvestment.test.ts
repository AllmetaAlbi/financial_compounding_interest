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

    expect(result.points[1].monthlyContribution).toBeGreaterThan(100);
    expect(result.points[1].monthlyContribution / result.points[1].inflationFactor).toBeCloseTo(100, 8);
    expect(result.points[61].monthlyContribution).toBeGreaterThan(300);
  });

  it('normalizon vite dhe shuma të pavlefshme pa lejuar vlera negative', () => {
    const phases = normalizePhases([{ id: 'a', startYear: -2, monthlyContribution: -100 }], 20);
    expect(phases[0]).toMatchObject({ startYear: 0, monthlyContribution: 0 });
  });

  it('mban vlerat nominale dhe reale identike kur normat janë zero', () => {
    const result = calculateProjection({
      initialCapital: 1000,
      annualInvestmentReturn: 0,
      annualBankInterest: 0,
      years: 1,
      annualInflation: 0,
      contributionsIndexedToInflation: false,
      phases: [{ id: 'a', startYear: 0, monthlyContribution: 100 }]
    });

    expect(result.final.investment).toBeCloseTo(2200, 8);
    expect(result.final.bank).toBeCloseTo(2200, 8);
    expect(result.final.contributed).toBeCloseTo(2200, 8);
    expect(result.final.realInvestment).toBeCloseTo(result.final.investment, 8);
    expect(result.final.realBank).toBeCloseTo(result.final.bank, 8);
    expect(result.final.realDifference).toBeCloseTo(0, 8);
  });

  it('llogarit bankën me normën e saj të interesit', () => {
    const result = calculateProjection({
      initialCapital: 10000,
      annualInvestmentReturn: 0,
      annualBankInterest: 5,
      years: 1,
      annualInflation: 0,
      contributionsIndexedToInflation: false,
      phases: [{ id: 'a', startYear: 0, monthlyContribution: 0 }]
    });

    expect(result.final.bank).toBeGreaterThan(result.final.investment);
    expect(result.final.bank).toBeCloseTo(10500, 8);
  });

  it('përdor norma të ndryshme për secilin vit', () => {
    const result = calculateProjection({
      initialCapital: 100,
      annualInvestmentReturn: 0,
      annualBankInterest: 0,
      years: 2,
      annualInflation: 0,
      contributionsIndexedToInflation: false,
      phases: [{ id: 'a', startYear: 0, monthlyContribution: 0 }],
      annualAssumptions: [
        { year: 1, investmentReturn: 0, bankInterest: 0, inflation: 0 },
        { year: 2, investmentReturn: 100, bankInterest: 0, inflation: 0 }
      ]
    });

    expect(result.points[12].investment).toBeCloseTo(100, 8);
    expect(result.final.investment).toBeCloseTo(200, 8);
    expect(result.final.bank).toBeCloseTo(100, 8);
  });

  it('rendit fazat, zgjidh dublikatën e fundit dhe kufizon fazat jashtë periudhës', () => {
    const phases = normalizePhases(
      [
        { id: 'a', startYear: 5, monthlyContribution: 200 },
        { id: 'b', startYear: 0, monthlyContribution: 100 },
        { id: 'c', startYear: 5, monthlyContribution: 300 },
        { id: 'd', startYear: 99, monthlyContribution: 400 }
      ],
      10
    );

    expect(phases.map((phase) => phase.startYear)).toEqual([0, 5, 9]);
    expect(phases[1].monthlyContribution).toBe(300);
    expect(phases[2].monthlyContribution).toBe(400);
  });

  it('rikthen një fazë fillestare kur përdoruesi heq vitin zero', () => {
    const phases = normalizePhases([{ id: 'a', startYear: 5, monthlyContribution: 200 }], 10);

    expect(phases[0]).toMatchObject({ startYear: 0, monthlyContribution: 0 });
    expect(phases[1]).toMatchObject({ startYear: 5, monthlyContribution: 200 });
  });

  it('qëndron e qëndrueshme me hyrje të pavlefshme dhe periudhë pesëdhjetëvjeçare', () => {
    const invalid = calculateProjection({
      initialCapital: Number.NaN,
      annualInvestmentReturn: -1,
      annualBankInterest: -2,
      years: 0,
      annualInflation: -3,
      contributionsIndexedToInflation: false,
      phases: [{ id: 'a', startYear: -5, monthlyContribution: -10 }]
    });
    const longTerm = calculateProjection({
      initialCapital: 1000,
      annualInvestmentReturn: 7,
      annualBankInterest: 2,
      years: 50,
      annualInflation: 2,
      contributionsIndexedToInflation: true,
      phases: [{ id: 'a', startYear: 0, monthlyContribution: 100 }]
    });

    expect(invalid.points).toHaveLength(13);
    expect(Number.isFinite(invalid.final.investment)).toBe(true);
    expect(invalid.final.investment).toBeGreaterThanOrEqual(0);
    expect(longTerm.points).toHaveLength(601);
    expect(Number.isFinite(longTerm.final.realInvestment)).toBe(true);
  });
});
