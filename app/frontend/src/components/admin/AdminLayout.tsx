import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  Bell,
  Briefcase,
  ChevronLeft,
  ExternalLink,
  FileStack,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MessageSquare,
  Receipt,
  Settings,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAdmin } from '@/admin/AdminStore';
import { opsApi } from '@/admin/opsApi';
import { cn } from '@/lib/utils';

const NAV = [
  { to: '/admin', label: '概览', icon: LayoutDashboard, end: true },
  { to: '/admin/demands', label: '需求单', icon: Bell },
  { to: '/admin/designers', label: '设计师', icon: Users },
  { to: '/admin/works', label: '作品审核', icon: FileStack },
  { to: '/admin/orders', label: '雇佣订单', icon: Briefcase },
  { to: '/admin/settlements', label: '结算发放', icon: Receipt },
  { to: '/admin/tickets', label: '服务工单', icon: LifeBuoy },
  { to: '/admin/leads', label: '咨询线索', icon: MessageSquare },
  { to: '/admin/applications', label: '入驻审核', icon: UserPlus },
  { to: '/admin/notices', label: '公告', icon: FileStack },
  { to: '/admin/settings', label: '平台设置', icon: Settings },
];

export function AdminLayout() {
  const { pathname } = useLocation();
  const { designers, works, demands, viewer, loading, loadError, reload } = useAdmin();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  const opsDashboard = useQuery({
    queryKey: ['ops', 'dashboard'],
    queryFn: opsApi.dashboard,
    retry: 0,
  });

  const pendingApplicants = designers.filter((d) => d.status === 'pending').length;
  const pendingWorks = works.filter((w) => w.status === 'pending').length;
  const openDemands = demands.filter((d) => d.status === 'matching').length;
  const dash = opsDashboard.data;

  const badgeFor = (to: string) => {
    if (to === '/admin/designers') return pendingApplicants;
    if (to === '/admin/works') return pendingWorks;
    if (to === '/admin/demands') return openDemands;
    if (to === '/admin/tickets') return dash?.openTickets ?? 0;
    if (to === '/admin/leads') return dash?.newLeads ?? 0;
    if (to === '/admin/applications') return dash?.pendingApplications ?? 0;
    if (to === '/admin/settlements') return 0;
    return 0;
  };

  const nav = (
    <nav aria-label="后台导航" className="flex flex-col gap-0.5">
      {NAV.map((item) => {
        const count = badgeFor(item.to);
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-md px-3 py-2.5 text-[13px] transition-colors',
                isActive
                  ? 'bg-paper/10 font-medium text-paper'
                  : 'text-paper/55 hover:bg-paper/5 hover:text-paper',
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
            <span className="flex-1">{item.label}</span>
            {count > 0 && (
              <span className="rounded-sm bg-brand px-1.5 text-[11px] font-medium leading-[18px] text-white">
                {count}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F6F4EF]">
      {/* 桌面侧栏 */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[224px] flex-col bg-ink px-3 py-5 lg:flex">
        <Link to="/admin" className="flex items-baseline gap-2 px-2">
          <span className="font-serif text-[19px] font-bold text-paper">巧匠</span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-paper/40">Console</span>
        </Link>

        <div className="mt-7 flex-1">{nav}</div>

        <div className="mt-4 border-t border-white/10 pt-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-[12px] text-paper/50 transition-colors hover:text-paper"
          >
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
            查看前台站点
          </Link>
          <div className="mt-3 flex items-center gap-2.5 rounded-md bg-paper/5 px-3 py-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-[11px] font-semibold text-white">
              {(viewer?.name || '运').slice(0, 1)}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[12px] text-paper">{viewer?.name || '运营管理员'}</div>
              <div className="truncate text-[10px] text-paper/40">{viewer?.email || '服务端鉴权'}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* 移动抽屉 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="relative h-full w-[260px] bg-ink px-3 py-5">
            <div className="flex items-center justify-between px-2">
              <span className="font-serif text-[19px] font-bold text-paper">巧匠 Console</span>
              <button
                type="button"
                aria-label="关闭菜单"
                onClick={() => setMobileOpen(false)}
                className="text-paper/60"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            <div className="mt-6">{nav}</div>
          </div>
        </div>
      )}

      <div className="lg:pl-[224px]">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-paper/90 px-4 backdrop-blur md:px-8">
          <button
            type="button"
            aria-label="打开菜单"
            onClick={() => setMobileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-line text-ink lg:hidden"
          >
            <Menu className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>

          <span className="text-[12px] text-muted">
            {NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))?.label ??
              '后台'}
          </span>

          <div className="ml-auto flex items-center gap-2 text-[12px] text-muted">
            {loading && <span className="hidden sm:inline">正在同步后台数据…</span>}
            {!loading && loadError && (
              <button
                type="button"
                onClick={reload}
                className="hidden rounded-sm px-2 py-1 text-[12px] text-[#B3352B] hover:underline sm:inline"
              >
                加载失败，点击重试
              </button>
            )}
            {!loading && !loadError && <span className="hidden sm:inline">服务端实时数据</span>}
            <Link
              to="/"
              className="flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-[12px] text-ink transition-colors hover:bg-surface-2"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
              返回前台
            </Link>
          </div>
        </header>

        <main className="px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
