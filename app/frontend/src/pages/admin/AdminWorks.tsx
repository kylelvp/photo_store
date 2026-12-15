import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, X } from 'lucide-react';
import { useAdmin } from '@/admin/AdminStore';
import { WORK_STATUS_LABEL, type WorkStatus } from '@/admin/types';
import { AdminPageHeader, Panel, StatusPill } from '@/components/admin/AdminUI';
import { SmartImage } from '@/components/common/SmartImage';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/utils';

const TABS: { id: 'all' | WorkStatus; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'pending', label: '待审核' },
  { id: 'approved', label: '已上展' },
  { id: 'rejected', label: '已驳回' },
];

export default function AdminWorks() {
  const { works, setWorkStatus } = useAdmin();
  const [tab, setTab] = useState<'all' | WorkStatus>('pending');

  const rows = useMemo(
    () => works.filter((w) => (tab === 'all' ? true : w.status === tab)),
    [works, tab],
  );

  const counts = {
    all: works.length,
    pending: works.filter((w) => w.status === 'pending').length,
    approved: works.filter((w) => w.status === 'approved').length,
    rejected: works.filter((w) => w.status === 'rejected').length,
  };

  return (
    <>
      <AdminPageHeader
        title="作品审核"
        desc="审核设计师提交的作品。通过后作品会进入前台的「设计作品」列表，驳回需在前台外说明原因。"
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex rounded-md border border-line bg-surface p-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'rounded-sm px-3 py-1.5 text-[12px] font-medium transition-colors',
                tab === t.id ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-surface-2',
              )}
            >
              {t.label}
              <span className="font-num ml-1.5 opacity-60">{counts[t.id]}</span>
            </button>
          ))}
        </div>
        <span className="ml-auto text-[12px] text-muted">共 {rows.length} 款作品</span>
      </div>

      {rows.length === 0 ? (
        <Panel>
          <div className="px-5 py-16 text-center text-[13px] text-muted">
            该状态下没有作品，切换到「全部」查看其他记录。
          </div>
        </Panel>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((w) => (
            <article key={w.id} className="overflow-hidden rounded-[10px] border border-line bg-surface">
              <div className="relative">
                <SmartImage file={w.cover} alt={`${w.title}封面`} className="aspect-[4/3] w-full" />
                <span className="absolute left-2.5 top-2.5 rounded-sm bg-ink/85 px-2 py-0.5 text-[11px] text-paper">
                  {w.type}
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="clamp-2 text-[14px] font-semibold leading-snug text-ink">
                    {w.title}
                  </h3>
                  <StatusPill
                    tone={
                      w.status === 'approved' ? 'ok' : w.status === 'pending' ? 'warn' : 'err'
                    }
                  >
                    {WORK_STATUS_LABEL[w.status]}
                  </StatusPill>
                </div>

                <div className="mt-1.5 text-[11px] text-muted">
                  {w.categories.join(' / ')} · {w.submittedAt} 提交
                </div>

                <div className="mt-2.5 flex items-center gap-3 border-t border-line pt-2.5 text-[11px] text-muted">
                  <span className="font-num">浏览 {formatCount(w.views)}</span>
                  <span className="font-num">点赞 {formatCount(w.likes)}</span>
                  <Link
                    to={`/works/${w.id}`}
                    className="ml-auto inline-flex items-center gap-1 text-brand hover:underline"
                  >
                    <Eye className="h-3 w-3" strokeWidth={1.8} />
                    前台预览
                  </Link>
                </div>

                <div className="mt-3 flex gap-1.5">
                  {w.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => setWorkStatus(w.id, 'approved')}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-md bg-brand text-[12px] font-medium text-white transition-colors hover:bg-[#bf3823]"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                      通过
                    </button>
                  )}
                  {w.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => setWorkStatus(w.id, 'rejected')}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-md border border-line text-[12px] text-ink-soft transition-colors hover:border-[#B3352B] hover:text-[#B3352B]"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                      驳回
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
