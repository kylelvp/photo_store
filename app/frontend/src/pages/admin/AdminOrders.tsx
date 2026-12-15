import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, CheckCircle2, Plus, Receipt } from 'lucide-react';
import { useAdmin } from '@/admin/AdminStore';
import { opsApi } from '@/admin/opsApi';
import { ORDER_STATUS_LABEL, type OpsOrder, type OrderStatus } from '@/admin/opsTypes';
import { AdminPageHeader, AdminTable, Panel, StatusPill } from '@/components/admin/AdminUI';
import { formatSalary } from '@/lib/format';
import { cn } from '@/lib/utils';

const TABS: { id: 'all' | OrderStatus; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'trial', label: '试用中' },
  { id: 'active', label: '在岗' },
  { id: 'finished', label: '已完结' },
  { id: 'cancelled', label: '已终止' },
];

const TONE: Record<OrderStatus, 'ok' | 'warn' | 'err' | 'muted'> = {
  pending: 'muted',
  trial: 'warn',
  active: 'ok',
  finished: 'muted',
  cancelled: 'err',
};

const FIELD =
  'w-full rounded-md border border-line bg-surface px-2.5 py-2 text-[13px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

export default function AdminOrders() {
  const { designers } = useAdmin();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'all' | OrderStatus>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const [designerId, setDesignerId] = useState('');
  const [company, setCompany] = useState('');
  const [salary, setSalary] = useState('');
  const [commission, setCommission] = useState('8');
  const [note, setNote] = useState('');

  const ordersQuery = useQuery({ queryKey: ['ops', 'orders'], queryFn: () => opsApi.orders() });
  const orders = ordersQuery.data ?? [];
  const activeDesigners = designers.filter((item) => item.status === 'active');

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['ops'] });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      opsApi.createOrder({
        designer_id: Number(designerId),
        company: company.trim(),
        monthly_salary: Number(salary) || 0,
        commission_rate: Number(commission) || 0,
        note: note.trim(),
      }),
    onSuccess: (created) => {
      setFeedback(`已开通订单 ${created.orderNo}，设计师「${created.designerName}」进入试用期。`);
      setError('');
      setFormOpen(false);
      setDesignerId('');
      setCompany('');
      setSalary('');
      setNote('');
      invalidate();
    },
    onError: (err: Error) => setError(err.message),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      opsApi.patchOrder(id, { status }),
    onSuccess: (updated) => {
      setFeedback(`订单 ${updated.orderNo} 已更新为「${ORDER_STATUS_LABEL[updated.status]}」。`);
      setError('');
      invalidate();
    },
    onError: (err: Error) => setError(err.message),
  });

  const settlementMutation = useMutation({
    mutationFn: (order: OpsOrder) =>
      opsApi.createSettlement({ order_id: Number(order.id) }),
    onSuccess: (created) => {
      setFeedback(`已生成结算单 ${created.settlementNo}，本期应发 ¥${formatSalary(created.netAmount)}。`);
      setError('');
      invalidate();
    },
    onError: (err: Error) => setError(err.message),
  });

  const rows = useMemo(
    () => (tab === 'all' ? orders : orders.filter((order) => order.status === tab)),
    [orders, tab],
  );

  const counts = {
    all: orders.length,
    trial: orders.filter((order) => order.status === 'trial').length,
    active: orders.filter((order) => order.status === 'active').length,
    finished: orders.filter((order) => order.status === 'finished').length,
    cancelled: orders.filter((order) => order.status === 'cancelled').length,
  };

  const billable = orders.filter((order) => order.status === 'trial' || order.status === 'active');
  const gmv = billable.reduce((sum, order) => sum + order.monthlySalary, 0);

  return (
    <>
      <AdminPageHeader
        title="雇佣订单"
        desc="雇主与设计师的按月雇佣关系。下单后进入三天试用，转正后每月生成结算单。"
        actions={
          <button
            type="button"
            onClick={() => setFormOpen((value) => !value)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            开通订单
          </button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted">在岗订单</div>
          <div className="font-num mt-2 text-[24px] font-medium text-ink">
            {counts.trial + counts.active}
          </div>
        </div>
        <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted">在岗月薪规模</div>
          <div className="font-num mt-2 text-[24px] font-medium text-brand">
            ¥{formatSalary(gmv)}
          </div>
        </div>
        <div className="rounded-[10px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted">累计订单</div>
          <div className="font-num mt-2 text-[24px] font-medium text-ink">{orders.length}</div>
        </div>
      </div>

      {formOpen && (
        <Panel title="开通雇佣订单" desc="选择在岗设计师，填写雇主与薪资，提交后进入三天试用期。" className="mb-4">
          <div className="grid gap-3 px-5 py-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[12px] text-ink-soft">设计师</span>
              <select
                value={designerId}
                onChange={(event) => {
                  const next = event.target.value;
                  setDesignerId(next);
                  const picked = activeDesigners.find((item) => item.id === next);
                  if (picked) setSalary(String(picked.salary));
                }}
                className={FIELD}
              >
                <option value="">请选择在岗设计师</option>
                {activeDesigners.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.level} · ¥{formatSalary(item.salary)}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] text-ink-soft">雇主 / 店铺</span>
              <input
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                placeholder="例如：木野家居旗舰店"
                className={FIELD}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] text-ink-soft">月薪（元）</span>
              <input
                value={salary}
                onChange={(event) => setSalary(event.target.value.replace(/[^\d]/g, ''))}
                placeholder="例如：6000"
                className={`${FIELD} font-num`}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] text-ink-soft">服务费率（%）</span>
              <input
                value={commission}
                onChange={(event) => setCommission(event.target.value.replace(/[^\d]/g, ''))}
                className={`${FIELD} font-num`}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-[12px] text-ink-soft">备注</span>
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="交付范围、排期约定等"
                className={FIELD}
              />
            </label>
          </div>
          <div className="flex items-center gap-2 border-t border-line px-5 py-3">
            <button
              type="button"
              disabled={createMutation.isPending || !designerId || company.trim().length === 0}
              onClick={() => createMutation.mutate()}
              className="h-9 rounded-md bg-brand px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {createMutation.isPending ? '提交中…' : '确认开通'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="h-9 rounded-md border border-line px-4 text-[13px] text-ink-soft transition-colors hover:bg-surface-2"
            >
              取消
            </button>
          </div>
        </Panel>
      )}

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
        <AdminTable head={['订单号', '设计师 / 雇主', '月薪', '服务费', '状态', '起始日', '操作']}>
          {rows.map((order) => (
            <tr key={order.id} className="border-b border-line last:border-b-0">
              <td className="px-5 py-3">
                <div className="font-num text-[12px] text-ink">{order.orderNo}</div>
                <div className="text-[11px] text-muted">{order.category || '—'}</div>
              </td>
              <td className="px-5 py-3">
                <div className="text-[13px] text-ink">{order.designerName}</div>
                <div className="text-[11px] text-muted">{order.company}</div>
              </td>
              <td className="font-num px-5 py-3 text-[13px] text-ink">
                ¥{formatSalary(order.monthlySalary)}
              </td>
              <td className="font-num px-5 py-3 text-[12px] text-muted">{order.commissionRate}%</td>
              <td className="px-5 py-3">
                <StatusPill tone={TONE[order.status]}>{ORDER_STATUS_LABEL[order.status]}</StatusPill>
              </td>
              <td className="font-num px-5 py-3 text-[12px] text-muted">{order.startedOn || '—'}</td>
              <td className="px-5 py-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {order.status === 'trial' && (
                    <button
                      type="button"
                      disabled={statusMutation.isPending}
                      onClick={() => statusMutation.mutate({ id: order.id, status: 'active' })}
                      className="inline-flex h-7 items-center gap-1 rounded-sm border border-[#1F6B4A]/30 px-2 text-[11px] text-[#1F6B4A] transition-colors hover:bg-[#EAF3EE]"
                    >
                      <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                      转正
                    </button>
                  )}
                  {(order.status === 'trial' || order.status === 'active') && (
                    <>
                      <button
                        type="button"
                        disabled={settlementMutation.isPending}
                        onClick={() => settlementMutation.mutate(order)}
                        className="inline-flex h-7 items-center gap-1 rounded-sm border border-line px-2 text-[11px] text-ink-soft transition-colors hover:bg-surface-2"
                      >
                        <Receipt className="h-3 w-3" strokeWidth={2} />
                        结算
                      </button>
                      <button
                        type="button"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ id: order.id, status: 'finished' })}
                        className="inline-flex h-7 items-center rounded-sm border border-line px-2 text-[11px] text-ink-soft transition-colors hover:bg-surface-2"
                      >
                        完结
                      </button>
                      <button
                        type="button"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ id: order.id, status: 'cancelled' })}
                        className="inline-flex h-7 items-center gap-1 rounded-sm border border-[#B3352B]/30 px-2 text-[11px] text-[#B3352B] transition-colors hover:bg-[#FBEDE9]"
                      >
                        <Ban className="h-3 w-3" strokeWidth={2} />
                        终止
                      </button>
                    </>
                  )}
                  {(order.status === 'finished' || order.status === 'cancelled') && (
                    <span className="text-[11px] text-muted">{order.closedOn || '已关闭'}</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-5 py-14 text-center text-[13px] text-muted">
                {ordersQuery.isLoading ? '正在加载订单…' : '该状态下没有订单'}
              </td>
            </tr>
          )}
        </AdminTable>
      </Panel>
    </>
  );
}
