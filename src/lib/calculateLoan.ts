import type { EconomicYear } from './economicScenario';
import { monthlyRateFromAnnualPercentage } from './calculateInvestment';

export type LoanRegion = 'us' | 'europe' | 'germany' | 'albania' | 'custom';
export type LoanType = 'mortgage' | 'personal' | 'auto' | 'custom';
export type RateType = 'fixed' | 'variable';
export type RepaymentType = 'annuity' | 'linear' | 'interest_only';

export interface LoanInput {
  loanAmount: number;
  downPayment: number;
  annualInterestRate: number;
  termYears: number;
  rateType: RateType;
  repaymentType: RepaymentType;
  region: LoanRegion;
  loanType: LoanType;
  annualInflation: number;
  annualIncome?: number;
  extraMonthlyPayment?: number;
  economicYears?: EconomicYear[];
  propertyTaxPercent?: number;
  homeownersInsuranceAnnual?: number;
  pmiPercent?: number;
  hoaMonthly?: number;
  closingCostsPercent?: number;
  notaryFeesPercent?: number;
  landRegistryFeesPercent?: number;
  transferTaxPercent?: number;
  brokerFeePercent?: number;
  fixedInterestYears?: number;
}

export interface LoanPoint {
  month: number;
  year: number;
  balance: number;
  scheduledPayment: number;
  totalMonthlyPayment: number;
  principalPaid: number;
  interestPaid: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
  realPayment: number;
}

export interface LoanResult {
  points: LoanPoint[];
  financedAmount: number;
  monthlyPayment: number;
  totalInterest: number;
  totalCost: number;
  oneTimeCosts: number;
  recurringMonthlyCosts: number;
  remainingAfterFixedPeriod: number;
  debtToIncomeRatio?: number;
  payoffMonth: number;
}

const finiteAtLeast = (value: number | undefined, minimum: number): number =>
  Number.isFinite(value) ? Math.max(minimum, value as number) : minimum;

const validTerm = (years: number): number =>
  Math.min(50, Math.max(1, Math.floor(finiteAtLeast(years, 1))));

const amortizedPayment = (balance: number, monthlyRate: number, months: number): number => {
  if (balance <= 0 || months <= 0) return 0;
  if (monthlyRate === 0) return balance / months;
  return balance * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
};

const annualLoanRate = (input: LoanInput, year: number): number => {
  const base = Math.min(35, finiteAtLeast(input.annualInterestRate, 0));
  if (input.rateType === 'fixed') return base;
  const economic = input.economicYears;
  if (!economic?.length) return Math.min(35, base + (year - 1) * 0.15);
  const firstBankRate = economic[0]?.bankInterest ?? 0;
  const marketBankRate = economic[Math.min(year - 1, economic.length - 1)]?.bankInterest ?? firstBankRate;
  return Math.min(35, Math.max(0, base + marketBankRate - firstBankRate));
};

const recurringHousingCosts = (input: LoanInput, financedAmount: number): number => {
  if (input.region !== 'us' || input.loanType !== 'mortgage') return 0;
  const downPaymentShare = input.loanAmount > 0 ? finiteAtLeast(input.downPayment, 0) / input.loanAmount : 1;
  const pmi = downPaymentShare < 0.2 ? financedAmount * finiteAtLeast(input.pmiPercent, 0) / 100 / 12 : 0;
  return finiteAtLeast(input.loanAmount, 0) * finiteAtLeast(input.propertyTaxPercent, 0) / 100 / 12
    + finiteAtLeast(input.homeownersInsuranceAnnual, 0) / 12
    + finiteAtLeast(input.hoaMonthly, 0)
    + pmi;
};

const initialTransactionCosts = (input: LoanInput): number => {
  const propertyValue = finiteAtLeast(input.loanAmount, 0);
  if (input.region === 'us' && input.loanType === 'mortgage') {
    return propertyValue * finiteAtLeast(input.closingCostsPercent, 0) / 100;
  }
  if ((input.region === 'europe' || input.region === 'germany') && input.loanType === 'mortgage') {
    return propertyValue * (
      finiteAtLeast(input.notaryFeesPercent, 0)
      + finiteAtLeast(input.landRegistryFeesPercent, 0)
      + finiteAtLeast(input.transferTaxPercent, 0)
      + finiteAtLeast(input.brokerFeePercent, 0)
    ) / 100;
  }
  return 0;
};

export const calculateLoanProjection = (input: LoanInput): LoanResult => {
  const financedAmount = Math.max(0, finiteAtLeast(input.loanAmount, 0) - finiteAtLeast(input.downPayment, 0));
  const termYears = validTerm(input.termYears);
  const months = termYears * 12;
  const extraPayment = finiteAtLeast(input.extraMonthlyPayment, 0);
  const recurringMonthlyCosts = recurringHousingCosts(input, financedAmount);
  const oneTimeCosts = initialTransactionCosts(input);
  const initialMonthlyRate = monthlyRateFromAnnualPercentage(annualLoanRate(input, 1));
  const fixedAnnuityPayment = amortizedPayment(financedAmount, initialMonthlyRate, months);
  const fixedLinearPrincipal = financedAmount / months;
  let balance = financedAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  let inflationFactor = 1;
  let payoffMonth = months;
  const points: LoanPoint[] = [{
    month: 0,
    year: 0,
    balance,
    scheduledPayment: 0,
    totalMonthlyPayment: 0,
    principalPaid: 0,
    interestPaid: 0,
    cumulativePrincipal: 0,
    cumulativeInterest: 0,
    realPayment: 0
  }];

  for (let month = 1; month <= months; month += 1) {
    const year = Math.ceil(month / 12);
    const rate = monthlyRateFromAnnualPercentage(annualLoanRate(input, year));
    const inflation = input.economicYears?.[Math.min(year - 1, input.economicYears.length - 1)]?.inflation
      ?? finiteAtLeast(input.annualInflation, 0);
    inflationFactor *= 1 + monthlyRateFromAnnualPercentage(inflation);
    if (balance <= 0) {
      points.push({
        month,
        year: month / 12,
        balance: 0,
        scheduledPayment: 0,
        totalMonthlyPayment: 0,
        principalPaid: 0,
        interestPaid: 0,
        cumulativePrincipal,
        cumulativeInterest,
        realPayment: 0
      });
      continue;
    }

    const interestPaid = balance * rate;
    let scheduledPrincipal = 0;
    if (input.repaymentType === 'annuity') {
      const contractualPayment = input.rateType === 'fixed'
        ? fixedAnnuityPayment
        : amortizedPayment(balance, rate, months - month + 1);
      scheduledPrincipal = Math.max(0, contractualPayment - interestPaid);
    } else if (input.repaymentType === 'linear') {
      scheduledPrincipal = fixedLinearPrincipal;
    } else if (month === months) {
      scheduledPrincipal = balance;
    }
    const principalPaid = Math.min(balance, scheduledPrincipal + extraPayment);
    const scheduledPayment = interestPaid + principalPaid;
    balance = Math.max(0, balance - principalPaid);
    if (balance < 0.000001) balance = 0;
    cumulativeInterest += interestPaid;
    cumulativePrincipal += principalPaid;
    if (balance === 0 && payoffMonth === months) payoffMonth = month;
    const totalMonthlyPayment = scheduledPayment + recurringMonthlyCosts;
    points.push({
      month,
      year: month / 12,
      balance,
      scheduledPayment,
      totalMonthlyPayment,
      principalPaid,
      interestPaid,
      cumulativePrincipal,
      cumulativeInterest,
      realPayment: totalMonthlyPayment / inflationFactor
    });
  }

  const paidRecurring = points.reduce((total, point) => total + (point.balance > 0 || point.principalPaid > 0 ? recurringMonthlyCosts : 0), 0);
  const fixedPeriodMonth = Math.min(months, validTerm(input.fixedInterestYears ?? termYears) * 12);
  const firstPayment = points[1]?.totalMonthlyPayment ?? 0;
  return {
    points,
    financedAmount,
    monthlyPayment: firstPayment,
    totalInterest: cumulativeInterest,
    totalCost: financedAmount + cumulativeInterest + oneTimeCosts + paidRecurring,
    oneTimeCosts,
    recurringMonthlyCosts,
    remainingAfterFixedPeriod: points[fixedPeriodMonth]?.balance ?? 0,
    debtToIncomeRatio: input.annualIncome && input.annualIncome > 0
      ? firstPayment / (input.annualIncome / 12) * 100
      : undefined,
    payoffMonth
  };
};
