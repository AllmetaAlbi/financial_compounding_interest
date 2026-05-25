import { calculateInvestmentProjection, monthlyRateFromAnnualPercentage, type ContributionPhase } from './calculateInvestment';
import { calculateLoanProjection, type LoanInput } from './calculateLoan';
import type { EconomicYear } from './economicScenario';

export interface StrategyInput {
  monthlySurplus: number;
  investmentAllocationPercent: number;
  loan: LoanInput;
  assumptions: EconomicYear[];
}

export interface NetWorthPoint {
  month: number;
  year: number;
  investmentPortfolio: number;
  bankBalance: number;
  remainingLoanBalance: number;
  netWorth: number;
}

export interface StrategyResult {
  key: string;
  label: string;
  investmentAllocationPercent: number;
  points: NetWorthPoint[];
  finalNetWorth: number;
  payoffMonth: number;
  interestSaved: number;
  investmentValue: number;
  bankValue: number;
}

const allocation = (value: number): number =>
  Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));

const buildStrategy = (
  key: string,
  label: string,
  allocationPercent: number,
  input: StrategyInput,
  baseInterest: number
): StrategyResult => {
  const investmentShare = allocation(allocationPercent);
  const monthlySurplus = Math.max(0, Number.isFinite(input.monthlySurplus) ? input.monthlySurplus : 0);
  const investmentContribution = monthlySurplus * investmentShare / 100;
  const extraRepayment = monthlySurplus - investmentContribution;
  const phases: ContributionPhase[] = [{ id: `strategy-${key}`, startYear: 0, monthlyContribution: investmentContribution }];
  const investment = calculateInvestmentProjection({
    initialCapital: 0,
    annualInvestmentReturn: input.assumptions[0]?.investmentReturn ?? 0,
    annualBankInterest: input.assumptions[0]?.bankInterest ?? 0,
    annualInflation: input.assumptions[0]?.inflation ?? 0,
    years: input.loan.termYears,
    contributionsIndexedToInflation: false,
    phases,
    annualAssumptions: input.assumptions
  });
  const loan = calculateLoanProjection({ ...input.loan, extraMonthlyPayment: extraRepayment, economicYears: input.assumptions });
  let bankBalance = 0;
  const points = investment.points.map((point, index) => {
    if (point.month > 0) {
      const assumption = input.assumptions[Math.min(Math.ceil(point.month / 12) - 1, input.assumptions.length - 1)];
      const bankRate = monthlyRateFromAnnualPercentage(assumption?.bankInterest ?? 0);
      bankBalance *= 1 + bankRate;
      if (point.month > loan.payoffMonth) bankBalance += extraRepayment;
    }
    const remainingLoanBalance = loan.points[index]?.balance ?? 0;
    return {
      month: point.month,
      year: point.year,
      investmentPortfolio: point.investment,
      bankBalance,
      remainingLoanBalance,
      netWorth: point.investment + bankBalance - remainingLoanBalance
    };
  });
  return {
    key,
    label,
    investmentAllocationPercent: investmentShare,
    points,
    finalNetWorth: points[points.length - 1].netWorth,
    payoffMonth: loan.payoffMonth,
    interestSaved: Math.max(0, baseInterest - loan.totalInterest),
    investmentValue: investment.final.investment,
    bankValue: points[points.length - 1].bankBalance
  };
};

export const calculateNetWorthProjection = (input: StrategyInput): StrategyResult[] => {
  const baseline = calculateLoanProjection({ ...input.loan, extraMonthlyPayment: 0, economicYears: input.assumptions });
  return [
    buildStrategy('invest', 'Investim i tepricës mujore', 100, input, baseline.totalInterest),
    buildStrategy('repay', 'Shlyerje e përshpejtuar', 0, input, baseline.totalInterest),
    buildStrategy('split', 'Ndarje 50 / 50', 50, input, baseline.totalInterest),
    buildStrategy('custom', 'Ndarja juaj', input.investmentAllocationPercent, input, baseline.totalInterest)
  ];
};
