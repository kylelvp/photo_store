import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  ChevronRight,
  GraduationCap,
  MapPin,
  Star,
} from 'lucide-react';
import { useState } from 'react';
import { useSiteData } from '@/lib/useSiteData';
import { formatSalary } from '@/lib/format';
import { SmartImage } from '@/components/common/SmartImage';
import { WorkCard } from '@/components/cards/WorkCard';
import { ContactDialog } from '@/components/common/ContactDialog';
import type { Designer } from '@/data/types';

export default function DesignerDetail() {
  const { id } = useParams();
  const { designerMap, workMap, works: allWorks, isLoading } = useSiteData();
  const designer = id ? designerMap.get(id) : undefined;
  const [contactTarget, setContactTarget] = useState<Designer | null>(null);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] px-5 py-24 text-center md:px-10">
        <p className="text-[13px] text-muted">正在加载设计师资料…</p>
      </div>
    );
  }

  if (!designer) {
    return (
      <div className="mx-auto max-w-[1280px] px-5 py-24 text-center md:px-10">
        <h1 className="font-serif text-[24px] font-bold text-ink">没有找到这位设计师</h1>
        <p className="mt-2 text-[13px] text-muted">作品或简历可能已下线。</p>
        <Link
          to="/designers"
          className="mt-6 inline-flex h-10 items-center rounded-md bg-ink px-5 text-[13px] font-medium text-paper"
        >
          返回设计师列表
        </Link>
      </div>
    );
  }

  const works = designer.workIds
    .map((wid) => workMap.get(wid))
    .filter((w): w is NonNullable<typeof w> => Boolean(w));
  const more = allWorks.filter(
    (w) => !designer.workIds.includes(w.id) && w.categories.some((c) => designer.categories.includes(c)),
  ).slice(0, 3);

  return (
    <>
      <div className="border-b border-line bg-ink text-paper">
        <div className="mx-auto max-w-[1280px] px-5 py-4 md:px-10">
          <nav aria-label="面包屑" className="flex items-center gap-1.5 text-[12px] text-paper/45">
            <Link to="/" className="hover:text-paper">
              首页
            </Link>
            <ChevronRight className="h-3 w-3" strokeWidth={2} />
            <Link to="/designers" className="hover:text-paper">
              招聘美工
            </Link>
            <ChevronRight className="h-3 w-3" strokeWidth={2} />
            <span className="text-paper/80">{designer.name}</span>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-10 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          {/* 主区 */}
          <div>
            <div className="flex flex-wrap items-start gap-5">
              <SmartImage
                file={designer.avatar}
                alt={`${designer.name}的头像`}
                className="h-24 w-24 shrink-0 rounded-full"
                eager
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif text-[26px] font-bold text-ink md:text-[32px]">
                    {designer.name}
                  </h1>
                  <span className="rounded-sm border border-line bg-surface px-2 py-0.5 text-[12px] font-medium text-ink-soft">
                    {designer.level}
                  </span>
                  {designer.available ? (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-[#EAF3EE] px-2 py-0.5 text-[12px] font-medium text-[#1F6B4A]">
                      <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2} />
                      可接单
                    </span>
                  ) : (
                    <span className="rounded-sm bg-ink/5 px-2 py-0.5 text-[12px] text-muted">
                      排期已满
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {designer.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {designer.years}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {designer.education}
                  </span>
                  <span>
                    {designer.gender} / {designer.age}岁
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px]">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-4 w-4 fill-gold text-gold" strokeWidth={0} />
                    <span className="font-num text-[15px] font-medium text-ink">
                      {designer.rating.toFixed(1)}
                    </span>
                    <span className="text-muted">综合评分</span>
                  </span>
                  <span className="font-num text-[15px] font-medium text-ink">
                    {designer.orders}
                    <span className="ml-1 font-sans text-[13px] font-normal text-muted">单已服务</span>
                  </span>
                </div>
              </div>
            </div>

            {/* 个人优势 */}
            <section className="mt-9 border-t border-line pt-7">
              <h2 className="font-serif text-[19px] font-semibold text-ink">个人优势</h2>
              <p className="mt-3 whitespace-pre-line text-[14px] leading-[1.9] text-ink-soft">
                {designer.advantage}
              </p>
            </section>

            {/* 技能与类目 */}
            <section className="mt-8 grid gap-6 border-t border-line pt-7 sm:grid-cols-2">
              <div>
                <h2 className="text-[13px] font-semibold text-ink">设计能力</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {designer.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-sm border border-line bg-surface px-2.5 py-1 text-[12px] text-ink-soft"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="text-[13px] font-semibold text-ink">擅长类目</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {designer.categories.map((c) => (
                    <Link
                      key={c}
                      to={`/designers?cate=${encodeURIComponent(c)}`}
                      className="rounded-sm border border-line bg-surface-2 px-2.5 py-1 text-[12px] text-ink-soft transition-colors hover:border-ink/25"
                    >
                      {c}
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            {/* 作品 */}
            <section className="mt-9 border-t border-line pt-7">
              <div className="flex items-end justify-between">
                <h2 className="font-serif text-[19px] font-semibold text-ink">作品集</h2>
                <span className="font-num text-[12px] text-muted">{works.length} 款</span>
              </div>
              {works.length > 0 ? (
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  {works.map((w) => w && <WorkCard key={w.id} work={w} />)}
                </div>
              ) : (
                <p className="mt-4 rounded-md border border-dashed border-line bg-surface px-4 py-8 text-center text-[13px] text-muted">
                  该设计师尚未上展作品，建议先沟通索取作品集。
                </p>
              )}
            </section>

            {more.length > 0 && (
              <section className="mt-9 border-t border-line pt-7">
                <h2 className="font-serif text-[19px] font-semibold text-ink">同类目其他作品</h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {more.map((w) => (
                    <WorkCard key={w.id} work={w} />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* 侧栏雇佣卡 */}
          <aside>
            <div className="sticky top-24 rounded-[10px] border border-line bg-surface p-6">
              <div className="label-xs">按月雇佣</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-num text-[30px] font-medium leading-none text-brand">
                  ¥{formatSalary(designer.salary)}
                </span>
                <span className="text-[13px] text-muted">/ 月</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                含日常上新与详情页交付，具体范围与出图节奏可在沟通时确认。
              </p>

              <dl className="mt-5 space-y-2.5 border-t border-line pt-5 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-muted">雇佣方式</dt>
                  <dd className="text-ink">远程 · 按月</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">试用期</dt>
                  <dd className="text-ink">前 3 天可换人</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">薪资发放</dt>
                  <dd className="text-ink">平台托管</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">当前状态</dt>
                  <dd className={designer.available ? 'text-[#1F6B4A]' : 'text-muted'}>
                    {designer.available ? '可接单' : '排期已满'}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => setContactTarget(designer)}
                className="mt-5 h-11 w-full rounded-md bg-brand text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
              >
                发起沟通
              </button>
              <button
                type="button"
                onClick={() => setContactTarget(designer)}
                className="mt-2 h-11 w-full rounded-md border border-ink bg-transparent text-[14px] font-medium text-ink transition-colors hover:bg-surface-2"
              >
                立即雇佣
              </button>
              <p className="mt-3 text-center text-[11px] text-muted">
                演示站点，提交内容不会真实发送
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-12">
          <Link
            to="/designers"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft hover:text-brand"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            返回设计师列表
          </Link>
        </div>
      </div>

      <ContactDialog designer={contactTarget} onOpenChange={(o) => !o && setContactTarget(null)} />
    </>
  );
}
