import { lazy, Suspense, useMemo, useState } from 'react';
import { ArrowRightLeft, Banknote, Coins, Landmark, LineChart as LineChartIcon, PiggyBank, TrendingUp } from 'lucide-react';
import { ContributionSchedule } from './components/ContributionSchedule';
import { EconomicModelPanel } from './components/EconomicModelPanel';
import { MetricCard } from './components/MetricCard';
import { NumberField } from './components/NumberField';
import { Toggle } from './components/Toggle';
import { WorkspaceTabs, type WorkspaceTab } from './components/WorkspaceTabs';
import { calculateInvestmentProjection, normalizePhases, type CalculatorInput, type ContributionPhase } from './lib/calculateInvestment';
import { calculateLoanProjection, type LoanInput } from './lib/calculateLoan';
import { calculateNetWorthProjection } from './lib/calculateNetWorth';
import {
  createConstantAssumptions,
  generateEconomicScenario,
  normalizeEconomicYears,
  SCENARIO_PROFILES,
  type AssumptionMode,
  type EconomicYear,
  type ScenarioKey
} from './lib/economicScenario';
import { formatEuro, LABELS } from './lib/presentation';

const GrowthChart = lazy(() => import('./components/Charts').then((module) => ({ default: module.GrowthChart })));
const ContributionChart = lazy(() => import('./components/Charts').then((module) => ({ default: module.ContributionChart })));
const ScenarioChart = lazy(() => import('./components/Charts').then((module) => ({ default: module.ScenarioChart })));
const ScenarioComparisonChart = lazy(() => import('./components/Charts').then((module) => ({ default: module.ScenarioComparisonChart })));
const LoanWorkspace = lazy(() => import('./components/LoanWorkspace').then((module) => ({ default: module.LoanWorkspace })));
const StrategyWorkspace = lazy(() => import('./components/StrategyWorkspace').then((module) => ({ default: module.StrategyWorkspace })));

const initialPhases: ContributionPhase[] = [
  { id: 'fillimi', startYear: 0, monthlyContribution: 250 },
  { id: 'rritja', startYear: 5, monthlyContribution: 400 },
  { id: 'qellimi', startYear: 10, monthlyContribution: 550 }
];

const initialParameters: Omit<CalculatorInput, 'phases' | 'contributionsIndexedToInflation' | 'annualAssumptions'> = {
  initialCapital: 10000,
  annualInvestmentReturn: 7,
  annualBankInterest: 2,
  years: 25,
  annualInflation: 2.5
};

const initialLoan: LoanInput = {
  loanAmount: 350000,
  downPayment: 70000,
  annualInterestRate: 3.5,
  termYears: 25,
  rateType: 'fixed',
  repaymentType: 'annuity',
  region: 'germany',
  loanType: 'mortgage',
  annualInflation: 2.5,
  annualIncome: 72000,
  notaryFeesPercent: 1.5,
  landRegistryFeesPercent: 0.5,
  transferTaxPercent: 5,
  brokerFeePercent: 0,
  fixedInterestYears: 10,
  propertyTaxPercent: 1.1,
  homeownersInsuranceAnnual: 1200,
  pmiPercent: 0.6,
  hoaMonthly: 0,
  closingCostsPercent: 3
};

const validTabs: WorkspaceTab[] = ['investime', 'banke', 'kredi', 'strategji'];

const tabFromHash = (): WorkspaceTab => {
  const hash = window.location.hash.replace('#', '') as WorkspaceTab;
  return validTabs.includes(hash) ? hash : 'investime';
};

const buildAssumptions = (
  years: number,
  mode: AssumptionMode,
  scenario: ScenarioKey,
  seed: number,
  manualAssumptions: EconomicYear[],
  parameters: typeof initialParameters
): EconomicYear[] => {
  if (mode === 'scenario') return generateEconomicScenario(years, scenario, seed);
  if (mode === 'yearly') return normalizeEconomicYears(manualAssumptions, years, {
    investmentReturn: parameters.annualInvestmentReturn,
    bankInterest: parameters.annualBankInterest,
    inflation: parameters.annualInflation
  });
  return createConstantAssumptions(years, parameters.annualInvestmentReturn, parameters.annualBankInterest, parameters.annualInflation);
};

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(tabFromHash);
  const [parameters, setParameters] = useState(initialParameters);
  const [phases, setPhases] = useState(initialPhases);
  const [showRealValues, setShowRealValues] = useState(false);
  const [indexedContributions, setIndexedContributions] = useState(false);
  const [assumptionMode, setAssumptionMode] = useState<AssumptionMode>('constant');
  const [scenario, setScenario] = useState<ScenarioKey>('balanced');
  const [scenarioSeed, setScenarioSeed] = useState(42);
  const [manualAssumptions, setManualAssumptions] = useState<EconomicYear[]>(
    createConstantAssumptions(initialParameters.years, initialParameters.annualInvestmentReturn, initialParameters.annualBankInterest, initialParameters.annualInflation)
  );
  const [loan, setLoan] = useState(initialLoan);
  const [monthlySurplus, setMonthlySurplus] = useState(450);
  const [strategyAllocation, setStrategyAllocation] = useState(50);

  const validPhases = useMemo(() => normalizePhases(phases, parameters.years), [phases, parameters.years]);
  const annualAssumptions = useMemo(
    () => buildAssumptions(parameters.years, assumptionMode, scenario, scenarioSeed, manualAssumptions, parameters),
    [assumptionMode, scenario, scenarioSeed, manualAssumptions, parameters]
  );
  const loanAssumptions = useMemo(
    () => buildAssumptions(loan.termYears, assumptionMode, scenario, scenarioSeed, manualAssumptions, parameters),
    [assumptionMode, scenario, scenarioSeed, manualAssumptions, parameters, loan.termYears]
  );
  const investment = useMemo(() => calculateInvestmentProjection({
    ...parameters,
    phases: validPhases,
    contributionsIndexedToInflation: indexedContributions,
    annualAssumptions
  }), [parameters, validPhases, indexedContributions, annualAssumptions]);
  const loanResult = useMemo(() => calculateLoanProjection({
    ...loan,
    annualInflation: parameters.annualInflation,
    economicYears: loanAssumptions
  }), [loan, parameters.annualInflation, loanAssumptions]);
  const strategies = useMemo(() => calculateNetWorthProjection({
    monthlySurplus,
    investmentAllocationPercent: strategyAllocation,
    loan: { ...loan, annualInflation: parameters.annualInflation },
    assumptions: loanAssumptions
  }), [monthlySurplus, strategyAllocation, loan, parameters.annualInflation, loanAssumptions]);

  const updateParameter = <K extends keyof typeof parameters>(key: K, value: number) => {
    const normalizedValue = key === 'years' ? Math.floor(value) : value;
    setParameters((current) => ({ ...current, [key]: normalizedValue }));
    if (key === 'years') setPhases((current) => normalizePhases(current, normalizedValue));
  };

  const updateManualAssumption = (year: number, field: keyof Omit<EconomicYear, 'year'>, value: number) => {
    setManualAssumptions((current) => normalizeEconomicYears(current, Math.max(parameters.years, loan.termYears), {
      investmentReturn: parameters.annualInvestmentReturn,
      bankInterest: parameters.annualBankInterest,
      inflation: parameters.annualInflation
    }).map((assumption) => assumption.year === year ? { ...assumption, [field]: value } : assumption));
  };

  const updateLoan = <K extends keyof LoanInput>(key: K, value: LoanInput[K]) => {
    setLoan((current) => ({ ...current, [key]: value }));
  };

  const changeTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    window.history.replaceState(null, '', `#${tab}`);
  };

  const economicModelPanel = (
    <EconomicModelPanel
      mode={assumptionMode}
      scenario={scenario}
      seed={scenarioSeed}
      assumptions={loanAssumptions}
      onModeChange={setAssumptionMode}
      onScenarioChange={setScenario}
      onSeedChange={setScenarioSeed}
      onAssumptionChange={updateManualAssumption}
    />
  );

  return (
    <main className="min-h-screen">
      <Header />
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-10 lg:px-8">
        <Hero />
        <WorkspaceTabs active={activeTab} onChange={changeTab} />
        {(activeTab === 'investime' || activeTab === 'banke') && (
          <InvestmentWorkspace
            bankFocus={activeTab === 'banke'}
            parameters={parameters}
            phases={validPhases}
            assumptions={annualAssumptions}
            investment={investment}
            showRealValues={showRealValues}
            indexedContributions={indexedContributions}
            assumptionMode={assumptionMode}
            scenario={scenario}
            scenarioSeed={scenarioSeed}
            onParameterChange={updateParameter}
            onPhaseChange={setPhases}
            onShowRealValuesChange={setShowRealValues}
            onIndexedContributionsChange={setIndexedContributions}
            onAssumptionModeChange={setAssumptionMode}
            onScenarioChange={setScenario}
            onScenarioSeedChange={setScenarioSeed}
            onManualAssumptionChange={updateManualAssumption}
          />
        )}
        {activeTab === 'kredi' && (
          <Suspense fallback={<ChartLoading />}>
            <LoanWorkspace loan={loan} result={loanResult} assumptionPanel={economicModelPanel} onChange={updateLoan} />
          </Suspense>
        )}
        {activeTab === 'strategji' && (
          <Suspense fallback={<ChartLoading />}>
            <StrategyWorkspace
              monthlySurplus={monthlySurplus}
              allocation={strategyAllocation}
              strategies={strategies}
              assumptionPanel={economicModelPanel}
              onMonthlySurplusChange={setMonthlySurplus}
              onAllocationChange={setStrategyAllocation}
            />
          </Suspense>
        )}
      </div>
    </main>
  );
}

interface InvestmentWorkspaceProps {
  bankFocus: boolean;
  parameters: typeof initialParameters;
  phases: ContributionPhase[];
  assumptions: EconomicYear[];
  investment: ReturnType<typeof calculateInvestmentProjection>;
  showRealValues: boolean;
  indexedContributions: boolean;
  assumptionMode: AssumptionMode;
  scenario: ScenarioKey;
  scenarioSeed: number;
  onParameterChange: <K extends keyof typeof initialParameters>(key: K, value: number) => void;
  onPhaseChange: (phases: ContributionPhase[]) => void;
  onShowRealValuesChange: (value: boolean) => void;
  onIndexedContributionsChange: (value: boolean) => void;
  onAssumptionModeChange: (mode: AssumptionMode) => void;
  onScenarioChange: (scenario: ScenarioKey) => void;
  onScenarioSeedChange: (seed: number) => void;
  onManualAssumptionChange: (year: number, field: keyof Omit<EconomicYear, 'year'>, value: number) => void;
}

function InvestmentWorkspace(props: InvestmentWorkspaceProps) {
  const displayedBalance = props.showRealValues
    ? (props.bankFocus ? props.investment.final.realBank : props.investment.final.realInvestment)
    : (props.bankFocus ? props.investment.final.bank : props.investment.final.investment);
  const earnings = props.bankFocus ? props.investment.final.bankEarnings : props.investment.final.investmentEarnings;
  const scenarioComparison = useMemo(() => (
    (Object.entries(SCENARIO_PROFILES) as Array<[ScenarioKey, (typeof SCENARIO_PROFILES)[ScenarioKey]]>).map(([key, profile]) => {
      const result = calculateInvestmentProjection({
        ...props.parameters,
        phases: props.phases,
        contributionsIndexedToInflation: props.indexedContributions,
        annualAssumptions: generateEconomicScenario(props.parameters.years, key, props.scenarioSeed)
      });
      return {
        label: profile.label,
        realInvestment: result.final.realInvestment,
        realBank: result.final.realBank
      };
    })
  ), [props.parameters, props.phases, props.indexedContributions, props.scenarioSeed]);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <aside className="min-w-0 space-y-5 xl:sticky xl:top-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="mb-5 text-lg font-semibold text-ink">Parametrat kryesorë</h2>
          <div className="space-y-4">
            <NumberField label="Kapitali fillestar" suffix="€" value={props.parameters.initialCapital} min={0} step={100} onChange={(value) => props.onParameterChange('initialCapital', value)} />
            <NumberField label="Kthimi vjetor nga investimi" suffix="%" value={props.parameters.annualInvestmentReturn} min={-99} max={100} step={0.1} onChange={(value) => props.onParameterChange('annualInvestmentReturn', value)} />
            <NumberField label="Interesi vjetor në bankë" suffix="%" value={props.parameters.annualBankInterest} min={-99} max={100} step={0.1} onChange={(value) => props.onParameterChange('annualBankInterest', value)} />
            <NumberField label="Periudha e investimit" suffix="vite" value={props.parameters.years} min={1} max={80} onChange={(value) => props.onParameterChange('years', value)} />
            <NumberField label="Supozimi i inflacionit" suffix="%" value={props.parameters.annualInflation} min={0} max={100} step={0.1} onChange={(value) => props.onParameterChange('annualInflation', value)} />
          </div>
          <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-600">Paraqitja e vlerave</p>
              <Toggle active={props.showRealValues} left="Vlera nominale" right="Vlera reale" onChange={props.onShowRealValuesChange} />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-600">Rritja e kontributeve</p>
              <Toggle active={props.indexedContributions} left={LABELS.fixedContributions} right={LABELS.indexedContributions} onChange={props.onIndexedContributionsChange} />
            </div>
          </div>
        </section>
        <EconomicModelPanel
          mode={props.assumptionMode}
          scenario={props.scenario}
          seed={props.scenarioSeed}
          assumptions={props.assumptions}
          onModeChange={props.onAssumptionModeChange}
          onScenarioChange={props.onScenarioChange}
          onSeedChange={props.onScenarioSeedChange}
          onAssumptionChange={props.onManualAssumptionChange}
        />
        <ContributionSchedule phases={props.phases} years={props.parameters.years} onChange={props.onPhaseChange} />
      </aside>
      <section className="min-w-0 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard label={props.bankFocus ? LABELS.bankPortfolio : 'Bilanci final'} value={formatEuro(displayedBalance)} helper={props.showRealValues ? 'Vlerë e korrigjuar për inflacion' : 'Vlerë nominale'} icon={props.bankFocus ? Landmark : PiggyBank} accent="blue" />
          <MetricCard label="Totali i kontribuar" value={formatEuro(props.investment.final.contributed)} helper="Kapital dhe pagesa mujore" icon={Coins} />
          <MetricCard label={props.bankFocus ? 'Fitimet nga banka' : 'Fitimet nga investimi'} value={formatEuro(earnings)} helper="Fitim nominal" icon={LineChartIcon} accent="green" />
          <MetricCard label={LABELS.realPortfolio} value={formatEuro(props.investment.final.realInvestment)} helper="Vlera reale e portofolit" icon={TrendingUp} accent="green" />
          <MetricCard label={LABELS.realBankPortfolio} value={formatEuro(props.investment.final.realBank)} helper="Vlera reale bankare" icon={Landmark} />
          <MetricCard label={LABELS.realDifference} value={formatEuro(props.investment.final.realDifference)} helper="Diferenca reale ndaj bankës" icon={ArrowRightLeft} accent="blue" />
        </div>
        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm leading-relaxed text-slate-600">
          <p className="font-semibold text-ink">Çfarë supozohet?</p>
          <p className="mt-2">
            Modeli përdor norma mujore të nxjerra nga vlerat vjetore të zgjedhura. Në modalitetin me skenar,
            luhatjet janë të përsëritshme dhe nuk ndryshojnë pa ndryshuar skenarin ose farën e simulimit.
          </p>
        </section>
        <Suspense fallback={<ChartLoading />}>
          <GrowthChart points={props.investment.points} />
          {props.assumptionMode !== 'constant' && <ScenarioChart assumptions={props.assumptions} />}
          {props.assumptionMode === 'scenario' && <ScenarioComparisonChart points={scenarioComparison} />}
          <ContributionChart points={props.investment.points} phases={props.phases} />
        </Suspense>
        <section className="flex flex-col gap-4 rounded-2xl bg-ink p-6 text-white shadow-soft md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-slate-300">Diferenca reale pas {props.parameters.years} viteve</p>
            <p className="mt-2 text-3xl font-semibold">{formatEuro(props.investment.final.realDifference)}</p>
          </div>
          <div className="max-w-md text-sm leading-relaxed text-slate-300">
            Rezultatet janë simulime bazuar në supozimet tuaja. Kthimet, normat bankare dhe inflacioni mund të ndryshojnë me kalimin e kohës.
          </div>
          <Banknote className="hidden h-9 w-9 text-blue-300 lg:block" />
        </section>
      </section>
    </div>
  );
}

function Header() {
  return (
    <header className="border-b border-white/70 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-white"><TrendingUp className="h-5 w-5" /></span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-electric">Financa personale</p>
            <p className="text-sm font-semibold text-ink">Planifikim afatgjatë</p>
          </div>
        </div>
        <p className="hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-500 md:block">Skenarë dhe kredi</p>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="mb-8 max-w-4xl">
      <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-electric">Planifikim financiar</p>
      <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">Kalkulator Interaktiv i Interesit të Akumuluar</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
        Krahasoni investimet, bankën dhe kredinë me skenarë ekonomikë realistë dhe vendime të qarta mujore.
      </p>
    </section>
  );
}

function ChartLoading() {
  return <div className="rounded-2xl border border-slate-100 bg-white p-8 text-sm text-slate-500 shadow-soft">Po përgatiten grafikët...</div>;
}
