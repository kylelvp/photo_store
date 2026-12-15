import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function AdminPageHeader({
  title,
  desc,
  actions,
}: {
  title: string;
  desc: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-[24px] font-bold leading-tight text-ink md:text-[28px]">
          {title}
        </h1>
        <p className="mt-1.5 max-w-[620px] text-[13px] leading-relaxed text-muted">{desc}</p>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  desc,
  actions,
  children,
  className,
}: {
  title?: string;
  desc?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('rounded-[10px] border border-line bg-surface', className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div>
            {title && <h2 className="text-[14px] font-semibold text-ink">{title}</h2>}
            {desc && <p className="mt-0.5 text-[12px] text-muted">{desc}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({
  label,
  value,
  unit,
  hint,
  accent,
}: {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
      <div className="text-[11px] uppercase tracking-[0.14em] text-muted">{label}</div>
      <div className="mt-2 flex items-baseline gap-1">
        <span
          className={cn(
            'font-num text-[26px] font-medium leading-none',
            accent ? 'text-brand' : 'text-ink',
          )}
        >
          {value}
        </span>
        {unit && <span className="text-[12px] text-muted">{unit}</span>}
      </div>
      {hint && <div className="mt-2 text-[11px] text-muted">{hint}</div>}
    </div>
  );
}

export function StatusPill({
  tone,
  children,
}: {
  tone: 'ok' | 'warn' | 'err' | 'muted';
  children: ReactNode;
}) {
  const tones = {
    ok: 'bg-[#EAF3EE] text-[#1F6B4A]',
    warn: 'bg-[#FBF1E4] text-[#A8621A]',
    err: 'bg-[#FBEDE9] text-[#B3352B]',
    muted: 'bg-ink/5 text-muted',
  } as const;
  return (
    <span className={cn('inline-flex items-center rounded-sm px-2 py-0.5 text-[11px] font-medium', tones[tone])}>
      {children}
    </span>
  );
}

export function AdminTable({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-line bg-surface-2 text-[11px] uppercase tracking-[0.12em] text-muted">
            {head.map((h) => (
              <th key={h} className="whitespace-nowrap px-5 py-2.5 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
