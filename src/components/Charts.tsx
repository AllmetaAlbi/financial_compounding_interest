import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ContributionPhase, ProjectionPoint } from '../lib/calculateInvestment';
import type { EconomicYear } from '../lib/economicScenario';
import { CHART_COLORS, formatEuro, formatShortEuro, LABELS } from '../lib/presentation';

type ChartMode = 'simple' | 'real' | 'detail';
type LineKey = 'investment' | 'bank' | 'contributed' | 'realInvestment' | 'realBank';

const lineOptions: Array<{ key: LineKey; label: string; color: string }> = [
  { key: 'investment', label: LABELS.portfolio, color: CHART_COLORS.portfolio },
  { key: 'bank', label: LABELS.bankPortfolio, color: CHART_COLORS.bankPortfolio },
  { key: 'contributed', label: 'Totali i kontribuar', color: CHART_COLORS.contributed },
  { key: 'realInvestment', label: LABELS.realPortfolio, color: CHART_COLORS.realPortfolio },
  { key: 'realBank', label: LABELS.realBankPortfolio, color: CHART_COLORS.realBankPortfolio }
];

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: number }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-lg">
      <p className="mb-2 text-xs font-semibold text-slate-500">Viti {Number(label).toFixed(1)}</p>
      {payload.map((item) => (
        <div key={item.name} className="flex min-w-44 items-center justify-between gap-5 text-sm">
          <span style={{ color: item.color }}>{item.name}</span>
          <strong className="text-ink">{formatEuro(item.value)}</strong>
        </div>
      ))}
    </div>
  );
}

export function GrowthChart({ points }: { points: ProjectionPoint[] }) {
  const [mode, setMode] = useState<ChartMode>('simple');
  const [shown, setShown] = useState<Record<LineKey, boolean>>({
    investment: true, bank: true, contributed: false, realInvestment: true, realBank: true
  });
  const yearlyPoints = points.filter((point) => point.month % 12 === 0 || point.month === points.length - 1);
  const visible = mode === 'simple'
    ? lineOptions.slice(0, 2)
    : mode === 'real'
      ? lineOptions.slice(3)
      : lineOptions.filter((line) => shown[line.key]);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft lg:p-6">
      <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-lg font-semibold text-ink">Ecuria e kapitalit</h2>
          <p className="mt-1 text-sm text-slate-500">Krahasoni rritjen gjatë gjithë periudhës.</p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl bg-panel p-1">
          {([
            ['simple', LABELS.simpleComparison],
            ['real', LABELS.realPortfolio],
            ['detail', LABELS.details]
          ] as Array<[ChartMode, string]>).map(([key, label]) => (
            <button
              type="button"
              key={key}
              onClick={() => setMode(key)}
              className={`rounded-lg px-3 py-2 text-xs font-medium leading-snug transition sm:text-sm ${mode === key ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {mode === 'detail' && (
        <div className="mb-5 flex flex-wrap gap-2">
          {lineOptions.map((line) => (
            <button
              type="button"
              key={line.key}
              onClick={() => setShown((current) => ({ ...current, [line.key]: !current[line.key] }))}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium ${shown[line.key] ? 'border-blue-200 bg-blue-50 text-electric' : 'border-slate-200 text-slate-400'}`}
            >
              {line.label}
            </button>
          ))}
        </div>
      )}
      <div className="h-80 w-full">
        <ResponsiveContainer>
          <LineChart data={yearlyPoints} margin={{ top: 10, right: 14, left: 6, bottom: 0 }}>
            <CartesianGrid stroke="#edf1f6" vertical={false} />
            <XAxis dataKey="year" minTickGap={24} tickFormatter={(value: number) => `${value}`} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={formatShortEuro} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} width={72} />
            <Tooltip content={<ChartTooltip />} />
            {visible.map((line) => (
              <Line key={line.key} type="monotone" dataKey={line.key} name={line.label} stroke={line.color} strokeWidth={line.key === 'investment' || line.key === 'realInvestment' ? 3 : 2.2} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 flex flex-wrap gap-5 text-xs text-slate-500">
        {visible.map((line) => <span key={line.key} className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: line.color }} />{line.label}</span>)}
      </div>
    </section>
  );
}

export function ContributionChart({ points, phases }: { points: ProjectionPoint[]; phases: ContributionPhase[] }) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft lg:p-6">
      <h2 className="text-lg font-semibold text-ink">Kontributet me kalimin e kohës</h2>
      <p className="mb-5 mt-1 text-sm text-slate-500">Vijat tregojnë fillimin e çdo faze të re.</p>
      <div className="h-60 w-full">
        <ResponsiveContainer>
          <LineChart data={points} margin={{ top: 10, right: 14, left: 6, bottom: 0 }}>
            <CartesianGrid stroke="#edf1f6" vertical={false} />
            <XAxis dataKey="year" type="number" domain={['dataMin', 'dataMax']} tickFormatter={(value: number) => `${Math.round(value)}`} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={formatShortEuro} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} width={72} />
            <Tooltip content={<ChartTooltip />} />
            {phases.slice(1).map((phase) => (
              <ReferenceLine key={phase.id} x={phase.startYear} stroke="#cbd5e1" strokeDasharray="4 4" label={{ value: `Viti ${phase.startYear}`, fill: '#64748b', fontSize: 11 }} />
            ))}
            <Line type="stepAfter" dataKey="monthlyContribution" name={LABELS.monthlyContribution} stroke={CHART_COLORS.contribution} strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export function ScenarioChart({ assumptions }: { assumptions: EconomicYear[] }) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft lg:p-6">
      <h2 className="text-lg font-semibold text-ink">Supozimet sipas viteve</h2>
      <p className="mb-5 mt-1 text-sm text-slate-500">Normat vjetore që përdoren në simulimin mujor.</p>
      <div className="h-64 w-full">
        <ResponsiveContainer>
          <LineChart data={assumptions} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#edf1f6" vertical={false} />
            <XAxis dataKey="year" minTickGap={22} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={(value: number) => `${value}%`} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} width={48} />
            <Tooltip formatter={(value) => `${Number(value ?? 0).toFixed(1)}%`} labelFormatter={(label) => `Viti ${label}`} />
            <Line type="monotone" dataKey="investmentReturn" name="Kthimi i portofolit" stroke={CHART_COLORS.portfolio} strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="bankInterest" name="Interesi bankar" stroke={CHART_COLORS.bankPortfolio} strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="inflation" name="Inflacioni" stroke={CHART_COLORS.contributed} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export interface ScenarioComparisonPoint {
  label: string;
  realInvestment: number;
  realBank: number;
}

export function ScenarioComparisonChart({ points }: { points: ScenarioComparisonPoint[] }) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft lg:p-6">
      <h2 className="text-lg font-semibold text-ink">Krahasim skenarësh</h2>
      <p className="mb-5 mt-1 text-sm text-slate-500">Vlera reale finale nën gjashtë mjedise të ndryshme ekonomike.</p>
      <div className="h-72 w-full">
        <ResponsiveContainer>
          <BarChart data={points} margin={{ top: 10, right: 10, left: 0, bottom: 26 }}>
            <CartesianGrid stroke="#edf1f6" vertical={false} />
            <XAxis dataKey="label" interval={0} angle={-24} textAnchor="end" height={54} tick={{ fill: '#718096', fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={formatShortEuro} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} width={66} />
            <Tooltip formatter={(value) => formatEuro(Number(value ?? 0))} />
            <Bar dataKey="realInvestment" name={LABELS.realPortfolio} fill={CHART_COLORS.portfolio} radius={[5, 5, 0, 0]} />
            <Bar dataKey="realBank" name={LABELS.realBankPortfolio} fill={CHART_COLORS.bankPortfolio} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
