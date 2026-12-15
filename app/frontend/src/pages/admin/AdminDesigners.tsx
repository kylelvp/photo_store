import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { useAdmin } from '@/admin/AdminStore';
import { DESIGNER_STATUS_LABEL, type DesignerStatus } from '@/admin/types';
import { AdminPageHeader, AdminTable, Panel, StatusPill } from '@/components/admin/AdminUI';
import { SmartImage } from '@/components/common/SmartImage';
import { formatSalary } from '@/lib/format';
import { cn } from '@/lib/utils';

const TABS: { id: 'all' | DesignerStatus; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'pending', label: '待审核' },
  { id: 'active', label: '在岗' },
  { id: 'paused', label: '已暂停' },
];

export default function AdminDesigners() {
  const { designers, setDesignerStatus, approveApplicant, rejectApplicant } = useAdmin();
  const [tab, setTab] = useState<'all' | DesignerStatus>('all');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return designers.filter((d) => {
      if (tab !== 'all' && d.status !== tab) return false;
      if (!kw) return true;
      return [d.name, d.level, d.city, ...d.categories, ...d.skills]
        .join(' ')
        .toLowerCase()
        .includes(kw);
    });
  }, [designers, tab, q]);

  const counts = {
    all: designers.length,
    pending: designers.filter((d) => d.status === 'pending').length,
    active: designers.filter((d) => d.status === 'active').length,
    paused: designers.filter((d) => d.status === 'paused').length,
  };

  return (
    <>
      <AdminPageHeader
        title="设计师管理"
        desc="审核入驻申请、维护接单状态。暂停后该设计师不再出现在前台的「可接单」结果中。"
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

        <div className="relative ml-auto w-full sm:w-[260px]">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.6}
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="搜索设计师"
            placeholder="搜索姓名、类目或技能"
            className="h-9 w-full rounded-md border border-line bg-surface pl-8 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
      </div>

      <Panel>
        <AdminTable head={['设计师', '职级 / 类目', '月薪', '联系方式', '状态', '操作']}>
          {rows.map((d) => (
            <tr key={d.id} className="border-b border-line align-middle last:border-b-0">
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <SmartImage
                    file={d.avatar}
                    alt={`${d.name}的头像`}
                    className="h-9 w-9 shrink-0 rounded-full"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-ink">{d.name}</div>
                    <div className="truncate text-[11px] text-muted">
                      {d.city} · {d.years} · {d.joinedAt} 入驻
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-5 py-3.5">
                <div className="text-[12px] text-ink-soft">{d.level}</div>
                <div className="truncate text-[11px] text-muted">{d.categories.join(' / ')}</div>
              </td>
              <td className="font-num px-5 py-3.5 text-[13px] text-ink">
                ¥{formatSalary(d.salary)}
              </td>
              <td className="font-num px-5 py-3.5 text-[12px] text-muted">{d.contact}</td>
              <td className="px-5 py-3.5">
                <StatusPill
                  tone={d.status === 'active' ? 'ok' : d.status === 'pending' ? 'warn' : 'muted'}
                >
                  {DESIGNER_STATUS_LABEL[d.status]}
                </StatusPill>
              </td>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-1.5">
                  {d.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => approveApplicant(d.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-brand px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-[#bf3823]"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                        通过
                      </button>
                      <button
                        type="button"
                        onClick={() => rejectApplicant(d.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-line px-2.5 text-[12px] text-ink-soft transition-colors hover:border-[#B3352B] hover:text-[#B3352B]"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                        驳回
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setDesignerStatus(d.id, d.status === 'active' ? 'paused' : 'active')
                      }
                      className="h-8 rounded-md border border-line px-2.5 text-[12px] text-ink-soft transition-colors hover:border-ink/30 hover:bg-surface-2"
                    >
                      {d.status === 'active' ? '暂停接单' : '恢复接单'}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={6} className="px-5 py-14 text-center text-[13px] text-muted">
                没有符合条件的设计师
              </td>
            </tr>
          )}
        </AdminTable>
      </Panel>
    </>
  );
}
