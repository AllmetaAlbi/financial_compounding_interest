import { createConstantAssumptions, normalizeEconomicYears, type EconomicYear } from './economicScenario';

export interface ContributionPhase {
  id: string;
  startYear: number;
  monthlyContribution: number;
}

export interface CalculatorInput {
  initialCapital: number;
  annualInvestmentReturn: number;
  annualBankInterest: number;
  years: number;
  annualInflation: number;
  contributionsIndexedToInflation: boolean;
  phases: ContributionPhase[];
  annualAssumptions?: EconomicYear[];
}

export interface ProjectionPoint {
  month: number;
  year: number;
  investment: number;
  bank: number;
  contributed: number;
  realContributed: number;
  investmentEarnings: number;
  bankEarnings: number;
  realInvestment: number;
  realBank: number;
  realDifference: number;
  monthlyContribution: number;
  inflationFactor: number;
}

export interface ProjectionResult {
  points: ProjectionPoint[];
  final: ProjectionPoint;
}

const finiteAtLeast = (value: number, minimum: number): number =>
  Number.isFinite(value) ? Math.max(minimum, value) : minimum;

const validDuration = (years: number): number =>
  Math.min(80, Math.max(1, Math.floor(finiteAtLeast(years, 1))));

export const monthlyRateFromAnnualPercentage = (percentage: number): number =>
  Math.pow(1 + finiteAtLeast(percentage, -99.99) / 100, 1 / 12) - 1;

export const normalizePhases = (phases: ContributionPhase[], years: number): ContributionPhase[] => {
  const validYears = validDuration(years);
  const latestUsableYear = Math.max(0, validYears - 1);
  const latestByYear = new Map<number, ContributionPhase>();
  phases.forEach((phase) => {
    const startYear = Math.min(latestUsableYear, Math.max(0, Math.floor(finiteAtLeast(phase.startYear, 0))));
    latestByYear.set(startYear, {
      ...phase,
      startYear,
      monthlyContribution: finiteAtLeast(phase.monthlyContribution, 0)
    });
  });
  if (!latestByYear.has(0)) {
    latestByYear.set(0, { id: 'phase-fillestare', startYear: 0, monthlyContribution: 0 });
  }
  return [...latestByYear.values()].sort((a, b) => a.startYear - b.startYear);
};

const contributionAtMonth = (phases: ContributionPhase[], month: number): number => {
  const elapsedYear = (month - 1) / 12;
  const active = phases.reduce(
    (selected, phase) => phase.startYear <= elapsedYear ? phase : selected,
    phases[0]
  );
  return active.monthlyContribution;
};

export const calculateInvestmentProjection = (rawInput: CalculatorInput): ProjectionResult => {
  const years = validDuration(rawInput.years);
  const initialCapital = finiteAtLeast(rawInput.initialCapital, 0);
  const phases = normalizePhases(rawInput.phases, years);
  const assumptions = normalizeEconomicYears(
    rawInput.annualAssumptions ?? createConstantAssumptions(
      years,
      rawInput.annualInvestmentReturn,
      rawInput.annualBankInterest,
      rawInput.annualInflation
    ),
    years,
    {
      investmentReturn: rawInput.annualInvestmentReturn,
      bankInterest: rawInput.annualBankInterest,
      inflation: rawInput.annualInflation
    }
  );
  const months = years * 12;
  let investment = initialCapital;
  let bank = initialCapital;
  let contributed = initialCapital;
  let realContributed = initialCapital;
  let inflationFactor = 1;
  const points: ProjectionPoint[] = [{
    month: 0,
    year: 0,
    investment,
    bank,
    contributed,
    realContributed,
    investmentEarnings: 0,
    bankEarnings: 0,
    realInvestment: investment,
    realBank: bank,
    realDifference: 0,
    monthlyContribution: phases[0].monthlyContribution,
    inflationFactor
  }];

  for (let month = 1; month <= months; month += 1) {
    const assumption = assumptions[Math.ceil(month / 12) - 1];
    const investmentRate = monthlyRateFromAnnualPercentage(assumption.investmentReturn);
    const bankRate = monthlyRateFromAnnualPercentage(assumption.bankInterest);
    const inflationRate = monthlyRateFromAnnualPercentage(assumption.inflation);
    const baseContribution = contributionAtMonth(phases, month);
    inflationFactor *= 1 + inflationRate;
    const monthlyContribution = rawInput.contributionsIndexedToInflation
      ? baseContribution * inflationFactor
      : baseContribution;
    investment = investment * (1 + investmentRate) + monthlyContribution;
    bank = bank * (1 + bankRate) + monthlyContribution;
    contributed += monthlyContribution;
    realContributed += monthlyContribution / inflationFactor;
    const realInvestment = investment / inflationFactor;
    const realBank = bank / inflationFactor;
    points.push({
      month,
      year: month / 12,
      investment,
      bank,
      contributed,
      realContributed,
      investmentEarnings: investment - contributed,
      bankEarnings: bank - contributed,
      realInvestment,
      realBank,
      realDifference: realInvestment - realBank,
      monthlyContribution,
      inflationFactor
    });
  }

  return { points, final: points[points.length - 1] };
};

export const calculateProjection = calculateInvestmentProjection;
