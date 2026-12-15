import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { opsApi } from '@/admin/opsApi';
import { SETTLEMENT_STATUS_LABEL, type SettlementStatus } from '@/admin/opsTypes';
import { AdminPageHeader, AdminTable, Panel, StatusPill } from '@/components/admin/AdminUI';
import { formatSalary } from '@/lib/format';
import { cn } from '@/lib/utils';

const TABS: { id: 'all' | SettlementStatus; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'pending', label: '待发放' },
  { id: 'paid', label: '已发放' },
  { id: 'failed', label: '发放失败' },
];

const TONE: Record<SettlementStatus, 'ok' | 'warn' | 'err' | 'muted'> = {
  pending: 'warn',
  paid: 'ok',
  failed: 'err',
};

export default function AdminSettlements() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'all' | SettlementStatus>('all');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const query = useQuery({ queryKey: ['ops', 'settlements'], queryFn: opsApi.settlements });
  const rows = query.data ?? [];

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      opsApi.patchSettlement(id, { status }),
    onSuccess: (updated) => {
      setFeedback(`结算单 ${updated.settlementNo} 已标记为「${SETTLEMENT_STATUS_LABEL[updated.status]}」。`);
      setError('');
      void queryClient.invalidateQueries({ queryKey: ['ops'] });
    },
    onError: (err: Error) => setError(err.message),
  });

  const filtered = useMemo(
    () => (tab === 'all' ? rows : rows.filter((row) => row.status === tab)),
    [rows, tab],
  );

  const pending = rows.filter((row) => row.status === 'pending');
  const paid = rows.filter((row) => row.status === 'paid');
  const pendingNet = pending.reduce((sum, row) => sum + row.netAmount, 0);
  const paidGmv = paid.reduce((sum, row) => sum + row.grossAmount, 0);
  const paidCommission = paid.reduce((sum, row) => sum + row.commissionAmount, 0);

  const counts = {
    all: rows.length,
    pending: pending.length,
    paid: paid.length,
    failed: rows.filter((row) => row.status === 'failed').length,
  };

  return (
    <>
      <AdminPageHeader
        title="结算发放"
        desc="每月为在岗订单生成结算单，确认后标记发放。金额按订单月薪与平台服务费自动拆分为平台佣金与设计师实发。"
        actions={
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3.5 text-[13px] text-ink transition-colors hover:bg-surface-2"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', query.isFetching && 'animate-spin')} strokeWidth={1.8} />
            刷新
          </button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted">待发放金额</div>
          <div className="font-num mt-2 text-[24px] font-medium text-brand">¥{formatSalary(pendingNet)}</div>
          <div className="mt-1 text-[11px] text-muted">{pending.length} 张结算单</div>
        </div>
        <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted">累计成交额</div>
          <div className="font-num mt-2 text-[24px] font-medium text-ink">¥{formatSalary(paidGmv)}</div>
          <div className="mt-1 text-[11px] text-muted">仅统计已发放</div>
        </div>
        <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted">平台佣金</div>
          <div className="font-num mt-2 text-[24px] font-medium text-ink">
            ¥{formatSalary(paidCommission)}
          </div>
          <div className="mt-1 text-[11px] text-muted">已结算到账</div>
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
        <AdminTable head={['结算单号', '关联订单', '账期', '应发', '平台佣金', '设计师实发', '状态', '操作']}>
          {filtered.map((row) => (
            <tr key={row.id} className="border-b border-line last:border-b-0">
              <td className="font-num px-5 py-3 text-[12px] text-ink">{row.settlementNo}</td>
              <td className="font-num px-5 py-3 text-[12px] text-muted">{row.orderNo}</td>
              <td className="font-num px-5 py-3 text-[12px] text-ink-soft">{row.period}</td>
              <td className="font-num px-5 py-3 text-[13px] text-ink">¥{formatSalary(row.grossAmount)}</td>
              <td className="font-num px-5 py-3 text-[12px] text-muted">
                ¥{formatSalary(row.commissionAmount)}
              </td>
              <td className="font-num px-5 py-3 text-[13px] text-ink">¥{formatSalary(row.netAmount)}</td>
              <td className="px-5 py-3">
                <StatusPill tone={TONE[row.status]}>{SETTLEMENT_STATUS_LABEL[row.status]}</StatusPill>
                {row.paidOn && <div className="font-num mt-1 text-[10px] text-muted">{row.paidOn}</div>}
              </td>
              <td className="px-5 py-3">
                {row.status === 'pending' ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={mutation.isPending}
                      onClick={() => mutation.mutate({ id: row.id, status: 'paid' })}
                      className="inline-flex h-7 items-center gap-1 rounded-sm border border-[#1F6B4A]/30 px-2 text-[11px] text-[#1F6B4A] transition-colors hover:bg-[#EAF3EE]"
                    >
                      <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                      标记已发放
                    </button>
                    <button
                      type="button"
                      disabled={mutation.isPending}
                      onClick={() => mutation.mutate({ id: row.id, status: 'failed' })}
                      className="inline-flex h-7 items-center rounded-sm border border-[#B3352B]/30 px-2 text-[11px] text-[#B3352B] transition-colors hover:bg-[#FBEDE9]"
                    >
                      发放失败
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] text-muted">{row.remark || '—'}</span>
                )}
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={8} className="px-5 py-14 text-center text-[13px] text-muted">
                {query.isLoading ? '正在加载结算单…' : '该状态下没有结算单，可在订单页生成'}
              </td>
            </tr>
          )}
        </AdminTable>
      </Panel>
    </>
  );
}
