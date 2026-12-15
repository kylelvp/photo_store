import { cn } from '@/lib/utils';

interface Option {
  id: string;
  label: string;
}

interface FilterGroupProps {
  title: string;
  options: Option[];
  value: string;
  onChange: (id: string) => void;
  columns?: 2 | 3;
}

export function FilterGroup({ title, options, value, onChange, columns = 3 }: FilterGroupProps) {
  return (
    <div role="group" aria-label={title} className="border-b border-line pb-5 last:border-b-0">
      <div className="mb-2.5 text-[11px] uppercase tracking-[0.16em] text-muted">{title}</div>
      <div className={cn('grid gap-1.5', columns === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.id)}
              className={cn(
                'min-h-[34px] rounded-md border px-2 py-1 text-[12px] leading-tight transition-colors',
                active
                  ? 'border-brand bg-brand-soft font-medium text-brand'
                  : 'border-transparent bg-transparent text-ink-soft hover:bg-surface-2',
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SalaryInputProps {
  min: string;
  max: string;
  onMinChange: (v: string) => void;
  onMaxChange: (v: string) => void;
  onApply: () => void;
}

export function SalaryInput({ min, max, onMinChange, onMaxChange, onApply }: SalaryInputProps) {
  const inputClass =
    'font-num h-9 w-full rounded-md border border-line bg-surface px-2.5 text-[13px] text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

  return (
    <div className="border-b border-line pb-5 last:border-b-0">
      <div className="mb-2.5 text-[11px] uppercase tracking-[0.16em] text-muted">月薪区间</div>
      <div className="flex items-center gap-1.5">
        <input
          inputMode="numeric"
          aria-label="最低月薪"
          placeholder="3000"
          value={min}
          onChange={(e) => onMinChange(e.target.value.replace(/\D/g, ''))}
          className={inputClass}
        />
        <span className="text-muted">–</span>
        <input
          inputMode="numeric"
          aria-label="最高月薪"
          placeholder="不限"
          value={max}
          onChange={(e) => onMaxChange(e.target.value.replace(/\D/g, ''))}
          className={inputClass}
        />
      </div>
      <button
        type="button"
        onClick={onApply}
        className="mt-2 h-9 w-full rounded-md border border-ink bg-ink text-[13px] font-medium text-paper transition-colors hover:bg-ink-soft"
      >
        确定
      </button>
    </div>
  );
}
