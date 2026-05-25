import { lazy, Suspense, useMemo, useState } from 'react';
import { ArrowRightLeft, Banknote, Coins, Landmark, LineChart as LineChartIcon, PiggyBank, TrendingUp } from 'lucide-react';
import { ContributionSchedule } from './components/ContributionSchedule';
import { MetricCard } from './components/MetricCard';
import { NumberField } from './components/NumberField';
import { Toggle } from './components/Toggle';
import { calculateProjection, normalizePhases, type CalculatorInput, type ContributionPhase } from './lib/calculateInvestment';
import { formatEuro, LABELS } from './lib/presentation';

const GrowthChart = lazy(() => import('./components/Charts').then((module) => ({ default: module.GrowthChart })));
const ContributionChart = lazy(() => import('./components/Charts').then((module) => ({ default: module.ContributionChart })));

const initialPhases: ContributionPhase[] = [
  { id: 'fillimi', startYear: 0, monthlyContribution: 250 },
  { id: 'rritja', startYear: 5, monthlyContribution: 400 },
  { id: 'qellimi', startYear: 10, monthlyContribution: 550 }
];

export default function App() {
  const [parameters, setParameters] = useState<Omit<CalculatorInput, 'phases' | 'contributionsIndexedToInflation'>>({
    initialCapital: 10000,
    annualInvestmentReturn: 7,
    annualBankInterest: 2,
    years: 25,
    annualInflation: 2.5
  });
  const [phases, setPhases] = useState(initialPhases);
  const [showRealValues, setShowRealValues] = useState(false);
  const [indexedContributions, setIndexedContributions] = useState(false);

  const validPhases = useMemo(() => normalizePhases(phases, parameters.years), [phases, parameters.years]);
  const result = useMemo(() => calculateProjection({
    ...parameters,
    phases: validPhases,
    contributionsIndexedToInflation: indexedContributions
  }), [parameters, validPhases, indexedContributions]);

  const updateParameter = <K extends keyof typeof parameters>(key: K, value: number) => {
    const normalizedValue = key === 'years' ? Math.floor(value) : value;
    setParameters((current) => ({ ...current, [key]: normalizedValue }));
    if (key === 'years') {
      setPhases((current) => normalizePhases(current, normalizedValue));
    }
  };

  const displayedBalance = showRealValues ? result.final.realInvestment : result.final.investment;
  const displayedContributed = showRealValues ? result.final.realContributed : result.final.contributed;
  const displayedEarnings = displayedBalance - displayedContributed;

  return (
    <main className="min-h-screen">
      <header className="border-b border-white/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-white">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-electric">Financa personale</p>
              <p className="text-sm font-semibold text-ink">Planifikim afatgjatë</p>
            </div>
          </div>
          <p className="hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-500 md:block">
            Llogaritje mujore me inflacion
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 pb-12 pt-10 lg:px-8">
        <section className="mb-9 max-w-4xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-electric">Investim apo bankë?</p>
          <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Kalkulator Interaktiv i Interesit të Akumuluar
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
            Krahasoni rritjen e investimit me kursimet bankare dhe shihni ndikimin real të inflacionit gjatë viteve.
          </p>
        </section>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="min-w-0 space-y-5 xl:sticky xl:top-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <h2 className="mb-5 text-lg font-semibold text-ink">Parametrat kryesorë</h2>
              <div className="space-y-4">
                <NumberField label="Kapitali fillestar" suffix="€" value={parameters.initialCapital} min={0} step={100} onChange={(value) => updateParameter('initialCapital', value)} />
                <NumberField label="Kthimi vjetor nga investimi" suffix="%" value={parameters.annualInvestmentReturn} min={-99} max={100} step={0.1} onChange={(value) => updateParameter('annualInvestmentReturn', value)} />
                <NumberField label="Interesi vjetor në bankë" suffix="%" value={parameters.annualBankInterest} min={-99} max={100} step={0.1} onChange={(value) => updateParameter('annualBankInterest', value)} />
                <NumberField label="Periudha e investimit" suffix="vite" value={parameters.years} min={1} max={80} onChange={(value) => updateParameter('years', value)} />
                <NumberField label="Supozimi i inflacionit" suffix="%" value={parameters.annualInflation} min={0} max={100} step={0.1} onChange={(value) => updateParameter('annualInflation', value)} />
              </div>
              <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-600">Paraqitja e vlerave</p>
                  <Toggle active={showRealValues} left="Vlera nominale" right="Vlera reale" onChange={setShowRealValues} />
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-600">Rritja e kontributeve</p>
                  <Toggle active={indexedContributions} left={LABELS.fixedContributions} right={LABELS.indexedContributions} onChange={setIndexedContributions} />
                </div>
              </div>
            </section>
            <ContributionSchedule phases={validPhases} years={parameters.years} onChange={setPhases} />
          </aside>

          <section className="min-w-0 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <MetricCard
                label="Bilanci final"
                value={formatEuro(displayedBalance)}
                helper={showRealValues ? 'Vlerë e korrigjuar për inflacion' : 'Vlerë nominale e investimit'}
                icon={PiggyBank}
                accent="blue"
              />
              <MetricCard label="Totali i kontribuar" value={formatEuro(displayedContributed)} helper={showRealValues ? 'Vlera e korrigjuar për inflacion' : 'Kapital dhe pagesa mujore'} icon={Coins} />
              <MetricCard label="Fitimet nga investimi" value={formatEuro(displayedEarnings)} helper={showRealValues ? 'Fitim real pas inflacionit' : 'Fitim nominal'} icon={LineChartIcon} accent="green" />
              <MetricCard label={LABELS.realPortfolio} value={formatEuro(result.final.realInvestment)} helper="Vlera reale e portofolit" icon={TrendingUp} accent="green" />
              <MetricCard label={LABELS.realBankPortfolio} value={formatEuro(result.final.realBank)} helper={`Fitime nominale: ${formatEuro(result.final.bankEarnings)}`} icon={Landmark} />
              <MetricCard label={LABELS.realDifference} value={formatEuro(result.final.realDifference)} helper="Diferenca reale ndaj bankës" icon={ArrowRightLeft} accent="blue" />
            </div>

            <Suspense fallback={<ChartLoading />}>
              <GrowthChart points={result.points} />
              <ContributionChart points={result.points} phases={validPhases} />
            </Suspense>

            <section className="flex flex-col gap-4 rounded-2xl bg-ink p-6 text-white shadow-soft md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-300">Diferenca reale pas {parameters.years} viteve</p>
                <p className="mt-2 text-3xl font-semibold">{formatEuro(result.final.realDifference)}</p>
              </div>
              <div className="max-w-md text-sm leading-relaxed text-slate-300">
                Rezultatet janë simulime bazuar në supozimet tuaja. Kthimet e investimit dhe inflacioni mund të ndryshojnë me kalimin e kohës.
              </div>
              <Banknote className="hidden h-9 w-9 text-blue-300 lg:block" />
            </section>
          </section>
        </div>
      </div>
    </main>
  );
}

function ChartLoading() {
  return <div className="rounded-2xl border border-slate-100 bg-white p-8 text-sm text-slate-500 shadow-soft">Po përgatiten grafikët...</div>;
}
