export type AssumptionMode = 'constant' | 'yearly' | 'scenario';

export type ScenarioKey =
  | 'conservative'
  | 'balanced'
  | 'optimistic'
  | 'high_inflation'
  | 'recession'
  | 'stagflation';

export interface EconomicYear {
  year: number;
  investmentReturn: number;
  bankInterest: number;
  inflation: number;
}

interface ScenarioProfile {
  label: string;
  description: string;
  returnMean: number;
  returnVolatility: number;
  inflationMean: number;
  inflationVolatility: number;
  bankBase: number;
}

export const SCENARIO_PROFILES: Record<ScenarioKey, ScenarioProfile> = {
  conservative: {
    label: 'Konservator',
    description: 'Rritje më e kujdesshme, me luhatje të kufizuara dhe presion normal mbi çmimet.',
    returnMean: 4,
    returnVolatility: 6,
    inflationMean: 2,
    inflationVolatility: 0.7,
    bankBase: 1.8
  },
  balanced: {
    label: 'I balancuar',
    description: 'Supozim afatgjatë i diversifikuar, me vite pozitive dhe negative.',
    returnMean: 7,
    returnVolatility: 12,
    inflationMean: 2.3,
    inflationVolatility: 1,
    bankBase: 2.1
  },
  optimistic: {
    label: 'Optimist',
    description: 'Rritje më e lartë e pritshme, por me luhatje më të forta të portofolit.',
    returnMean: 9,
    returnVolatility: 16,
    inflationMean: 2.4,
    inflationVolatility: 1,
    bankBase: 2.2
  },
  high_inflation: {
    label: 'Inflacion i lartë',
    description: 'Çmimet rriten ndjeshëm dhe interesat bankare reagojnë vetëm pjesërisht.',
    returnMean: 6,
    returnVolatility: 13,
    inflationMean: 5.8,
    inflationVolatility: 1.8,
    bankBase: 3.8
  },
  recession: {
    label: 'Recesion',
    description: 'Fillim i vështirë për tregjet, i ndjekur nga rikuperim gradual.',
    returnMean: 4,
    returnVolatility: 12,
    inflationMean: 1.6,
    inflationVolatility: 1.1,
    bankBase: 1.3
  },
  stagflation: {
    label: 'Stagflacion',
    description: 'Rritje e dobët e aktiveve ndërsa inflacioni mbetet i lartë.',
    returnMean: 2.5,
    returnVolatility: 11,
    inflationMean: 5.2,
    inflationVolatility: 1.5,
    bankBase: 3.2
  }
};

const clamp = (value: number, minimum: number, maximum: number): number =>
  Math.min(maximum, Math.max(minimum, Number.isFinite(value) ? value : minimum));

const duration = (years: number): number =>
  Math.min(80, Math.max(1, Math.floor(Number.isFinite(years) ? years : 1)));

const seededRandom = (seed: number) => {
  let current = Math.floor(seed) || 1;
  return () => {
    current += 0x6d2b79f5;
    let result = Math.imul(current ^ (current >>> 15), 1 | current);
    result ^= result + Math.imul(result ^ (result >>> 7), 61 | result);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
};

const variation = (random: () => number): number =>
  (random() + random() + random() - 1.5) / 1.5;

export const createConstantAssumptions = (
  years: number,
  investmentReturn: number,
  bankInterest: number,
  inflation: number
): EconomicYear[] => Array.from({ length: duration(years) }, (_, index) => ({
  year: index + 1,
  investmentReturn: clamp(investmentReturn, -99, 100),
  bankInterest: clamp(bankInterest, -99, 100),
  inflation: clamp(inflation, 0, 100)
}));

export const normalizeEconomicYears = (
  assumptions: EconomicYear[],
  years: number,
  fallback: Pick<EconomicYear, 'investmentReturn' | 'bankInterest' | 'inflation'>
): EconomicYear[] => {
  const latestByYear = new Map<number, EconomicYear>();
  assumptions.forEach((assumption) => {
    const year = Math.min(duration(years), Math.max(1, Math.floor(assumption.year)));
    latestByYear.set(year, {
      year,
      investmentReturn: clamp(assumption.investmentReturn, -99, 100),
      bankInterest: clamp(assumption.bankInterest, -99, 100),
      inflation: clamp(assumption.inflation, 0, 100)
    });
  });
  return Array.from({ length: duration(years) }, (_, index) => latestByYear.get(index + 1) ?? {
    year: index + 1,
    investmentReturn: clamp(fallback.investmentReturn, -99, 100),
    bankInterest: clamp(fallback.bankInterest, -99, 100),
    inflation: clamp(fallback.inflation, 0, 100)
  });
};

export const generateEconomicScenario = (
  years: number,
  scenario: ScenarioKey,
  seed: number
): EconomicYear[] => {
  const profile = SCENARIO_PROFILES[scenario];
  const random = seededRandom(seed + scenario.length * 173);
  return Array.from({ length: duration(years) }, (_, index) => {
    const recessionShock = scenario === 'recession' && index < 2 ? -14 + index * 5 : 0;
    const inflationShock = scenario === 'recession' && index < 2 ? -0.7 : 0;
    const investmentReturn = profile.returnMean + profile.returnVolatility * variation(random) + recessionShock;
    const inflation = profile.inflationMean + profile.inflationVolatility * variation(random) + inflationShock;
    const bankInterest = profile.bankBase + Math.max(0, inflation - profile.inflationMean) * 0.55 + variation(random) * 0.45;
    return {
      year: index + 1,
      investmentReturn: clamp(investmentReturn, -45, 38),
      bankInterest: clamp(bankInterest, 0, 14),
      inflation: clamp(inflation, 0, 14)
    };
  });
};
