import { Link } from 'react-router-dom';

const COLUMNS = [
  {
    title: '雇佣服务',
    links: [
      { label: '设计师名录', to: '/designers' },
      { label: '案例中心', to: '/cases' },
      { label: '发布需求', to: '/publish' },
      { label: '服务与定价', to: '/pricing' },
    ],
  },
  {
    title: '保障与规则',
    links: [
      { label: '雇佣流程与保障', to: '/process' },
      { label: '常见问题', to: '/faq' },
      { label: '服务条款', to: '/terms' },
      { label: '隐私政策', to: '/privacy' },
    ],
  },
  {
    title: '关于我们',
    links: [
      { label: '关于巧匠', to: '/about' },
      { label: '网站公告', to: '/notices' },
      { label: '联系我们', to: '/contact' },
      { label: '设计师入驻', to: '/designer-apply' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-ink text-paper">
      <div className="mx-auto max-w-[1280px] px-5 py-14 md:px-10">
        <div className="grid gap-10 md:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div>
            <div className="font-serif text-[22px] font-bold">巧匠</div>
            <p className="mt-3 max-w-[300px] text-[13px] leading-relaxed text-paper/55">
              电商视觉设计人才按月雇佣平台。按类目、职级与预算筛人，先看作品再谈合作，
              薪资托管、三天试用、争议有平台介入。
            </p>
            <dl className="mt-6 space-y-2 text-[12px] text-paper/50">
              <div className="flex gap-2">
                <dt className="shrink-0 text-paper/35">商务</dt>
                <dd className="font-num">0571-8888 0000</dd>
              </div>
              <div className="flex gap-2">
                <dt className="shrink-0 text-paper/35">邮箱</dt>
                <dd>hello@qiaojiang.design</dd>
              </div>
              <div className="flex gap-2">
                <dt className="shrink-0 text-paper/35">时间</dt>
                <dd className="font-num">工作日 9:00 - 18:00</dd>
              </div>
            </dl>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <div className="text-[11px] uppercase tracking-[0.16em] text-paper/35">
                {column.title}
              </div>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-[13px] text-paper/65 transition-colors hover:text-paper"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12px] text-paper/35 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 巧匠 · 电商设计人才按月雇佣平台</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link to="/privacy" className="transition-colors hover:text-paper/70">
              隐私政策
            </Link>
            <Link to="/terms" className="transition-colors hover:text-paper/70">
              服务条款
            </Link>
            <span className="font-num">Design Talent Marketplace</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
