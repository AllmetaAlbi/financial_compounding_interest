import type { AssumptionMode, EconomicYear, ScenarioKey } from '../lib/economicScenario';
import { SCENARIO_PROFILES } from '../lib/economicScenario';
import { NumberField } from './NumberField';

interface Props {
  mode: AssumptionMode;
  scenario: ScenarioKey;
  seed: number;
  assumptions: EconomicYear[];
  onModeChange: (mode: AssumptionMode) => void;
  onScenarioChange: (scenario: ScenarioKey) => void;
  onSeedChange: (seed: number) => void;
  onAssumptionChange: (year: number, field: keyof Omit<EconomicYear, 'year'>, value: number) => void;
}

const modeOptions: Array<{ key: AssumptionMode; label: string }> = [
  { key: 'constant', label: 'Konstante' },
  { key: 'yearly', label: 'Vit pas viti' },
  { key: 'scenario', label: 'Skenar' }
];

export function EconomicModelPanel({
  mode,
  scenario,
  seed,
  assumptions,
  onModeChange,
  onScenarioChange,
  onSeedChange,
  onAssumptionChange
}: Props) {
  const first = assumptions[0];
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <h2 className="text-lg font-semibold text-ink">Modeli ekonomik</h2>
      <p className="mt-1 text-sm leading-relaxed text-slate-500">Zgjidhni si ndryshojnë kthimet, banka dhe inflacioni gjatë periudhës.</p>
      <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-panel p-1">
        {modeOptions.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => onModeChange(option.key)}
            className={`rounded-lg px-2 py-2.5 text-xs font-medium transition ${
              mode === option.key ? 'bg-white text-ink shadow-sm' : 'text-slate-500'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode === 'constant' && (
        <div className="mt-5 rounded-xl bg-panel p-4 text-sm text-slate-600">
          Të njëjtat norma aplikohen çdo vit. Ky model është i thjeshtë dhe i përshtatshëm për një vlerësim fillestar.
        </div>
      )}

      {mode === 'scenario' && (
        <div className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-slate-600">
            Skenari makroekonomik
            <select
              value={scenario}
              onChange={(event) => onScenarioChange(event.target.value as ScenarioKey)}
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-ink outline-none focus:border-electric"
            >
              {(Object.entries(SCENARIO_PROFILES) as Array<[ScenarioKey, (typeof SCENARIO_PROFILES)[ScenarioKey]]>).map(([key, profile]) => (
                <option key={key} value={key}>{profile.label}</option>
              ))}
            </select>
          </label>
          <NumberField label="Fara e simulimit" suffix="#" value={seed} min={1} max={99999} onChange={onSeedChange} />
          <p className="rounded-xl bg-blue-50 p-3 text-sm leading-relaxed text-slate-600">
            {SCENARIO_PROFILES[scenario].description} Vlerat ruhen të njëjta për të njëjtën farë simulimi.
          </p>
        </div>
      )}

      {mode === 'yearly' && (
        <div className="mt-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Supozime vjetore</p>
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {assumptions.map((assumption) => (
              <div key={assumption.year} className="grid grid-cols-[42px_repeat(3,minmax(0,1fr))] items-center gap-2 rounded-lg bg-panel p-2">
                <span className="text-xs font-semibold text-slate-500">V{assumption.year}</span>
                {(['investmentReturn', 'bankInterest', 'inflation'] as const).map((field) => (
                  <input
                    key={field}
                    aria-label={`${field} viti ${assumption.year}`}
                    type="number"
                    step="0.1"
                    value={assumption[field]}
                    onChange={(event) => onAssumptionChange(assumption.year, field, Number(event.target.value))}
                    className="h-9 min-w-0 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-ink outline-none focus:border-electric"
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-[42px_repeat(3,minmax(0,1fr))] gap-2 text-center text-[11px] text-slate-500">
            <span />
            <span>Portofoli %</span>
            <span>Banka %</span>
            <span>Inflacioni %</span>
          </div>
        </div>
      )}

      {mode !== 'yearly' && first && (
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <RatePreview label="Portofoli" value={first.investmentReturn} />
          <RatePreview label="Banka" value={first.bankInterest} />
          <RatePreview label="Inflacioni" value={first.inflation} />
        </div>
      )}
    </section>
  );
}

function RatePreview({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-panel px-2 py-3">
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-ink">{value.toFixed(1)}%</p>
    </div>
  );
}
