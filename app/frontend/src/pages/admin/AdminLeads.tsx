import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Phone, RefreshCw, UserCheck } from 'lucide-react';
import { useAdmin } from '@/admin/AdminStore';
import { opsApi } from '@/admin/opsApi';
import { LEAD_STATUS_LABEL, type LeadStatus } from '@/admin/opsTypes';
import { AdminPageHeader, AdminTable, Panel, StatusPill } from '@/components/admin/AdminUI';
import { cn } from '@/lib/utils';

const TABS: { id: 'all' | LeadStatus; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'new', label: '新线索' },
  { id: 'contacted', label: '已联系' },
  { id: 'qualified', label: '意向确认' },
  { id: 'closed', label: '已关闭' },
];

const TONE: Record<LeadStatus, 'ok' | 'warn' | 'err' | 'muted'> = {
  new: 'err',
  contacted: 'warn',
  qualified: 'ok',
  closed: 'muted',
};

const NEXT_STATUS: Record<LeadStatus, LeadStatus | null> = {
  new: 'contacted',
  contacted: 'qualified',
  qualified: 'closed',
  closed: null,
};

export default function AdminLeads() {
  const queryClient = useQueryClient();
  const { viewer } = useAdmin();
  const [tab, setTab] = useState<'all' | LeadStatus>('all');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const query = useQuery({ queryKey: ['ops', 'leads'], queryFn: opsApi.leads });
  const leads = query.data ?? [];

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      opsApi.patchLead(id, { status, owner: viewer?.name || '平台运营' }),
    onSuccess: (updated) => {
      setFeedback(`线索 ${updated.leadNo} 已更新为「${LEAD_STATUS_LABEL[updated.status]}」。`);
      setError('');
      void queryClient.invalidateQueries({ queryKey: ['ops'] });
    },
    onError: (err: Error) => setError(err.message),
  });

  const rows = useMemo(
    () => (tab === 'all' ? leads : leads.filter((lead) => lead.status === tab)),
    [leads, tab],
  );

  const counts = {
    all: leads.length,
    new: leads.filter((lead) => lead.status === 'new').length,
    contacted: leads.filter((lead) => lead.status === 'contacted').length,
    qualified: leads.filter((lead) => lead.status === 'qualified').length,
    closed: leads.filter((lead) => lead.status === 'closed').length,
  };

  return (
    <>
      <AdminPageHeader
        title="咨询线索"
        desc="来自联系表单与需求页的咨询。按状态推进跟进，负责人记录在服务端，便于交接。"
        actions={
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3.5 text-[13px] text-ink transition-colors hover:bg-surface-2"
          >
            <RefreshCw
              className={cn('h-3.5 w-3.5', query.isFetching && 'animate-spin')}
              strokeWidth={1.8}
            />
            刷新
          </button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted">待跟进</div>
          <div className="font-num mt-2 text-[24px] font-medium text-brand">{counts.new}</div>
        </div>
        <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted">意向确认</div>
          <div className="font-num mt-2 text-[24px] font-medium text-ink">{counts.qualified}</div>
        </div>
        <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted">累计线索</div>
          <div className="font-num mt-2 text-[24px] font-medium text-ink">{leads.length}</div>
        </div>
      </div>

      {(feedback || error) && (
        <p
          className={cn(
            'mb-3 rounded-md border px-3 py-2 text-[12px]',
            error
              ? 'border-[#B3352B]/30 bg-[#B3352B]/5 text-[#B3352B]'
              : 'border-[#1F6B4A]/25 bg-[#EAF3EE] text-[#1F6B4A]',
          )}
        >
          {error || feedback}
        </p>
      )}

      <div className="mb-4 flex overflow-x-auto rounded-md border border-line bg-surface p-0.5">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              'shrink-0 rounded-sm px-3 py-1.5 text-[12px] font-medium transition-colors',
              tab === item.id ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-surface-2',
            )}
          >
            {item.label}
            <span className="font-num ml-1.5 opacity-60">{counts[item.id]}</span>
          </button>
        ))}
      </div>

      <Panel>
        <AdminTable head={['线索号', '联系人', '意向', '来源', '状态', '负责人', '操作']}>
          {rows.map((lead) => {
            const next = NEXT_STATUS[lead.status];
            return (
              <tr key={lead.id} className="border-b border-line last:border-b-0">
                <td className="px-5 py-3">
                  <div className="font-num text-[12px] text-ink">{lead.leadNo}</div>
                  <div className="font-num text-[11px] text-muted">{lead.createdOn}</div>
                </td>
                <td className="px-5 py-3">
                  <div className="text-[13px] text-ink">{lead.name}</div>
                  <div className="text-[11px] text-muted">{lead.company || '个人'}</div>
                  <div className="font-num mt-0.5 inline-flex items-center gap-1 text-[11px] text-ink-soft">
                    <Phone className="h-3 w-3" strokeWidth={1.8} />
                    {lead.contact}
                  </div>
                </td>
                <td className="px-5 py-3">
                  <div className="text-[12px] text-ink-soft">{lead.intent || '—'}</div>
                  {lead.message && (
                    <div className="mt-0.5 line-clamp-2 max-w-[280px] text-[11px] leading-relaxed text-muted">
                      {lead.message}
                    </div>
                  )}
                </td>
                <td className="px-5 py-3 text-[11px] text-muted">{lead.source || '—'}</td>
                <td className="px-5 py-3">
                  <StatusPill tone={TONE[lead.status]}>{LEAD_STATUS_LABEL[lead.status]}</StatusPill>
                </td>
                <td className="px-5 py-3 text-[12px] text-ink-soft">{lead.owner || '未分配'}</td>
                <td className="px-5 py-3">
                  {next ? (
                    <button
                      type="button"
                      disabled={mutation.isPending}
                      onClick={() => mutation.mutate({ id: lead.id, status: next })}
                      className="inline-flex h-7 items-center gap-1 rounded-sm border border-line px-2 text-[11px] text-ink-soft transition-colors hover:bg-surface-2 disabled:opacity-50"
                    >
                      <UserCheck className="h-3 w-3" strokeWidth={2} />
                      标记{LEAD_STATUS_LABEL[next]}
                    </button>
                  ) : (
                    <span className="text-[11px] text-muted">已结束</span>
                  )}
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-5 py-14 text-center text-[13px] text-muted">
                {query.isLoading ? '正在加载线索…' : '该状态下没有线索'}
              </td>
            </tr>
          )}
        </AdminTable>
      </Panel>
    </>
  );
}
