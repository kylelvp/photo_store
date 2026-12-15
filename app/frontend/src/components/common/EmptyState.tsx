import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  description: string;
  onReset?: () => void;
  actionLabel?: string;
  actionTo?: string;
}

export function EmptyState({ title, description, onReset, actionLabel, actionTo }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[10px] border border-dashed border-line bg-surface px-6 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-line">
        <Search className="h-6 w-6 text-muted" strokeWidth={1.5} />
      </div>
      <h3 className="mt-5 font-serif text-[18px] font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-[320px] text-[13px] leading-relaxed text-muted">{description}</p>
      <div className="mt-6 flex items-center gap-2">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="h-10 rounded-md bg-ink px-5 text-[13px] font-medium text-paper transition-colors hover:bg-ink-soft"
          >
            清除筛选
          </button>
        )}
        {actionTo && (
          <Link
            to={actionTo}
            className={cn(
              'h-10 rounded-md border border-line px-5 text-[13px] font-medium leading-[38px] text-ink transition-colors hover:bg-surface-2',
            )}
          >
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
