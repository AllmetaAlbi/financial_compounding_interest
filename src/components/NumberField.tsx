import { useEffect, useState } from 'react';

interface NumberFieldProps {
  label: string;
  value: number;
  suffix: string;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}

export function NumberField({ label, value, suffix, min = 0, max, step = 1, onChange }: NumberFieldProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = (raw: string) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      setDraft(String(min));
      onChange(min);
      return;
    }
    const valid = Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min, parsed));
    setDraft(String(valid));
    onChange(valid);
  };

  const update = (raw: string) => {
    setDraft(raw);
    const parsed = Number(raw);
    const isCompleteNumber = raw.trim() !== '' && !/[.,-]$/.test(raw) && Number.isFinite(parsed);
    if (isCompleteNumber && parsed >= min && parsed <= (max ?? Number.POSITIVE_INFINITY)) {
      onChange(parsed);
    }
  };

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-600">{label}</span>
      <span className="relative block">
        <input
          className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-14 text-base font-medium text-ink outline-none transition focus:border-electric focus:ring-4 focus:ring-blue-100"
          type="number"
          min={min}
          max={max}
          step={step}
          value={draft}
          onChange={(event) => update(event.target.value)}
          onBlur={(event) => commit(event.target.value)}
        />
        <span className="pointer-events-none absolute right-4 top-3.5 text-sm text-slate-400">{suffix}</span>
      </span>
    </label>
  );
}
