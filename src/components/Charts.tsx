import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ContributionPhase, ProjectionPoint } from '../lib/calculateInvestment';

type ChartMode = 'simple' | 'real' | 'detail';
type LineKey = 'investment' | 'bank' | 'contributed' | 'realInvestment' | 'realBank';

const lineOptions: Array<{ key: LineKey; label: string; color: string }> = [
  { key: 'investment', label: 'Investimi', color: '#2364f5' },
  { key: 'bank', label: 'Banka', color: '#8392a7' },
  { key: 'contributed', label: 'Kontributet', color: '#f59e0b' },
  { key: 'realInvestment', label: 'Investimi real', color: '#15a588' },
  { key: 'realBank', label: 'Banka reale', color: '#8b5cf6' }
];

const euro = (value: number) => new Intl.NumberFormat('sq-AL', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
}).format(value);

const shortEuro = (value: number) => value >= 1000 ? `${(value / 1000).toFixed(0)} mijë €` : `${value.toFixed(0)} €`;

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: number }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-lg">
      <p className="mb-2 text-xs font-semibold text-slate-500">Viti {Number(label).toFixed(1)}</p>
      {payload.map((item) => (
        <div key={item.name} className="flex min-w-44 items-center justify-between gap-5 text-sm">
          <span style={{ color: item.color }}>{item.name}</span>
          <strong className="text-ink">{euro(item.value)}</strong>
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
            ['simple', 'Krahasim i thjeshtë'],
            ['real', 'Portofoli (Inflacion)'],
            ['detail', 'Detaje']
          ] as Array<[ChartMode, string]>).map(([key, label]) => (
            <button
              type="button"
              key={key}
              onClick={() => setMode(key)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${mode === key ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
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
            <XAxis dataKey="year" tickFormatter={(value: number) => `${value}`} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={shortEuro} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} width={72} />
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
  const yearlyPoints = points.filter((point) => point.month % 12 === 0 || point.month === points.length - 1);
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft lg:p-6">
      <h2 className="text-lg font-semibold text-ink">Kontributet me kalimin e kohës</h2>
      <p className="mb-5 mt-1 text-sm text-slate-500">Vijat tregojnë fillimin e çdo faze të re.</p>
      <div className="h-60 w-full">
        <ResponsiveContainer>
          <LineChart data={yearlyPoints} margin={{ top: 10, right: 14, left: 6, bottom: 0 }}>
            <CartesianGrid stroke="#edf1f6" vertical={false} />
            <XAxis dataKey="year" tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={shortEuro} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} width={72} />
            <Tooltip content={<ChartTooltip />} />
            {phases.slice(1).map((phase) => (
              <ReferenceLine key={phase.id} x={phase.startYear} stroke="#cbd5e1" strokeDasharray="4 4" label={{ value: `Viti ${phase.startYear}`, fill: '#64748b', fontSize: 11 }} />
            ))}
            <Line type="stepAfter" dataKey="monthlyContribution" name="Kontributi mujor" stroke="#15a588" strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
