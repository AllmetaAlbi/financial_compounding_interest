import { describe, expect, it } from 'vitest';
import { calculateLoanProjection, type LoanInput } from './calculateLoan';

const baseLoan: LoanInput = {
  loanAmount: 100000,
  downPayment: 0,
  annualInterestRate: 0,
  termYears: 10,
  rateType: 'fixed',
  repaymentType: 'annuity',
  region: 'custom',
  loanType: 'custom',
  annualInflation: 0
};

describe('llogaritja e kredisë', () => {
  it('llogarit saktë një kredi pa interes', () => {
    const result = calculateLoanProjection(baseLoan);

    expect(result.monthlyPayment).toBeCloseTo(100000 / 120, 8);
    expect(result.totalInterest).toBeCloseTo(0, 8);
    expect(result.points[result.points.length - 1].balance).toBe(0);
  });

  it('nuk lejon pagesën shtesë të krijojë balancë negative', () => {
    const result = calculateLoanProjection({ ...baseLoan, extraMonthlyPayment: 200000 });

    expect(result.payoffMonth).toBe(1);
    expect(result.points.every((point) => point.balance >= 0)).toBe(true);
  });

  it('përfshin kostot hipotekare amerikane dhe PMI kur parapagimi është i ulët', () => {
    const result = calculateLoanProjection({
      ...baseLoan,
      loanAmount: 300000,
      downPayment: 30000,
      region: 'us',
      loanType: 'mortgage',
      propertyTaxPercent: 1,
      homeownersInsuranceAnnual: 1200,
      pmiPercent: 0.5,
      hoaMonthly: 50,
      closingCostsPercent: 3
    });

    expect(result.recurringMonthlyCosts).toBeGreaterThan(0);
    expect(result.oneTimeCosts).toBeCloseTo(9000, 8);
    expect(result.totalCost).toBeGreaterThan(result.financedAmount);
  });
});
