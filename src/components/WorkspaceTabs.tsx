import { Banknote, CreditCard, LineChart, Scale } from 'lucide-react';

export type WorkspaceTab = 'investime' | 'banke' | 'kredi' | 'strategji';

const tabs: Array<{ key: WorkspaceTab; label: string; icon: typeof LineChart }> = [
  { key: 'investime', label: 'Investime', icon: LineChart },
  { key: 'banke', label: 'Bankë', icon: Banknote },
  { key: 'kredi', label: 'Kredi', icon: CreditCard },
  { key: 'strategji', label: 'Krahasim Strategjish', icon: Scale }
];

export function WorkspaceTabs({ active, onChange }: { active: WorkspaceTab; onChange: (tab: WorkspaceTab) => void }) {
  return (
    <nav aria-label="Mjetet financiare" className="mb-7 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-soft sm:flex sm:flex-wrap">
      {tabs.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={`inline-flex min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-3 text-center text-sm font-medium leading-snug transition sm:flex-none sm:px-4 ${
            active === key ? 'bg-ink text-white' : 'text-slate-500 hover:bg-panel hover:text-ink'
          }`}
        >
          <Icon className="h-4 w-4" />
          {label}
        </button>
      ))}
    </nav>
  );
}
