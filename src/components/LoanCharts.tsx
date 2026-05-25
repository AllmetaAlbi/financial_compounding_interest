import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { LoanResult } from '../lib/calculateLoan';
import type { StrategyResult } from '../lib/calculateNetWorth';
import { CHART_COLORS, formatEuro, formatShortEuro } from '../lib/presentation';

const yearlyLoanPoints = (loan: LoanResult) =>
  loan.points.filter((point) => point.month % 12 === 0 || point.month === loan.points.length - 1);

export function LoanBalanceChart({ loan }: { loan: LoanResult }) {
  return (
    <ChartCard title="Balanca e mbetur" subtitle="Rënia e principalit gjatë kohës.">
      <ResponsiveContainer>
        <LineChart data={yearlyLoanPoints(loan)} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#edf1f6" vertical={false} />
          <XAxis dataKey="year" minTickGap={22} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis tickFormatter={formatShortEuro} width={66} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(value) => formatEuro(Number(value ?? 0))} labelFormatter={(label) => `Viti ${label}`} />
          <Line type="monotone" dataKey="balance" name="Balanca e mbetur" stroke={CHART_COLORS.portfolio} strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function PrincipalInterestChart({ loan }: { loan: LoanResult }) {
  const points = yearlyLoanPoints(loan).slice(1);
  return (
    <ChartCard title="Principal dhe interes" subtitle="Pagesat e akumuluara sipas përbërjes.">
      <ResponsiveContainer>
        <BarChart data={points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#edf1f6" vertical={false} />
          <XAxis dataKey="year" minTickGap={22} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis tickFormatter={formatShortEuro} width={66} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(value) => formatEuro(Number(value ?? 0))} labelFormatter={(label) => `Viti ${label}`} />
          <Bar dataKey="cumulativePrincipal" name="Principal" stackId="paid" fill={CHART_COLORS.realPortfolio} radius={[0, 0, 4, 4]} />
          <Bar dataKey="cumulativeInterest" name="Interes" stackId="paid" fill={CHART_COLORS.contributed} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function StrategyChart({ strategies }: { strategies: StrategyResult[] }) {
  const chartData = strategies[0].points
    .filter((point) => point.month % 12 === 0 || point.month === strategies[0].points.length - 1)
    .map((point) => ({
      year: point.year,
      ...Object.fromEntries(strategies.map((strategy) => [
        strategy.key,
        strategy.points[point.month]?.netWorth ?? 0
      ]))
    }));
  const colors = [CHART_COLORS.portfolio, CHART_COLORS.realPortfolio, CHART_COLORS.contributed, CHART_COLORS.realBankPortfolio];
  return (
    <ChartCard title="Pasuria neto sipas strategjisë" subtitle="Portofoli minus balanca e kredisë.">
      <ResponsiveContainer>
        <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#edf1f6" vertical={false} />
          <XAxis dataKey="year" minTickGap={22} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis tickFormatter={formatShortEuro} width={68} tick={{ fill: '#718096', fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(value) => formatEuro(Number(value ?? 0))} labelFormatter={(label) => `Viti ${label}`} />
          {strategies.map((strategy, index) => (
            <Line key={strategy.key} type="monotone" dataKey={strategy.key} name={strategy.label} stroke={colors[index]} strokeWidth={strategy.key === 'custom' ? 3 : 2} dot={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft lg:p-6">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <p className="mb-5 mt-1 text-sm text-slate-500">{subtitle}</p>
      <div className="h-72 w-full">{children}</div>
    </section>
  );
}
