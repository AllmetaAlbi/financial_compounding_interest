import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string;
  helper?: string;
  icon: LucideIcon;
  accent?: 'blue' | 'green' | 'dark';
}

export function MetricCard({ label, value, helper, icon: Icon, accent = 'dark' }: MetricCardProps) {
  const tones = {
    blue: 'bg-blue-50 text-electric',
    green: 'bg-emerald-50 text-mint',
    dark: 'bg-slate-100 text-slate-700'
  };

  return (
    <article className="flex min-h-[146px] flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <span className={`rounded-lg p-2 ${tones[accent]}`}><Icon className="h-4 w-4" /></span>
      </div>
      <p className="mt-4 break-words text-2xl font-semibold tracking-tight text-ink">{value}</p>
      {helper && <p className="mt-auto pt-2 text-xs leading-relaxed text-slate-500">{helper}</p>}
    </article>
  );
}
