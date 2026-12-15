import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, ExternalLink, RefreshCw, X } from 'lucide-react';
import { opsApi } from '@/admin/opsApi';
import { APPLICATION_STATUS_LABEL, type ApplicationStatus } from '@/admin/opsTypes';
import { AdminPageHeader, Panel, StatusPill } from '@/components/admin/AdminUI';
import { formatSalary } from '@/lib/format';
import { cn } from '@/lib/utils';

const TABS: { id: 'all' | ApplicationStatus; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'pending', label: '待审核' },
  { id: 'approved', label: '已通过' },
  { id: 'rejected', label: '已驳回' },
];

const TONE: Record<ApplicationStatus, 'ok' | 'warn' | 'err' | 'muted'> = {
  pending: 'warn',
  approved: 'ok',
  rejected: 'err',
};

export default function AdminApplications() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'all' | ApplicationStatus>('all');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const query = useQuery({ queryKey: ['ops', 'applications'], queryFn: opsApi.applications });
  const applications = query.data ?? [];

  const mutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'approve' | 'reject' }) =>
      opsApi.reviewApplication(id, action),
    onSuccess: (updated) => {
      setFeedback(
        updated.status === 'approved'
          ? `已通过「${updated.name}」的入驻申请，并自动加入设计师名录。`
          : `已驳回「${updated.name}」的入驻申请。`,
      );
      setError('');
      void queryClient.invalidateQueries({ queryKey: ['ops'] });
    },
    onError: (err: Error) => setError(err.message),
  });

  const rows = useMemo(
    () => (tab === 'all' ? applications : applications.filter((item) => item.status === tab)),
    [applications, tab],
  );

  const counts = {
    all: applications.length,
    pending: applications.filter((item) => item.status === 'pending').length,
    approved: applications.filter((item) => item.status === 'approved').length,
    rejected: applications.filter((item) => item.status === 'rejected').length,
  };

  return (
    <>
      <AdminPageHeader
        title="入驻审核"
        desc="设计师提交的入驻申请。通过后自动建立设计师档案并进入名录，驳回需说明原因。"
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

      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((item) => (
          <Panel key={item.id}>
            <div className="px-5 py-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold text-ink">{item.name}</h3>
                    <StatusPill tone={TONE[item.status]}>
                      {APPLICATION_STATUS_LABEL[item.status]}
                    </StatusPill>
                  </div>
                  <div className="font-num mt-1 text-[11px] text-muted">
                    {item.applicationNo} · {item.submittedOn}
                  </div>
                </div>
                <div className="font-num shrink-0 text-[13px] text-brand">
                  ¥{formatSalary(item.expectedSalary)}
                  <span className="ml-1 text-[10px] text-muted">期望</span>
                </div>
              </div>

              <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-[12px]">
                <div className="flex gap-2">
                  <dt className="w-16 shrink-0 text-muted">联系方式</dt>
                  <dd className="font-num text-ink">{item.phone}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-16 shrink-0 text-muted">自评职级</dt>
                  <dd className="text-ink">
                    {item.level || '未填写'}
                    {item.years && <span className="ml-1 text-muted">· {item.years}</span>}
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-16 shrink-0 text-muted">城市</dt>
                  <dd className="text-ink">{item.city || '未填写'}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-16 shrink-0 text-muted">类目</dt>
                  <dd className="text-ink">{item.categories.join(' / ') || '未填写'}</dd>
                </div>
                {item.portfolioUrl && (
                  <div className="flex gap-2">
                    <dt className="w-16 shrink-0 text-muted">作品集</dt>
                    <dd>
                      <a
                        href={item.portfolioUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 break-all text-brand underline-offset-2 hover:underline"
                      >
                        查看作品
                        <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={2} />
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              {item.intro && (
                <p className="mt-2.5 rounded-sm bg-surface-2 px-2.5 py-2 text-[11px] leading-relaxed text-muted">
                  {item.intro}
                </p>
              )}

              {item.status === 'pending' ? (
                <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                  <button
                    type="button"
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate({ id: item.id, action: 'approve' })}
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-md bg-brand text-[12px] font-semibold text-white transition-colors hover:bg-[#bf3823] disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                    通过并入名录
                  </button>
                  <button
                    type="button"
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate({ id: item.id, action: 'reject' })}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-line px-3 text-[12px] text-ink-soft transition-colors hover:bg-surface-2 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                    驳回
                  </button>
                </div>
              ) : (
                <div className="mt-3 border-t border-line pt-3 text-[11px] text-muted">
                  {item.reviewer ? `审核人：${item.reviewer}` : '已处理'}
                  {item.reviewedOn && <span className="font-num ml-2">{item.reviewedOn}</span>}
                </div>
              )}
            </div>
          </Panel>
        ))}
      </div>

      {rows.length === 0 && (
        <p className="rounded-[10px] border border-line bg-surface px-5 py-14 text-center text-[13px] text-muted">
          {query.isLoading ? '正在加载入驻申请…' : '该状态下没有入驻申请'}
        </p>
      )}
    </>
  );
}
