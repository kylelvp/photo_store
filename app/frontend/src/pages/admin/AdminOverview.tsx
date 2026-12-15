import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CircleDot } from 'lucide-react';
import { useAdmin } from '@/admin/AdminStore';
import { opsApi } from '@/admin/opsApi';
import { AdminPageHeader, Panel, StatCard, StatusPill } from '@/components/admin/AdminUI';
import { formatSalary } from '@/lib/format';

const OPS_LINKS = [
  { to: '/admin/orders', label: '雇佣订单', key: 'activeOrders' as const, unit: '单在岗' },
  { to: '/admin/tickets', label: '服务工单', key: 'openTickets' as const, unit: '单待处理' },
  { to: '/admin/leads', label: '咨询线索', key: 'newLeads' as const, unit: '条待跟进' },
  { to: '/admin/applications', label: '入驻审核', key: 'pendingApplications' as const, unit: '份待审' },
];

export default function AdminOverview() {
  const { designers, works, demands, activities } = useAdmin();
  const opsQuery = useQuery({
    queryKey: ['ops', 'dashboard'],
    queryFn: opsApi.dashboard,
    retry: 0,
  });
  const dash = opsQuery.data;

  const activeDesigners = designers.filter((d) => d.status === 'active');
  const pendingApplicants = designers.filter((d) => d.status === 'pending');
  const pendingWorks = works.filter((w) => w.status === 'pending');
  const openDemands = demands.filter((d) => d.status === 'matching');

  const avgSalary = activeDesigners.length
    ? Math.round(activeDesigners.reduce((s, d) => s + d.salary, 0) / activeDesigners.length)
    : 0;

  const categories = Array.from(new Set(activeDesigners.flatMap((d) => d.categories)));
  const categoryStats = categories
    .map((c) => ({
      name: c,
      count: activeDesigners.filter((d) => d.categories.includes(c)).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const maxCount = Math.max(1, ...categoryStats.map((c) => c.count));

  return (
    <>
      <AdminPageHeader
        title="运营概览"
        desc="平台供需两侧的实时状况。待处理的审核与需求单在前，日常巡览在后。"
        actions={
          <Link
            to="/admin/demands"
            className="flex h-9 items-center gap-1.5 rounded-md bg-brand px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
          >
            处理需求单
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="在岗设计师"
          value={activeDesigners.length}
          unit="位"
          hint={`平均月薪 ¥${formatSalary(avgSalary)}`}
        />
        <StatCard
          label="待审核入驻"
          value={pendingApplicants.length}
          unit="份"
          hint="需人工复核简历与作品"
          accent={pendingApplicants.length > 0}
        />
        <StatCard
          label="待审核作品"
          value={pendingWorks.length}
          unit="款"
          hint="审核通过后在前台上展"
          accent={pendingWorks.length > 0}
        />
        <StatCard
          label="待匹配需求"
          value={openDemands.length}
          unit="单"
          hint="超过 24 小时未推荐将自动提醒"
          accent={openDemands.length > 0}
        />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="在岗订单"
          value={dash?.activeOrders ?? 0}
          unit="单"
          hint="试用中与在岗合计"
        />
        <StatCard
          label="累计成交额"
          value={`¥${formatSalary(dash?.paidGmv ?? 0)}`}
          hint="仅统计已发放结算"
        />
        <StatCard
          label="平台佣金"
          value={`¥${formatSalary(dash?.paidCommission ?? 0)}`}
          hint="已结算到账"
          accent
        />
        <StatCard
          label="待发放金额"
          value={`¥${formatSalary(dash?.pendingPayout ?? 0)}`}
          hint="需在结算页确认发放"
          accent={(dash?.pendingPayout ?? 0) > 0}
        />
      </div>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {OPS_LINKS.map((item) => {
          const count = dash?.[item.key] ?? 0;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center justify-between rounded-md border border-line bg-surface px-4 py-3 transition-colors hover:border-ink/25 hover:bg-surface-2"
            >
              <span className="text-[13px] text-ink">{item.label}</span>
              <span
                className={
                  count > 0
                    ? 'font-num rounded-sm bg-brand px-1.5 text-[12px] font-medium leading-[19px] text-white'
                    : 'font-num text-[12px] text-muted'
                }
              >
                {count > 0 ? count : `0 ${item.unit}`}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Panel
          title="待处理事项"
          desc="按紧急程度排序，先清理积压"
          actions={
            <Link
              to="/admin/designers"
              className="text-[12px] font-medium text-brand underline-offset-4 hover:underline"
            >
              全部待审
            </Link>
          }
        >
          <ul className="divide-y divide-line">
            {pendingApplicants.map((d) => (
              <li key={d.id} className="flex items-center gap-3 px-5 py-3.5">
                <StatusPill tone="warn">入驻</StatusPill>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium text-ink">
                    {d.name} · {d.level}
                  </div>
                  <div className="truncate text-[11px] text-muted">
                    {d.categories.join(' / ')} · 期望 ¥{formatSalary(d.salary)}/月
                  </div>
                </div>
                <Link
                  to="/admin/designers"
                  className="shrink-0 text-[12px] font-medium text-brand hover:underline"
                >
                  去审核
                </Link>
              </li>
            ))}
            {pendingWorks.map((w) => (
              <li key={w.id} className="flex items-center gap-3 px-5 py-3.5">
                <StatusPill tone="warn">作品</StatusPill>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium text-ink">{w.title}</div>
                  <div className="truncate text-[11px] text-muted">
                    {w.type} · {w.categories.join(' / ')} · {w.submittedAt} 提交
                  </div>
                </div>
                <Link
                  to="/admin/works"
                  className="shrink-0 text-[12px] font-medium text-brand hover:underline"
                >
                  去审核
                </Link>
              </li>
            ))}
            {openDemands.map((d) => (
              <li key={d.id} className="flex items-center gap-3 px-5 py-3.5">
                <StatusPill tone="err">需求</StatusPill>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium text-ink">{d.shop}</div>
                  <div className="truncate text-[11px] text-muted">
                    {d.category} · {d.level} · ¥{d.budget}/月
                  </div>
                </div>
                <Link
                  to="/admin/demands"
                  className="shrink-0 text-[12px] font-medium text-brand hover:underline"
                >
                  去匹配
                </Link>
              </li>
            ))}
            {pendingApplicants.length + pendingWorks.length + openDemands.length === 0 && (
              <li className="px-5 py-10 text-center text-[13px] text-muted">
                暂无待处理事项，做得好。
              </li>
            )}
          </ul>
        </Panel>

        <div className="space-y-4">
          <Panel title="类目供给" desc="在岗设计师覆盖的类目分布">
            <div className="space-y-3 px-5 py-4">
              {categoryStats.map((c) => (
                <div key={c.name}>
                  <div className="flex items-baseline justify-between text-[12px]">
                    <span className="text-ink-soft">{c.name}</span>
                    <span className="font-num text-muted">{c.count} 位</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full rounded-full bg-brand/70"
                      style={{ width: `${(c.count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="最近操作" desc="运营动作留痕">
            <ul className="divide-y divide-line">
              {activities.slice(0, 5).map((a) => (
                <li key={a.id} className="flex gap-2.5 px-5 py-3">
                  <CircleDot className="mt-1 h-3 w-3 shrink-0 text-brand/60" strokeWidth={2} />
                  <div className="min-w-0">
                    <p className="text-[12px] leading-snug text-ink-soft">{a.text}</p>
                    <p className="mt-0.5 font-num text-[11px] text-muted">
                      {a.at} · {a.actor}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
