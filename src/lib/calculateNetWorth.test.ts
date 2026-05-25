import { describe, expect, it } from 'vitest';
import { calculateNetWorthProjection } from './calculateNetWorth';

describe('krahasimi i strategjive', () => {
  it('krahason investimin dhe shlyerjen me të njëjtat supozime', () => {
    const strategies = calculateNetWorthProjection({
      monthlySurplus: 500,
      investmentAllocationPercent: 30,
      assumptions: Array.from({ length: 10 }, (_, index) => ({
        year: index + 1,
        investmentReturn: 0,
        bankInterest: 0,
        inflation: 0
      })),
      loan: {
        loanAmount: 100000,
        downPayment: 0,
        annualInterestRate: 8,
        termYears: 10,
        rateType: 'fixed',
        repaymentType: 'annuity',
        region: 'custom',
        loanType: 'custom',
        annualInflation: 0
      }
    });
    const repay = strategies.find((strategy) => strategy.key === 'repay');
    const invest = strategies.find((strategy) => strategy.key === 'invest');

    expect(strategies).toHaveLength(4);
    expect(repay?.interestSaved).toBeGreaterThan(0);
    expect(repay?.payoffMonth).toBeLessThan(invest?.payoffMonth ?? 0);
    expect(repay?.points[repay.points.length - 1].bankBalance).toBeGreaterThan(0);
  });
});
