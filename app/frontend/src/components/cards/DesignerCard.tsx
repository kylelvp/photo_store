import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import type { Designer } from '@/data/types';
import { formatSalary } from '@/lib/format';
import { SmartImage } from '@/components/common/SmartImage';

interface DesignerCardProps {
  designer: Designer;
  onContact: (designer: Designer) => void;
}

export function DesignerCard({ designer, onContact }: DesignerCardProps) {
  const extraCategories = designer.categories.length - 2;

  return (
    <article className="card-hover flex flex-col rounded-[10px] border border-line bg-surface p-5">
      <div className="flex items-start gap-3.5">
        <SmartImage
          file={designer.avatar}
          alt={`${designer.name}的头像`}
          className="h-14 w-14 shrink-0 rounded-full"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-[17px] font-semibold text-ink">{designer.name}</h3>
            <span className="shrink-0 rounded-sm bg-ink/5 px-1.5 py-0.5 text-[11px] font-medium text-ink-soft">
              {designer.level}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
              {designer.city}
            </span>
            <span aria-hidden>·</span>
            <span>{designer.years}</span>
            <span aria-hidden>·</span>
            <span>
              {designer.gender} / {designer.age}岁
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1 text-[12px] text-muted">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" strokeWidth={0} />
            <span className="font-num text-ink">{designer.rating.toFixed(1)}</span>
            <span>· 已服务 {designer.orders} 单</span>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-num text-[20px] font-medium leading-none text-brand">
            ¥{formatSalary(designer.salary)}
          </div>
          <div className="mt-1 text-[11px] text-muted">/ 月</div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {designer.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-sm border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] text-ink-soft"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted">
        <span className="text-[11px] uppercase tracking-[0.12em]">擅长</span>
        {designer.categories.slice(0, 2).map((c) => (
          <span key={c} className="text-ink-soft">
            {c}
          </span>
        ))}
        {extraCategories > 0 && <span className="text-muted">+{extraCategories}</span>}
      </div>

      <p className="clamp-2 mt-3 text-[13px] leading-relaxed text-ink-soft">{designer.advantage}</p>

      <div className="mt-auto flex items-center gap-2 pt-4">
        <Link
          to={`/designers/${designer.id}`}
          className="flex h-9 flex-1 items-center justify-center rounded-md border border-ink bg-ink text-[13px] font-medium text-paper transition-colors hover:bg-ink-soft"
        >
          查看主页
        </Link>
        <button
          type="button"
          onClick={() => onContact(designer)}
          className="h-9 flex-1 rounded-md border border-brand bg-transparent text-[13px] font-medium text-brand transition-colors hover:bg-brand-soft"
        >
          沟通
        </button>
      </div>
    </article>
  );
}
