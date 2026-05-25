import { CalendarClock, Coins, CreditCard, Landmark } from 'lucide-react';
import type { LoanInput, LoanResult, LoanRegion, LoanType, RateType, RepaymentType } from '../lib/calculateLoan';
import { formatEuro } from '../lib/presentation';
import { LoanBalanceChart, PrincipalInterestChart } from './LoanCharts';
import { MetricCard } from './MetricCard';
import { NumberField } from './NumberField';

interface Props {
  loan: LoanInput;
  result: LoanResult;
  assumptionPanel: React.ReactNode;
  onChange: <K extends keyof LoanInput>(key: K, value: LoanInput[K]) => void;
}

export function LoanWorkspace({ loan, result, assumptionPanel, onChange }: Props) {
  const isUsMortgage = loan.region === 'us' && loan.loanType === 'mortgage';
  const isEuropeanMortgage = (loan.region === 'europe' || loan.region === 'germany') && loan.loanType === 'mortgage';
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <aside className="min-w-0 space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-xl font-semibold text-ink">Llogaritësi i Kreditit</h2>
          <p className="mb-5 mt-1 text-sm text-slate-500">Modeloni pagesën, interesin dhe kostot plotësuese.</p>
          <div className="space-y-4">
            <SelectField label="Lloji i kredisë" value={loan.loanType} onChange={(value) => onChange('loanType', value as LoanType)} options={[
              ['mortgage', 'Kredi hipotekare'], ['personal', 'Kredi personale'], ['auto', 'Kredi automjeti'], ['custom', 'E personalizuar']
            ]} />
            <SelectField label="Rajoni" value={loan.region} onChange={(value) => onChange('region', value as LoanRegion)} options={[
              ['us', 'SHBA'], ['europe', 'Evropë'], ['germany', 'Gjermani'], ['albania', 'Shqipëri'], ['custom', 'E personalizuar']
            ]} />
            <NumberField label="Shuma e kredisë" suffix="€" value={loan.loanAmount} min={0} step={1000} onChange={(value) => onChange('loanAmount', value)} />
            <NumberField label="Parapagimi" suffix="€" value={loan.downPayment} min={0} max={loan.loanAmount} step={1000} onChange={(value) => onChange('downPayment', value)} />
            <NumberField label="Norma e interesit" suffix="%" value={loan.annualInterestRate} min={0} max={35} step={0.1} onChange={(value) => onChange('annualInterestRate', value)} />
            <NumberField label="Kohëzgjatja e kredisë" suffix="vite" value={loan.termYears} min={1} max={50} onChange={(value) => onChange('termYears', Math.floor(value))} />
            <SelectField label="Norma" value={loan.rateType} onChange={(value) => onChange('rateType', value as RateType)} options={[
              ['fixed', 'Fikse'], ['variable', 'E ndryshueshme']
            ]} />
            <SelectField label="Mënyra e shlyerjes" value={loan.repaymentType} onChange={(value) => onChange('repaymentType', value as RepaymentType)} options={[
              ['annuity', 'Pagesë anuiteti'], ['linear', 'Shlyerje lineare'], ['interest_only', 'Vetëm interes']
            ]} />
            <NumberField label="Të ardhurat vjetore" suffix="€" value={loan.annualIncome ?? 0} min={0} step={1000} onChange={(value) => onChange('annualIncome', value)} />
          </div>
        </section>
        {assumptionPanel}
        {isUsMortgage && (
          <CostPanel title="Kosto hipotekare në SHBA">
            <NumberField label="Taksa e pronës" suffix="%" value={loan.propertyTaxPercent ?? 1.1} min={0} max={10} step={0.1} onChange={(value) => onChange('propertyTaxPercent', value)} />
            <NumberField label="Sigurimi vjetor i banesës" suffix="€" value={loan.homeownersInsuranceAnnual ?? 1200} min={0} step={100} onChange={(value) => onChange('homeownersInsuranceAnnual', value)} />
            <NumberField label="PMI vjetor" suffix="%" value={loan.pmiPercent ?? 0.6} min={0} max={5} step={0.1} onChange={(value) => onChange('pmiPercent', value)} />
            <NumberField label="Tarifa HOA mujore" suffix="€" value={loan.hoaMonthly ?? 0} min={0} step={10} onChange={(value) => onChange('hoaMonthly', value)} />
            <NumberField label="Kosto mbylljeje" suffix="%" value={loan.closingCostsPercent ?? 3} min={0} max={15} step={0.1} onChange={(value) => onChange('closingCostsPercent', value)} />
          </CostPanel>
        )}
        {isEuropeanMortgage && (
          <CostPanel title="Kosto të blerjes në Evropë">
            <NumberField label="Tarifa noteriale" suffix="%" value={loan.notaryFeesPercent ?? 1.5} min={0} max={10} step={0.1} onChange={(value) => onChange('notaryFeesPercent', value)} />
            <NumberField label="Regjistri i pronës" suffix="%" value={loan.landRegistryFeesPercent ?? 0.5} min={0} max={10} step={0.1} onChange={(value) => onChange('landRegistryFeesPercent', value)} />
            <NumberField label="Taksa e kalimit të pronës" suffix="%" value={loan.transferTaxPercent ?? 5} min={0} max={15} step={0.1} onChange={(value) => onChange('transferTaxPercent', value)} />
            <NumberField label="Tarifa e ndërmjetësit" suffix="%" value={loan.brokerFeePercent ?? 0} min={0} max={15} step={0.1} onChange={(value) => onChange('brokerFeePercent', value)} />
            <NumberField label="Periudha me interes fiks" suffix="vite" value={loan.fixedInterestYears ?? 10} min={1} max={loan.termYears} onChange={(value) => onChange('fixedInterestYears', Math.floor(value))} />
          </CostPanel>
        )}
      </aside>
      <section className="min-w-0 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard label="Pagesa mujore" value={formatEuro(result.monthlyPayment)} helper="Pagesa fillestare" icon={CreditCard} accent="blue" />
          <MetricCard label="Interesi total" value={formatEuro(result.totalInterest)} helper="Gjatë gjithë afatit" icon={Coins} />
          <MetricCard label="Kosto totale" value={formatEuro(result.totalCost)} helper="Me kostot e përfshira" icon={Landmark} />
          <MetricCard
            label="Raporti borxh / të ardhura"
            value={result.debtToIncomeRatio === undefined ? '-' : `${result.debtToIncomeRatio.toFixed(1)}%`}
            helper="Pagesa mujore ndaj të ardhurave"
            icon={CalendarClock}
            accent="green"
          />
          <MetricCard
            label="Barra reale në fund"
            value={formatEuro(result.points[result.points.length - 1]?.realPayment ?? 0)}
            helper="Pagesa e fundit me inflacion"
            icon={Landmark}
          />
        </div>
        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm leading-relaxed text-slate-600">
          <p className="font-semibold text-ink">Çfarë po llogaritet?</p>
          <p className="mt-2">
            Financohen {formatEuro(result.financedAmount)}. Kostot fillestare janë {formatEuro(result.oneTimeCosts)}
            {result.recurringMonthlyCosts > 0 ? ` dhe kostot mujore plotësuese janë ${formatEuro(result.recurringMonthlyCosts)}.` : '.'}
            {isEuropeanMortgage ? ` Balanca pas periudhës fikse: ${formatEuro(result.remainingAfterFixedPeriod)}.` : ''}
          </p>
        </section>
        <div className="grid gap-6 lg:grid-cols-2">
          <LoanBalanceChart loan={result} />
          <PrincipalInterestChart loan={result} />
        </div>
      </section>
    </div>
  );
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: Array<[string, string]>; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-600">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base font-medium text-ink outline-none focus:border-electric">
        {options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}
      </select>
    </label>
  );
}

function CostPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <h3 className="mb-5 text-lg font-semibold text-ink">{title}</h3>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
