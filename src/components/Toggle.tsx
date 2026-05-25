interface ToggleProps {
  active: boolean;
  left: string;
  right: string;
  onChange: (active: boolean) => void;
}

export function Toggle({ active, left, right, onChange }: ToggleProps) {
  return (
    <div className="grid grid-cols-1 gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-2">
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`min-h-11 rounded-lg px-3 py-2.5 text-sm font-medium leading-snug transition ${!active ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
      >
        {left}
      </button>
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`min-h-11 rounded-lg px-3 py-2.5 text-sm font-medium leading-snug transition ${active ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
      >
        {right}
      </button>
    </div>
  );
}
