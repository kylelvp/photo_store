import { useMemo, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { useAdmin } from '@/admin/AdminStore';
import { DEMAND_STATUS_LABEL, type Demand, type DemandStatus } from '@/admin/types';
import { AdminPageHeader, Panel, StatusPill } from '@/components/admin/AdminUI';
import { SmartImage } from '@/components/common/SmartImage';
import { formatSalary } from '@/lib/format';
import { cn } from '@/lib/utils';

const TABS: { id: 'all' | DemandStatus; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'matching', label: '待匹配' },
  { id: 'recommended', label: '已推荐' },
  { id: 'hired', label: '已雇佣' },
  { id: 'closed', label: '已关闭' },
];

const STATUS_TONE: Record<DemandStatus, 'ok' | 'warn' | 'err' | 'muted'> = {
  matching: 'err',
  recommended: 'warn',
  hired: 'ok',
  closed: 'muted',
};

export default function AdminDemands() {
  const { demands, designers, assignDemand, closeDemand } = useAdmin();
  const [tab, setTab] = useState<'all' | DemandStatus>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);

  const rows = useMemo(
    () => demands.filter((d) => (tab === 'all' ? true : d.status === tab)),
    [demands, tab],
  );

  const counts = {
    all: demands.length,
    matching: demands.filter((d) => d.status === 'matching').length,
    recommended: demands.filter((d) => d.status === 'recommended').length,
    hired: demands.filter((d) => d.status === 'hired').length,
    closed: demands.filter((d) => d.status === 'closed').length,
  };

  const active = demands.find((d) => d.id === activeId) ?? null;

  /** 按类目命中数排序，给出候选设计师 */
  const candidates = useMemo(() => {
    if (!active) return [];
    return [...designers]
      .filter((d) => d.status === 'active')
      .map((d) => ({
        designer: d,
        score:
          (d.categories.includes(active.category) ? 3 : 0) +
          (d.level === active.level ? 2 : 0) +
          (d.workIds.length > 0 ? 1 : 0),
      }))
      .sort((a, b) => b.score - a.score || b.designer.rating - a.designer.rating)
      .slice(0, 5);
  }, [active, designers]);

  const openMatch = (d: Demand) => {
    setActiveId(d.id);
    setPicked(d.recommendedIds);
  };

  return (
    <>
      <AdminPageHeader
        title="需求单"
        desc="雇主提交的雇佣需求。按类目与职级筛选候选人并推荐，推荐后雇主可在前台看到人选。"
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex overflow-x-auto rounded-md border border-line bg-surface p-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'shrink-0 rounded-sm px-3 py-1.5 text-[12px] font-medium transition-colors',
                tab === t.id ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-surface-2',
              )}
            >
              {t.label}
              <span className="font-num ml-1.5 opacity-60">{counts[t.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <Panel>
          <ul className="divide-y divide-line">
            {rows.map((d) => (
              <li key={d.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14px] font-semibold text-ink">{d.shop}</h3>
                      <StatusPill tone={STATUS_TONE[d.status]}>
                        {DEMAND_STATUS_LABEL[d.status]}
                      </StatusPill>
                    </div>
                    <div className="mt-1 text-[11px] text-muted">
                      {d.category} · 期望 {d.level} · ¥{d.budget}/月 · {d.createdAt}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {d.status !== 'closed' && d.status !== 'hired' && (
                      <button
                        type="button"
                        onClick={() => openMatch(d)}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-brand px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-[#bf3823]"
                      >
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                        {d.status === 'recommended' ? '调整推荐' : '匹配人选'}
                      </button>
                    )}
                    {d.status !== 'closed' && d.status !== 'hired' && (
                      <button
                        type="button"
                        onClick={() => closeDemand(d.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-line px-2.5 text-[12px] text-ink-soft transition-colors hover:bg-surface-2"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                        关闭
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-2.5 text-[12px] leading-relaxed text-ink-soft">{d.brief}</p>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                  {d.scenes.map((s) => (
                    <span key={s} className="rounded-sm bg-surface-2 px-1.5 py-0.5 text-muted">
                      {s}
                    </span>
                  ))}
                  <span className="ml-auto font-num text-muted">联系：{d.contact}</span>
                </div>

                {d.recommendedIds.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
                    <span className="text-[11px] text-muted">已推荐</span>
                    {d.recommendedIds.map((id) => {
                      const p = designers.find((x) => x.id === id);
                      if (!p) return null;
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 rounded-sm border border-line bg-surface px-1.5 py-0.5 text-[11px] text-ink-soft"
                        >
                          {p.name}
                          <span className="font-num text-muted">¥{formatSalary(p.salary)}</span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </li>
            ))}
            {rows.length === 0 && (
              <li className="px-5 py-14 text-center text-[13px] text-muted">
                该状态下没有需求单
              </li>
            )}
          </ul>
        </Panel>

        {/* 匹配面板 */}
        <div className="xl:sticky xl:top-20 xl:self-start">
          <Panel
            title={active ? `为「${active.shop}」推荐人选` : '匹配人选'}
            desc={
              active
                ? `候选按类目与职级命中排序，建议推荐 3 位`
                : '在左侧选择一条需求单开始匹配'
            }
          >
            {active ? (
              <div className="px-5 py-4">
                {candidates.map(({ designer, score }) => {
                  const on = picked.includes(designer.id);
                  return (
                    <button
                      key={designer.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setPicked((prev) =>
                          prev.includes(designer.id)
                            ? prev.filter((x) => x !== designer.id)
                            : [...prev, designer.id],
                        )
                      }
                      className={cn(
                        'mb-2 flex w-full items-center gap-2.5 rounded-md border p-2.5 text-left transition-colors',
                        on
                          ? 'border-brand bg-brand-soft'
                          : 'border-line hover:border-ink/25 hover:bg-surface-2',
                      )}
                    >
                      <SmartImage
                        file={designer.avatar}
                        alt={`${designer.name}的头像`}
                        className="h-9 w-9 shrink-0 rounded-full"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[12px] font-medium text-ink">
                            {designer.name}
                          </span>
                          <span className="shrink-0 text-[10px] text-muted">{designer.level}</span>
                        </div>
                        <div className="truncate text-[11px] text-muted">
                          {designer.categories.join(' / ')} · ¥{formatSalary(designer.salary)}
                        </div>
                      </div>
                      <span
                        className={cn(
                          'font-num shrink-0 rounded-sm px-1.5 py-0.5 text-[10px]',
                          score >= 5 ? 'bg-[#EAF3EE] text-[#1F6B4A]' : 'bg-ink/5 text-muted',
                        )}
                      >
                        {score >= 5 ? '高匹配' : `${score} 分`}
                      </span>
                      {on && <Check className="h-4 w-4 shrink-0 text-brand" strokeWidth={2.4} />}
                    </button>
                  );
                })}

                {candidates.length === 0 && (
                  <p className="py-6 text-center text-[12px] text-muted">
                    暂无可接单的候选设计师
                  </p>
                )}

                <button
                  type="button"
                  disabled={picked.length === 0}
                  onClick={() => {
                    assignDemand(active.id, picked);
                    setActiveId(null);
                  }}
                  className="mt-2 h-9 w-full rounded-md bg-brand text-[12px] font-semibold text-white transition-colors hover:bg-[#bf3823] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  确认推荐 {picked.length} 位
                </button>
              </div>
            ) : (
              <div className="px-5 py-12 text-center text-[12px] text-muted">
                点击左侧需求单的「匹配人选」
              </div>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
