import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi, adminErrorMessage } from '@/admin/adminApi';

export function AdminGate({ children }: { children: ReactNode }) {
  const { user, loading, login, refetch } = useAuth();
  const [claiming, setClaiming] = useState(false);

  const accessQuery = useQuery({
    queryKey: ['admin', 'access', user?.id ?? 'anonymous'],
    queryFn: adminApi.whoami,
    enabled: Boolean(user),
    retry: false,
    staleTime: 30_000,
  });

  const handleClaim = async () => {
    if (claiming) return;
    setClaiming(true);
    try {
      await adminApi.claim();
      toast.success('已开通管理员权限');
      await accessQuery.refetch();
      await refetch();
    } catch (error) {
      toast.error(adminErrorMessage(error, '开通失败，请稍后重试'));
    } finally {
      setClaiming(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF]">
        <p className="text-[13px] text-muted">正在校验登录状态…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] px-5">
        <div className="w-full max-w-[420px] rounded-[10px] border border-line bg-surface p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft">
            <LockKeyhole className="h-5 w-5 text-brand" strokeWidth={1.8} />
          </div>
          <h1 className="mt-5 font-serif text-[22px] font-bold text-ink">运营后台需要登录</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            后台数据与操作权限由服务器校验，未登录的访客无法查看或修改。
          </p>
          <button
            type="button"
            onClick={() => {
              void login();
            }}
            className="mt-6 h-11 w-full rounded-md bg-brand text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
          >
            登录运营账号
          </button>
          <Link
            to="/"
            className="mt-3 inline-block text-[12px] text-ink-soft underline-offset-4 hover:text-brand hover:underline"
          >
            返回前台站点
          </Link>
        </div>
      </div>
    );
  }

  if (accessQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF]">
        <p className="text-[13px] text-muted">正在确认管理员权限…</p>
      </div>
    );
  }

  const access = accessQuery.data;
  const accessFailed = accessQuery.isError || !access;

  if (accessFailed || (!access?.is_admin && !access?.can_claim)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] px-5">
        <div className="w-full max-w-[440px] rounded-[10px] border border-line bg-surface p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FDF0ED]">
            <LockKeyhole className="h-5 w-5 text-[#B3352B]" strokeWidth={1.8} />
          </div>
          <h1 className="mt-5 font-serif text-[22px] font-bold text-ink">当前账号没有后台权限</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            {accessFailed
              ? '权限校验请求失败，请检查网络后重试。'
              : '平台已有管理员，需要由现有管理员开通你的后台权限后才能进入。'}
          </p>
          <div className="mt-6 space-y-2">
            <button
              type="button"
              onClick={() => void accessQuery.refetch()}
              className="h-11 w-full rounded-md bg-ink text-[14px] font-medium text-paper transition-colors hover:bg-ink-soft"
            >
              重新校验权限
            </button>
            <Link
              to="/"
              className="flex h-11 w-full items-center justify-center rounded-md border border-line text-[14px] font-medium text-ink transition-colors hover:bg-surface-2"
            >
              返回前台站点
            </Link>
          </div>
          <p className="mt-4 text-[11px] text-muted">当前登录：{user.email}</p>
        </div>
      </div>
    );
  }

  if (!access.is_admin && access.can_claim) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] px-5">
        <div className="w-full max-w-[440px] rounded-[10px] border border-line bg-surface p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft">
            <ShieldCheck className="h-5 w-5 text-brand" strokeWidth={1.8} />
          </div>
          <h1 className="mt-5 font-serif text-[22px] font-bold text-ink">开通首位管理员</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            平台尚无管理员。你现在登录的账号（{user.email}）可以作为首位管理员开通后台权限，
            开通后其他账号需由你授权。
          </p>
          <button
            type="button"
            onClick={() => void handleClaim()}
            disabled={claiming}
            className="mt-6 h-11 w-full rounded-md bg-brand text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {claiming ? '开通中…' : '用当前账号开通管理员'}
          </button>
          <Link
            to="/"
            className="mt-3 inline-block text-[12px] text-ink-soft underline-offset-4 hover:text-brand hover:underline"
          >
            返回前台站点
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
