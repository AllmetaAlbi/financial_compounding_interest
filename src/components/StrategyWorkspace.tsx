import { CalendarClock, Coins, Scale, TrendingUp } from 'lucide-react';
import type { StrategyResult } from '../lib/calculateNetWorth';
import { formatEuro } from '../lib/presentation';
import { StrategyChart } from './LoanCharts';
import { MetricCard } from './MetricCard';
import { NumberField } from './NumberField';

interface Props {
  monthlySurplus: number;
  allocation: number;
  strategies: StrategyResult[];
  assumptionPanel: React.ReactNode;
  onMonthlySurplusChange: (value: number) => void;
  onAllocationChange: (value: number) => void;
}

export function StrategyWorkspace({ monthlySurplus, allocation, strategies, assumptionPanel, onMonthlySurplusChange, onAllocationChange }: Props) {
  const best = [...strategies].sort((a, b) => b.finalNetWorth - a.finalNetWorth)[0];
  const custom = strategies.find((strategy) => strategy.key === 'custom') ?? strategies[0];
  const investOnly = strategies.find((strategy) => strategy.key === 'invest') ?? strategies[0];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="text-xl font-semibold text-ink">Investo apo shlyej kredinë?</h2>
        <p className="mb-5 mt-2 text-sm leading-relaxed text-slate-500">Krahasoni përdorimin e tepricës mujore për portofol ose shlyerje të shpejtë.</p>
        <div className="space-y-4">
          <NumberField label="Teprica mujore" suffix="€" value={monthlySurplus} min={0} step={10} onChange={onMonthlySurplusChange} />
          <NumberField label="Pjesa për investim" suffix="%" value={allocation} min={0} max={100} step={1} onChange={onAllocationChange} />
          <div className="rounded-xl bg-panel p-4 text-sm text-slate-600">
            <p><strong>{allocation}%</strong> për portofolin</p>
            <p className="mt-1"><strong>{100 - allocation}%</strong> për pagesë shtesë të kredisë</p>
          </div>
        </div>
        <div className="mt-5">{assumptionPanel}</div>
      </aside>
      <section className="min-w-0 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Strategjia më e mirë" value={best.label} helper={formatEuro(best.finalNetWorth)} icon={Scale} accent="blue" />
          <MetricCard label="Pasuria neto juaj" value={formatEuro(custom.finalNetWorth)} helper="Sipas ndarjes suaj" icon={TrendingUp} accent="green" />
          <MetricCard label="Interes i kursyer" value={formatEuro(custom.interestSaved)} helper="Nga shlyerja shtesë" icon={Coins} />
          <MetricCard label="Muaji i shlyerjes" value={`${custom.payoffMonth}`} helper={`${(custom.payoffMonth / 12).toFixed(1)} vite`} icon={CalendarClock} />
        </div>
        <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-sm leading-relaxed text-slate-600">
          <p className="font-semibold text-ink">Si zgjidhet rezultati?</p>
          <p className="mt-2">
            Pasuria neto llogaritet si portofoli plus kursimet bankare minus balanca e mbetur e kredisë.
            Krahasimi përdor të njëjtin skenar ekonomik dhe të njëjtën tepricë mujore për secilën strategji.
          </p>
        </section>
        <StrategyChart strategies={strategies} />
        <div className="grid gap-3 md:grid-cols-2">
          {strategies.map((strategy) => (
            <article key={strategy.key} className={`rounded-2xl border p-4 ${strategy.key === best.key ? 'border-blue-200 bg-blue-50' : 'border-slate-100 bg-white'}`}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-ink">{strategy.label}</h3>
                <span className="rounded-full bg-white px-2 py-1 text-xs text-slate-500">{strategy.investmentAllocationPercent}% investim</span>
              </div>
              <p className="mt-3 text-2xl font-semibold text-ink">{formatEuro(strategy.finalNetWorth)}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Portofoli: {formatEuro(strategy.investmentValue)} | Banka: {formatEuro(strategy.bankValue)} | Interes i kursyer: {formatEuro(strategy.interestSaved)}
              </p>
              {strategy.key !== 'invest' && (
                <p className="mt-1 text-xs text-slate-500">
                  Kosto alternative ndaj investimit: {formatEuro(Math.max(0, investOnly.finalNetWorth - strategy.finalNetWorth))}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
