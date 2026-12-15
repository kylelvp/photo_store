import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, MessageSquare, RefreshCw } from 'lucide-react';
import { opsApi } from '@/admin/opsApi';
import { TICKET_STATUS_LABEL, type OpsTicket, type TicketStatus } from '@/admin/opsTypes';
import { AdminPageHeader, Panel, StatusPill } from '@/components/admin/AdminUI';
import { cn } from '@/lib/utils';

const TABS: { id: 'all' | TicketStatus; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'open', label: '待处理' },
  { id: 'processing', label: '处理中' },
  { id: 'resolved', label: '已解决' },
  { id: 'closed', label: '已关闭' },
];

const TONE: Record<TicketStatus, 'ok' | 'warn' | 'err' | 'muted'> = {
  open: 'err',
  processing: 'warn',
  resolved: 'ok',
  closed: 'muted',
};

const FIELD =
  'w-full rounded-md border border-line bg-surface px-2.5 py-2 text-[13px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

export default function AdminTickets() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'all' | TicketStatus>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const query = useQuery({ queryKey: ['ops', 'tickets'], queryFn: opsApi.tickets });
  const tickets = query.data ?? [];

  const mutation = useMutation({
    mutationFn: ({ id, status, resolved_note }: { id: string; status: string; resolved_note?: string }) =>
      opsApi.patchTicket(id, { status, resolved_note }),
    onSuccess: (updated) => {
      setFeedback(`工单 ${updated.ticketNo} 已更新为「${TICKET_STATUS_LABEL[updated.status]}」。`);
      setError('');
      setActiveId(null);
      setNote('');
      void queryClient.invalidateQueries({ queryKey: ['ops'] });
    },
    onError: (err: Error) => setError(err.message),
  });

  const rows = useMemo(
    () => (tab === 'all' ? tickets : tickets.filter((ticket) => ticket.status === tab)),
    [tickets, tab],
  );

  const counts = {
    all: tickets.length,
    open: tickets.filter((ticket) => ticket.status === 'open').length,
    processing: tickets.filter((ticket) => ticket.status === 'processing').length,
    resolved: tickets.filter((ticket) => ticket.status === 'resolved').length,
    closed: tickets.filter((ticket) => ticket.status === 'closed').length,
  };

  const active = tickets.find((ticket) => ticket.id === activeId) ?? null;

  const openTicket = (ticket: OpsTicket) => {
    setActiveId(ticket.id);
    setNote(ticket.resolvedNote);
  };

  return (
    <>
      <AdminPageHeader
        title="服务工单"
        desc="雇主与设计师提交的售后诉求。核实后按工单结论扣减当月费用或记录履约异常。"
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

      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <Panel>
          <ul className="divide-y divide-line">
            {rows.map((ticket) => (
              <li key={ticket.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14px] font-semibold text-ink">{ticket.subject}</h3>
                      <StatusPill tone={TONE[ticket.status]}>
                        {TICKET_STATUS_LABEL[ticket.status]}
                      </StatusPill>
                      {ticket.priority === 'high' && <StatusPill tone="err">高优先级</StatusPill>}
                    </div>
                    <div className="font-num mt-1 text-[11px] text-muted">
                      {ticket.ticketNo} · {ticket.company || '未知店铺'}
                      {ticket.orderNo ? ` · 订单 ${ticket.orderNo}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openTicket(ticket)}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-line px-2.5 text-[12px] text-ink-soft transition-colors hover:bg-surface-2"
                  >
                    <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.8} />
                    处理
                  </button>
                </div>

                <p className="mt-2 text-[12px] leading-relaxed text-ink-soft">
                  {ticket.detail || '（无补充说明）'}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-muted">
                  <span>{ticket.category || '未分类'}</span>
                  <span className="font-num">{ticket.openedAt}</span>
                  <span>联系：{ticket.contact || '—'}</span>
                  {ticket.handler && <span className="ml-auto">处理人：{ticket.handler}</span>}
                </div>

                {ticket.resolvedNote && (
                  <p className="mt-2 rounded-sm bg-surface-2 px-2.5 py-1.5 text-[11px] leading-relaxed text-muted">
                    处理结论：{ticket.resolvedNote}
                  </p>
                )}
              </li>
            ))}
            {rows.length === 0 && (
              <li className="px-5 py-14 text-center text-[13px] text-muted">
                {query.isLoading ? '正在加载工单…' : '该状态下没有工单'}
              </li>
            )}
          </ul>
        </Panel>

        <div className="xl:sticky xl:top-20 xl:self-start">
          <Panel
            title={active ? `处理 ${active.ticketNo}` : '处理工单'}
            desc={active ? '填写处理结论后选择处理结果' : '在左侧选择一条工单开始处理'}
          >
            {active ? (
              <div className="space-y-3 px-5 py-4">
                <div className="rounded-md bg-surface-2 px-3 py-2">
                  <div className="text-[12px] font-medium text-ink">{active.subject}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">{active.detail}</p>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-[12px] text-ink-soft">处理结论</span>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="核实结果、扣减天数、是否记录履约异常…"
                    className={`${FIELD} resize-none leading-relaxed`}
                  />
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {(['processing', 'resolved', 'closed'] as TicketStatus[]).map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={mutation.isPending}
                      onClick={() =>
                        mutation.mutate({
                          id: active.id,
                          status,
                          resolved_note: note.trim() || undefined,
                        })
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-line px-2.5 text-[12px] text-ink-soft transition-colors hover:bg-surface-2 disabled:opacity-50"
                    >
                      {status === 'resolved' && <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />}
                      {TICKET_STATUS_LABEL[status]}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-5 py-12 text-center text-[12px] text-muted">
                点击左侧工单的「处理」按钮
              </div>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
