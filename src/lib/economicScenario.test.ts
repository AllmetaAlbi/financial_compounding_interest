import { describe, expect, it } from 'vitest';
import { generateEconomicScenario, normalizeEconomicYears } from './economicScenario';

describe('skenarët ekonomikë', () => {
  it('gjeneron të njëjtat norma për të njëjtin skenar dhe farë', () => {
    const first = generateEconomicScenario(10, 'balanced', 42);
    const second = generateEconomicScenario(10, 'balanced', 42);

    expect(first).toEqual(second);
    expect(first).toHaveLength(10);
  });

  it('mban norma të vlefshme edhe në skenarë me presion të lartë', () => {
    const scenario = generateEconomicScenario(50, 'stagflation', 9);

    expect(scenario.every((year) => year.inflation >= 0 && year.bankInterest >= 0)).toBe(true);
    expect(scenario.every((year) => Number.isFinite(year.investmentReturn))).toBe(true);
  });

  it('largon vitet e dyfishta duke ruajtur hyrjen e fundit', () => {
    const years = normalizeEconomicYears([
      { year: 1, investmentReturn: 3, bankInterest: 1, inflation: 2 },
      { year: 1, investmentReturn: 6, bankInterest: 2, inflation: 3 }
    ], 2, { investmentReturn: 4, bankInterest: 1, inflation: 2 });

    expect(years[0].investmentReturn).toBe(6);
    expect(years[1].investmentReturn).toBe(4);
  });
});
