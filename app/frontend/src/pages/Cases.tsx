import { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES } from '@/data/taxonomy';
import { useSiteData } from '@/lib/useSiteData';
import { WorkCard } from '@/components/cards/WorkCard';
import { EmptyState } from '@/components/common/EmptyState';
import { usePageMeta } from '@/lib/usePageMeta';
import { JsonLd, breadcrumbLd } from '@/components/seo/JsonLd';

const HIGHLIGHTS = [
  { value: '12', label: '覆盖电商品类', note: '从服饰到 3C 的完整类目矩阵' },
  { value: '3', label: '天免费试用', note: '不合适当天即可申请更换' },
  { value: '10', label: '日统一结算', note: '薪资托管，按实际用工发放' },
];

export default function Cases() {
  const [params, setParams] = useSearchParams();
  const cate = params.get('cate') || 'all';
  const { works, designerMap, isLoading } = useSiteData();

  usePageMeta({
    title: '案例中心｜电商设计与店铺视觉交付案例',
    description:
      '按类目浏览巧匠设计师的电商视觉交付案例，包含详情页、主图、活动页与整店装修，可直接对接作者。',
    path: '/cases',
  });

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    works.forEach((work) => {
      work.categories.forEach((category) => {
        map.set(category, (map.get(category) ?? 0) + 1);
      });
    });
    return map;
  }, [works]);

  const results = useMemo(
    () => (cate === 'all' ? works : works.filter((work) => work.categories.includes(cate))),
    [works, cate],
  );

  const setCategory = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete('cate');
    else next.set('cate', value);
    setParams(next, { replace: true });
  };

  return (
    <>
      <div className="border-b border-line bg-ink text-paper">
        <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-10 md:py-16">
          <div className="text-[11px] uppercase tracking-[0.2em] text-paper/40">Case center</div>
          <h1 className="mt-3 font-serif text-[30px] font-bold leading-tight md:text-[42px]">
            案例中心
          </h1>
          <p className="mt-3 max-w-[560px] text-[14px] leading-[1.9] text-paper/60">
            真实在售店铺的视觉交付。按你的类目筛选，看同类店铺的版式与转化逻辑，
            再决定要找什么水平的设计师。
          </p>

          <div className="mt-9 grid gap-6 border-t border-white/10 pt-7 sm:grid-cols-3">
            {HIGHLIGHTS.map((item) => (
              <div key={item.label}>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-num text-[26px] font-medium text-paper">{item.value}</span>
                  <span className="text-[13px] text-paper/55">{item.label}</span>
                </div>
                <p className="mt-1.5 text-[12px] text-paper/40">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-9 md:px-10 md:py-12">
        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-6">
          <button
            type="button"
            onClick={() => setCategory('all')}
            aria-pressed={cate === 'all'}
            className={
              cate === 'all'
                ? 'rounded-md border border-ink bg-ink px-3 py-1.5 text-[13px] font-medium text-paper'
                : 'rounded-md border border-line px-3 py-1.5 text-[13px] text-ink-soft transition-colors hover:bg-surface-2'
            }
          >
            全部案例
            <span className="font-num ml-1.5 text-[11px] opacity-60">{works.length}</span>
          </button>
          {CATEGORIES.map((category) => {
            const active = cate === category;
            const count = counts.get(category) ?? 0;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setCategory(category)}
                aria-pressed={active}
                disabled={count === 0}
                className={
                  active
                    ? 'rounded-md border border-ink bg-ink px-3 py-1.5 text-[13px] font-medium text-paper'
                    : count === 0
                      ? 'cursor-not-allowed rounded-md border border-line px-3 py-1.5 text-[13px] text-muted/60'
                      : 'rounded-md border border-line px-3 py-1.5 text-[13px] text-ink-soft transition-colors hover:bg-surface-2'
                }
              >
                {category}
                <span className="font-num ml-1.5 text-[11px] opacity-60">{count || '—'}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-muted">
            共 <span className="font-num text-[16px] font-medium text-ink">{results.length}</span> 个案例
            {cate !== 'all' && <span className="ml-1">· 类目「{cate}」</span>}
          </p>
          <Link
            to="/works"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-ink transition-colors hover:text-brand"
          >
            按作品类型浏览
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>

        {isLoading && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-[300px] rounded-[10px] border border-line bg-surface" />
            ))}
          </div>
        )}

        {!isLoading && results.length > 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        )}

        {!isLoading && results.length === 0 && (
          <div className="mt-6">
            <EmptyState
              title="该分类暂无公开案例"
              description="换个类目看看，或直接发布需求让平台按类目推荐设计师。"
              onReset={() => setCategory('all')}
            />
          </div>
        )}
      </div>

      <JsonLd
        id="cases-breadcrumb"
        data={breadcrumbLd([
          { name: '首页', path: '/' },
          { name: '案例中心', path: '/cases' },
        ])}
      />
    </>
  );
}
