export const LABELS = {
  portfolio: 'Portofoli',
  realPortfolio: 'Portofoli (Inflacion)',
  bankPortfolio: 'Portofoli Bankar',
  realBankPortfolio: 'Portofoli Bankar (Inflacion)',
  simpleComparison: 'Krahasim i thjeshtë',
  details: 'Detaje',
  realDifference: 'Investim vs bankë reale',
  monthlyContribution: 'Kontributi mujor',
  fixedContributions: 'Kontribute fikse nominale',
  indexedContributions: 'Kontributet rriten me inflacion'
} as const;

export const CHART_COLORS = {
  portfolio: '#2364f5',
  bankPortfolio: '#64748b',
  contributed: '#f59e0b',
  realPortfolio: '#0f9d83',
  realBankPortfolio: '#7c3aed',
  contribution: '#0f9d83'
} as const;

export const formatEuro = (value: number): string => new Intl.NumberFormat('sq-AL', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
}).format(value);

export const formatShortEuro = (value: number): string =>
  Math.abs(value) >= 1000 ? `${(value / 1000).toFixed(0)} mijë €` : `${value.toFixed(0)} €`;
