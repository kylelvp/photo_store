import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Plus, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

/** Primary navigation — hiring-side entry points plus trust content. */
const PRIMARY = [
  { to: '/designers', label: '设计师名录' },
  { to: '/cases', label: '案例中心' },
  { to: '/pricing', label: '服务与定价' },
  { to: '/process', label: '流程与保障' },
];

/** Secondary group, surfaced in the desktop dropdown and the mobile sheet. */
const SECONDARY = [
  { to: '/about', label: '关于巧匠' },
  { to: '/faq', label: '常见问题' },
  { to: '/notices', label: '网站公告' },
  { to: '/contact', label: '联系我们' },
];

const MOBILE_ALL = [...PRIMARY, ...SECONDARY, { to: '/designer-apply', label: '设计师入驻' }];

export function SiteHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const displayName = user?.name || user?.email || '';
  const initial = displayName.slice(0, 1) || '我';

  useEffect(() => {
    setMoreOpen(false);
    setMenuOpen(false);
    setOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    setMenuOpen(false);
    setOpen(false);
    void logout().then(() => navigate('/'));
  };

  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-paper backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-5 md:px-10">
        <Link to="/" className="flex shrink-0 items-baseline gap-2" aria-label="巧匠首页">
          <span className="font-serif text-[22px] font-bold tracking-tight text-paper">巧匠</span>
          <span className="hidden text-[10px] uppercase tracking-[0.28em] text-paper/45 sm:inline">
            Qiaojiang
          </span>
        </Link>

        <nav aria-label="主导航" className="hidden items-center gap-0.5 lg:flex">
          {PRIMARY.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative px-3 py-2 text-[14px] transition-colors',
                  active ? 'text-paper' : 'text-paper/60 hover:text-paper',
                )}
              >
                {item.label}
                {active && <span className="absolute inset-x-3 -bottom-0.5 h-px bg-brand" aria-hidden />}
              </Link>
            );
          })}

          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((value) => !value)}
              aria-expanded={moreOpen}
              aria-haspopup="true"
              className={cn(
                'px-3 py-2 text-[14px] transition-colors',
                SECONDARY.some((item) => isActive(item.to))
                  ? 'text-paper'
                  : 'text-paper/60 hover:text-paper',
              )}
            >
              更多
            </button>
            {moreOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMoreOpen(false)}
                  aria-hidden
                />
                <div className="absolute left-0 z-20 mt-1 w-[176px] rounded-md border border-line bg-surface p-1 shadow-[0_18px_48px_-12px_rgba(20,19,15,.28)]">
                  {SECONDARY.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMoreOpen(false)}
                      className="block rounded-sm px-2.5 py-2 text-[13px] text-ink-soft hover:bg-surface-2"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    to="/designer-apply"
                    onClick={() => setMoreOpen(false)}
                    className="mt-1 block rounded-sm border-t border-line px-2.5 pb-1 pt-2.5 text-[13px] text-brand hover:bg-surface-2"
                  >
                    设计师入驻
                  </Link>
                </div>
              </>
            )}
          </div>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link
            to="/admin"
            className="hidden h-9 items-center rounded-md border border-white/20 px-3 text-[13px] text-paper/80 transition-colors hover:border-paper/40 hover:text-paper xl:flex"
          >
            后台
          </Link>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                aria-expanded={menuOpen}
                className="flex h-9 items-center gap-2 rounded-md border border-white/20 px-2.5 text-[13px] text-paper transition-colors hover:border-paper/40"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[10px] font-semibold text-white">
                  {initial}
                </span>
                <span className="hidden max-w-[86px] truncate sm:inline">{displayName}</span>
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden
                  />
                  <div className="absolute right-0 z-20 mt-2 w-[190px] rounded-md border border-line bg-surface p-1 shadow-[0_18px_48px_-12px_rgba(20,19,15,.28)]">
                    <div className="px-2.5 py-2">
                      <div className="truncate text-[12px] font-medium text-ink">{displayName}</div>
                      <div className="truncate text-[11px] text-muted">{user.email}</div>
                    </div>
                    <Link
                      to="/login"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-sm px-2.5 py-2 text-[12px] text-ink-soft hover:bg-surface-2"
                    >
                      <UserRound className="h-3.5 w-3.5" strokeWidth={1.8} />
                      我的账号
                    </Link>
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-sm px-2.5 py-2 text-[12px] text-ink-soft hover:bg-surface-2 xl:hidden"
                    >
                      <UserRound className="h-3.5 w-3.5" strokeWidth={1.8} />
                      运营后台
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-[12px] text-ink-soft hover:bg-surface-2"
                    >
                      <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
                      退出登录
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="px-2 py-2 text-[14px] text-paper/70 transition-colors hover:text-paper"
            >
              登录
            </Link>
          )}

          <Link
            to="/publish"
            className="hidden items-center gap-1.5 rounded-md bg-brand px-4 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823] sm:flex"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            发布需求
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="打开菜单"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-paper lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] overflow-y-auto bg-ink text-paper">
              <SheetTitle className="sr-only">站点导航</SheetTitle>
              <nav aria-label="移动导航" className="mt-8 flex flex-col">
                {MOBILE_ALL.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="border-b border-white/10 py-3.5 text-[15px] text-paper/85"
                  >
                    {item.label}
                  </Link>
                ))}

                {user ? (
                  <>
                    <Link
                      to="/admin"
                      onClick={() => setOpen(false)}
                      className="border-b border-white/10 py-3.5 text-[15px] text-paper/85"
                    >
                      运营后台
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="border-b border-white/10 py-3.5 text-left text-[15px] text-paper/85"
                    >
                      退出登录（{displayName}）
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="border-b border-white/10 py-3.5 text-[15px] text-paper/85"
                  >
                    登录
                  </Link>
                )}

                <Link
                  to="/publish"
                  onClick={() => setOpen(false)}
                  className="mt-5 flex items-center justify-center gap-1.5 rounded-md bg-brand px-4 py-3 text-[14px] font-semibold text-white"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  发布需求
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
