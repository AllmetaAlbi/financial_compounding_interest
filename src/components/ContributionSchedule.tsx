import { Plus, Trash2 } from 'lucide-react';
import type { ContributionPhase } from '../lib/calculateInvestment';
import { LABELS } from '../lib/presentation';
import { NumberField } from './NumberField';

interface ContributionScheduleProps {
  phases: ContributionPhase[];
  years: number;
  onChange: (phases: ContributionPhase[]) => void;
}

export function ContributionSchedule({ phases, years, onChange }: ContributionScheduleProps) {
  const sorted = [...phases].sort((a, b) => a.startYear - b.startYear);
  const latestUsableYear = Math.max(0, years - 1);

  const addPhase = () => {
    const used = new Set(phases.map((phase) => phase.startYear));
    let newYear = Math.min(latestUsableYear, (sorted[sorted.length - 1]?.startYear ?? -5) + 5);
    while (used.has(newYear) && newYear < latestUsableYear) newYear += 1;
    if (used.has(newYear)) return;
    onChange([...phases, { id: crypto.randomUUID(), startYear: newYear, monthlyContribution: sorted[sorted.length - 1]?.monthlyContribution ?? 0 }]);
  };

  const update = (id: string, field: 'startYear' | 'monthlyContribution', value: number) => {
    const next = phases.map((phase) => phase.id === id ? { ...phase, [field]: value } : phase);
    const yearsAlreadyUsed = next.filter((phase) => phase.id !== id).some((phase) => phase.startYear === value);
    if (field === 'startYear' && yearsAlreadyUsed) return;
    onChange(next);
  };

  const remove = (id: string) => onChange(phases.filter((phase) => phase.id !== id));

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-ink">Plani i kontributeve</h2>
          <p className="mt-1 text-sm text-slate-500">Përcaktoni kur ndryshon shuma mujore.</p>
        </div>
        <button
          type="button"
          disabled={phases.length >= years}
          onClick={addPhase}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Shto fazë
        </button>
      </div>
      <div className="space-y-3">
        {sorted.map((phase, index) => (
          <div key={phase.id} className="grid grid-cols-1 items-end gap-3 rounded-xl bg-panel p-3 sm:grid-cols-[1fr_1fr_auto]">
            <NumberField label="Nga viti" suffix="vit" value={phase.startYear} min={0} max={latestUsableYear} onChange={(value) => update(phase.id, 'startYear', Math.floor(value))} />
            <NumberField label={LABELS.monthlyContribution} suffix="€" value={phase.monthlyContribution} min={0} step={10} onChange={(value) => update(phase.id, 'monthlyContribution', value)} />
            <button
              type="button"
              aria-label="Hiq fazën"
              disabled={index === 0 && phase.startYear === 0}
              onClick={() => remove(phase.id)}
              className="flex h-11 w-full items-center justify-center rounded-xl text-slate-400 transition hover:bg-white hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30 sm:mb-1 sm:w-11"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
