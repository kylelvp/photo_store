import { Link } from 'react-router-dom';
import { Briefcase, Check, LogOut, PenTool } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

export default function Login() {
  const { user, loading, login, logout } = useAuth();

  const handleLogin = async () => {
    try {
      await login();
    } catch {
      toast.error('登录跳转失败，请稍后重试');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-5 py-24 text-center md:px-10">
        <p className="text-[13px] text-muted">正在校验登录状态…</p>
      </div>
    );
  }

  if (user) {
    return (
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-2 lg:gap-20">
        <div className="hidden lg:block">
          <div className="label-xs">Account</div>
          <h1 className="mt-3 font-serif text-[38px] font-bold leading-[1.2] text-ink">已登录</h1>
          <p className="mt-4 max-w-[380px] text-[14px] leading-[1.9] text-ink-soft">
            账号由平台统一认证，登录状态在服务器校验，换设备登录也能看到自己的需求与记录。
          </p>
        </div>

        <div className="rounded-[10px] border border-line bg-surface p-6 md:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft">
            <Check className="h-6 w-6 text-brand" strokeWidth={2.2} />
          </div>
          <h2 className="mt-4 font-serif text-[22px] font-bold text-ink">
            欢迎回来，{user.name || user.email}
          </h2>
          <p className="mt-1.5 text-[12px] text-muted">{user.email}</p>

          <div className="mt-6 space-y-2">
            <Link
              to="/publish"
              className="flex h-11 w-full items-center justify-center rounded-md bg-ink text-[14px] font-medium text-paper transition-colors hover:bg-ink-soft"
            >
              发布需求
            </Link>
            <Link
              to="/works"
              className="flex h-11 w-full items-center justify-center rounded-md border border-line text-[14px] font-medium text-ink transition-colors hover:bg-surface-2"
            >
              浏览设计作品
            </Link>
            <button
              type="button"
              onClick={() => {
                void logout().then(() => toast.success('已退出登录'));
              }}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-md border border-line text-[14px] font-medium text-ink-soft transition-colors hover:border-[#B3352B] hover:text-[#B3352B]"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.8} />
              退出登录
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-2 lg:gap-20">
      <div className="hidden lg:block">
        <div className="label-xs">Qiaojiang</div>
        <h1 className="mt-3 font-serif text-[38px] font-bold leading-[1.2] text-ink">
          两种身份，
          <br />
          一套流程
        </h1>
        <p className="mt-4 max-w-[380px] text-[14px] leading-[1.9] text-ink-soft">
          雇主在这里找到按月可用的设计产能，设计师在这里找到稳定的长期客户。需求、排期与结算都在平台内完成。
        </p>

        <div className="mt-9 space-y-4 border-t border-line pt-7">
          {[
            { icon: Briefcase, t: '雇主', d: '发布需求、比选设计与作品、托管薪资、申请更换' },
            { icon: PenTool, t: '设计师', d: '维护简历与作品集、接收需求、按月交付获薪' },
          ].map((r) => (
            <div key={r.t} className="flex gap-3">
              <r.icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand" strokeWidth={1.5} />
              <div>
                <div className="text-[14px] font-semibold text-ink">{r.t}</div>
                <div className="mt-0.5 text-[12px] leading-relaxed text-muted">{r.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[10px] border border-line bg-surface p-6 md:p-8">
        <h2 className="font-serif text-[22px] font-bold text-ink">登录 / 注册</h2>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
          使用平台统一账号登录，首次登录即自动创建账号，雇主与设计师共用同一入口。
        </p>

        <button
          type="button"
          onClick={() => {
            void handleLogin();
          }}
          className="mt-6 h-11 w-full rounded-md bg-brand text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
        >
          使用平台账号登录
        </button>

        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          登录后可发布需求、查看推荐人选并管理账号。密码由平台统一认证管理，本站不存储密码。
        </p>

        <div className="mt-6 border-t border-line pt-4 text-center text-[12px] text-muted">
          先随便逛逛？
          <Link to="/designers" className="ml-1 font-medium text-brand underline-offset-4 hover:underline">
            浏览设计师
          </Link>
        </div>
      </div>
    </div>
  );
}
