import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Search, ShieldCheck } from 'lucide-react';
import type { Designer, Work } from '@/data/types';
import { useSiteData } from '@/lib/useSiteData';
import { useFaqPages, parseFaq } from '@/lib/useCmsPage';
import { usePageMeta } from '@/lib/usePageMeta';
import { CATEGORIES, LEVELS, POPULAR_KEYWORDS, WORK_TYPES } from '@/data/taxonomy';
import { DesignerCard } from '@/components/cards/DesignerCard';
import { WorkCard } from '@/components/cards/WorkCard';
import { ContactDialog } from '@/components/common/ContactDialog';
import { SmartImage } from '@/components/common/SmartImage';
import { JsonLd, ORGANIZATION_LD, breadcrumbLd, faqLd } from '@/components/seo/JsonLd';

const PROMISES = [
  { title: '作品集复核', desc: '每个入驻设计师都过作品集与类目实测，不靠简历撮合' },
  { title: '三天试用', desc: '上岗三天内不合适，平台免费更换，托管薪资原路退回' },
  { title: '薪资托管', desc: '按月托管至平台，每月 10 日统一发放，杜绝拖欠' },
  { title: '争议介入', desc: '交付延期与质量问题可在订单内提工单，平台核实扣减' },
];

const BANDS = [
  { price: '3,000 – 4,500', desc: '日常上新、套版改图' },
  { price: '4,500 – 5,500', desc: '独立完成详情页与主图' },
  { price: '5,500 – 7,000', desc: '活动页与整店视觉' },
  { price: '7,000 – 9,000', desc: '品牌调性把控、组件库沉淀' },
  { price: '9,000 起', desc: '视觉方案制定、带小组出图' },
];

const STEPS = [
  { n: '01', t: '提交需求', d: '说明类目、预算与出图节奏，平台按排期匹配候选人。' },
  { n: '02', t: '比选沟通', d: '看作品集与历史评价，确认交付范围与报价。' },
  { n: '03', t: '在线雇佣', d: '按月签约，薪资托管，需求交付全程留痕。' },
  { n: '04', t: '试用转正', d: '三天试用期，满意后转为长期合作。' },
];

export default function Index() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'work' | 'talent'>('work');
  const [keyword, setKeyword] = useState('');
  const [contactTarget, setContactTarget] = useState<Designer | null>(null);
  const { designers, works, isLoading, error } = useSiteData();
  const { data: faqGroups } = useFaqPages();

  usePageMeta({
    title: '巧匠｜电商视觉设计人才按月雇佣平台',
    description:
      '巧匠按类目、职级与预算匹配电商美工，先看真实作品再按月雇佣，提供作品集复核、三天试用、薪资托管与争议处理。',
    path: '/',
  });

  const featuredDesigners = useMemo(
    () => [...designers].sort((a, b) => b.rating - a.rating).slice(0, 3),
    [designers],
  );
  const featuredWorks = useMemo(() => works.slice(0, 6), [works]);
  const availableCount = designers.filter((item) => item.available).length;

  const faqItems = useMemo(
    () =>
      (faqGroups ?? [])
        .flatMap((group) => parseFaq(group.body))
        .slice(0, 5),
    [faqGroups],
  );

  const submitSearch = () => {
    const q = keyword.trim();
    const base = mode === 'work' ? '/cases' : '/designers';
    navigate(q ? `${base}?q=${encodeURIComponent(q)}` : base);
  };

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-5 pb-16 pt-14 md:px-10 lg:grid-cols-[7fr_5fr] lg:gap-6 lg:pb-24 lg:pt-20">
          <div className="flex flex-col justify-center">
            <div className="inline-flex w-fit items-center gap-2 rounded-sm border border-paper/20 px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-paper/60">
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
              平台担保 · 三天试用 · 薪资托管
            </div>

            <h1 className="mt-6 font-serif text-[32px] font-bold leading-[1.18] tracking-tight sm:text-[42px] lg:text-[52px]">
              找到懂电商的
              <br />
              那双手
            </h1>

            <p className="mt-5 max-w-[460px] text-[14px] leading-[1.85] text-paper/65 sm:text-[15px]">
              按类目、职级与预算筛选远程美工，先看真实在售店铺的交付案例，
              再按月雇佣。招聘周期从三周压缩到三天。
            </p>

            <div className="mt-8 max-w-[560px]">
              <div className="mb-2 inline-flex rounded-md border border-white/15 p-0.5">
                {(
                  [
                    { id: 'work', label: '看案例' },
                    { id: 'talent', label: '找设计师' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={mode === item.id}
                    onClick={() => setMode(item.id)}
                    className={
                      mode === item.id
                        ? 'rounded-sm bg-paper px-4 py-1.5 text-[13px] font-medium text-ink'
                        : 'rounded-sm px-4 py-1.5 text-[13px] text-paper/60 transition-colors hover:text-paper'
                    }
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  submitSearch();
                }}
                className="flex items-center gap-2 rounded-md bg-surface p-1.5"
              >
                <Search className="ml-2 h-[18px] w-[18px] shrink-0 text-muted" strokeWidth={1.5} />
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  aria-label="搜索关键词"
                  placeholder={
                    mode === 'work' ? '搜索案例，如「详情页」「主图」' : '搜索设计师，如「女装美工」'
                  }
                  className="h-11 flex-1 bg-transparent text-[14px] text-ink placeholder:text-muted focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-11 shrink-0 rounded-md bg-brand px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
                >
                  搜索
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12px]">
                <span className="text-paper/40">热门：</span>
                {POPULAR_KEYWORDS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => navigate(`/cases?q=${encodeURIComponent(item)}`)}
                    className="text-paper/55 underline-offset-4 transition-colors hover:text-paper hover:underline"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-[13px]">
              <div>
                <span className="font-num text-[22px] font-medium text-paper">{works.length}</span>
                <span className="ml-1.5 text-paper/45">个在展案例</span>
              </div>
              <div>
                <span className="font-num text-[22px] font-medium text-paper">{availableCount}</span>
                <span className="ml-1.5 text-paper/45">位可接单设计师</span>
              </div>
              <div>
                <span className="font-num text-[22px] font-medium text-paper">12</span>
                <span className="ml-1.5 text-paper/45">个覆盖类目</span>
              </div>
            </div>
          </div>

          <div className="relative hidden lg:block" aria-hidden>
            {[
              { cls: 'absolute right-0 top-2 w-[82%] rotate-[2.5deg]', index: 0 },
              { cls: 'absolute left-0 top-[152px] w-[62%] -rotate-[3deg]', index: 2 },
              { cls: 'absolute bottom-0 right-4 w-[54%] rotate-[1.5deg]', index: 4 },
            ].map(({ cls, index }) => {
              const work = featuredWorks[index];
              if (!work) return null;
              return (
                <div key={work.id} className={cls}>
                  <div className="overflow-hidden rounded-[10px] border border-white/10 bg-surface shadow-[0_24px_60px_-20px_rgba(0,0,0,.6)]">
                    <SmartImage
                      file={work.cover}
                      alt={`${work.title}案例封面`}
                      className="aspect-[4/3] w-full"
                      eager
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {(isLoading || error) && (
        <div className="border-b border-line bg-surface-2">
          <div className="mx-auto max-w-[1280px] px-5 py-2.5 text-[12px] md:px-10">
            {error ? (
              <span className="text-[#B3352B]">{error}</span>
            ) : (
              <span className="text-muted">正在加载最新设计师与案例…</span>
            )}
          </div>
        </div>
      )}

      {/* Trust strip */}
      <section className="border-b border-line bg-surface-2">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-6 gap-y-5 px-5 py-7 md:grid-cols-4 md:px-10">
          {PROMISES.map((item, index) => (
            <div key={item.title} className="flex gap-3">
              <span className="font-num mt-0.5 text-[12px] text-brand">0{index + 1}</span>
              <div>
                <div className="text-[14px] font-semibold text-ink">{item.title}</div>
                <div className="mt-0.5 hidden text-[12px] leading-relaxed text-muted sm:block">
                  {item.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-[1280px] px-5 pt-16 md:px-10 md:pt-20">
        <SectionHead
          eyebrow="擅长类目"
          title="按你的店铺类目找人"
          desc="类目决定审美水位。同类目的设计师，更懂你的客群与竞品版式。"
          to="/designers"
          linkLabel="浏览全部设计师"
        />
        <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const count = designers.filter((item) => item.categories.includes(category)).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => navigate(`/designers?cate=${encodeURIComponent(category)}`)}
                className="group flex items-center justify-between rounded-md border border-line bg-surface px-4 py-3.5 text-left transition-colors hover:border-ink/30 hover:bg-surface-2"
              >
                <span className="text-[14px] font-medium text-ink">{category}</span>
                <span className="font-num text-[12px] text-muted">{count || '—'}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cases */}
      <section className="mx-auto max-w-[1280px] px-5 pt-16 md:px-10 md:pt-20">
        <SectionHead
          eyebrow="精选案例"
          title="最近上展的交付"
          desc="详情页、主图、活动页与整店装修，都来自真实在售店铺。"
          to="/cases"
          linkLabel="进入案例中心"
        />
        {featuredWorks.length > 0 ? (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredWorks.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        ) : (
          <EmptyNote />
        )}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-muted">按类型看</span>
          {WORK_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => navigate(`/works?type=${encodeURIComponent(type)}`)}
              className="rounded-md border border-line px-2.5 py-1 text-[12px] text-ink-soft transition-colors hover:border-ink/30 hover:bg-surface-2"
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      {/* Designers */}
      <section className="mx-auto max-w-[1280px] px-5 pt-16 md:px-10 md:pt-20">
        <SectionHead
          eyebrow="本周可接单"
          title="评分最高的几位"
          desc="评分与完成单量来自历史合作记录，可接单状态每日更新。"
          to="/designers"
          linkLabel="查看全部"
        />
        {featuredDesigners.length > 0 ? (
          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredDesigners.map((designer) => (
              <DesignerCard
                key={designer.id}
                designer={designer}
                onContact={setContactTarget}
              />
            ))}
          </div>
        ) : (
          <EmptyNote />
        )}
      </section>

      {/* Process */}
      <section className="mx-auto max-w-[1280px] px-5 pt-16 md:px-10 md:pt-24">
        <div className="rounded-[10px] border border-line bg-surface p-7 md:p-10">
          <div className="grid gap-8 lg:grid-cols-[4fr_8fr]">
            <div>
              <div className="label-xs">How it works</div>
              <h2 className="mt-3 font-serif text-[26px] font-bold leading-tight text-ink md:text-[32px]">
                三天试用，
                <br />
                不合适就换
              </h2>
              <p className="mt-4 max-w-[320px] text-[13px] leading-relaxed text-muted">
                雇佣关系按月建立，薪资由平台托管。试用期内任何一方都可以无成本终止，
                已托管薪资原路退回。
              </p>
              <Link
                to="/process"
                className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand"
              >
                查看流程与保障
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>

            <ol className="grid gap-5 sm:grid-cols-2">
              {STEPS.map((step) => (
                <li key={step.n} className="border-t-2 border-ink pt-4">
                  <span className="font-num text-[12px] text-brand">{step.n}</span>
                  <h3 className="mt-1.5 text-[15px] font-semibold text-ink">{step.t}</h3>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{step.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Pricing levels */}
      <section className="mx-auto max-w-[1280px] px-5 pt-16 md:px-10 md:pt-24">
        <SectionHead
          eyebrow="职级与定价"
          title="同样的预算，能买到什么水平"
          desc="平台按作品质量与从业年限划分五档，月薪区间为市场参考价，服务费下单时列明。"
          to="/pricing"
          linkLabel="查看完整定价"
        />
        <div className="mt-7 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {LEVELS.map((level, index) => (
            <Link
              key={level}
              to={`/designers?level=${encodeURIComponent(level)}`}
              className="group rounded-[10px] border border-line bg-surface p-5 transition-colors hover:border-ink/30"
            >
              <div className="text-[11px] uppercase tracking-[0.14em] text-muted">L{index + 1}</div>
              <div className="mt-2 text-[15px] font-semibold text-ink">{level}</div>
              <div className="font-num mt-3 text-[18px] font-medium text-brand">
                {BANDS[index].price}
              </div>
              <div className="mt-1 text-[11px] text-muted">元 / 月</div>
              <p className="mt-3 border-t border-line pt-3 text-[12px] leading-relaxed text-muted">
                {BANDS[index].desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ preview */}
      {faqItems.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-5 pt-16 md:px-10 md:pt-24">
          <SectionHead
            eyebrow="常见问题"
            title="雇佣前你最想确认的事"
            desc="试用期怎么算、费用怎么收、交付延期怎么处理，规则都写清楚。"
            to="/faq"
            linkLabel="查看全部问题"
          />
          <div className="mt-7 grid gap-3 md:grid-cols-2">
            {faqItems.map((item) => (
              <div key={item.question} className="rounded-[10px] border border-line bg-surface p-5">
                <h3 className="flex gap-2 text-[14px] font-semibold text-ink">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" strokeWidth={2} />
                  {item.question}
                </h3>
                <p className="mt-2 pl-6 text-[13px] leading-[1.9] text-ink-soft">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-[1280px] px-5 pt-16 md:px-10 md:pt-24">
        <div className="relative overflow-hidden rounded-[10px] bg-ink px-7 py-12 text-paper md:px-12 md:py-16">
          <div className="grid-paper absolute inset-0 opacity-[0.06]" aria-hidden />
          <div className="relative grid gap-8 lg:grid-cols-[7fr_5fr] lg:items-center">
            <div>
              <h2 className="font-serif text-[26px] font-bold leading-tight md:text-[34px]">
                说不清要什么样的设计师？
              </h2>
              <p className="mt-3 max-w-[460px] text-[14px] leading-relaxed text-paper/60">
                留一句店铺现状与预算，平台按类目与排期为你推荐三位合适人选，
                连同匹配理由与报价一并给你。
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row lg:justify-end">
              <Link
                to="/publish"
                className="flex h-11 items-center justify-center rounded-md bg-brand px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
              >
                发布需求
              </Link>
              <Link
                to="/contact"
                className="flex h-11 items-center justify-center rounded-md border border-paper/25 !bg-transparent px-6 text-[14px] font-medium text-paper transition-colors hover:!bg-paper/10"
              >
                商务咨询
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ContactDialog designer={contactTarget} onOpenChange={(open) => !open && setContactTarget(null)} />

      <JsonLd id="org" data={ORGANIZATION_LD} />
      <JsonLd id="home-breadcrumb" data={breadcrumbLd([{ name: '首页', path: '/' }])} />
      {faqItems.length > 0 && <JsonLd id="home-faq" data={faqLd(faqItems)} />}
    </>
  );
}

function EmptyNote() {
  return (
    <p className="mt-7 rounded-[10px] border border-line bg-surface p-6 text-[13px] text-muted">
      内容正在补充中，可先浏览设计师名录或直接发布需求。
    </p>
  );
}

function SectionHead({
  eyebrow,
  title,
  desc,
  to,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  desc: string;
  to: string;
  linkLabel: string;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="label-xs">{eyebrow}</div>
        <h2 className="mt-2 font-serif text-[24px] font-bold leading-tight text-ink md:text-[30px]">
          {title}
        </h2>
        <p className="mt-2 max-w-[560px] text-[13px] leading-relaxed text-muted">{desc}</p>
      </div>
      <Link
        to={to}
        className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-ink transition-colors hover:text-brand"
      >
        {linkLabel}
        <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
      </Link>
    </div>
  );
}
