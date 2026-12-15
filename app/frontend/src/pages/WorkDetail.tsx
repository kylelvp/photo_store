import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Eye, Heart } from 'lucide-react';
import { useState } from 'react';
import { useSiteData } from '@/lib/useSiteData';
import { formatCount, relativeDate } from '@/lib/format';
import { SmartImage } from '@/components/common/SmartImage';
import { WorkCard } from '@/components/cards/WorkCard';
import { ContactDialog } from '@/components/common/ContactDialog';
import { relatedWorks } from '@/lib/useWorkFilters';
import type { Designer } from '@/data/types';

export default function WorkDetail() {
  const { id } = useParams();
  const { workMap, designerMap, works: allWorks, isLoading } = useSiteData();
  const work = id ? workMap.get(id) : undefined;
  const author = work ? designerMap.get(work.authorId) : undefined;
  const [contactTarget, setContactTarget] = useState<Designer | null>(null);
  const [liked, setLiked] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] px-5 py-24 text-center md:px-10">
        <p className="text-[13px] text-muted">正在加载作品…</p>
      </div>
    );
  }

  if (!work) {
    return (
      <div className="mx-auto max-w-[1280px] px-5 py-24 text-center md:px-10">
        <h1 className="font-serif text-[24px] font-bold text-ink">作品不存在</h1>
        <p className="mt-2 text-[13px] text-muted">该作品可能已被作者撤下。</p>
        <Link
          to="/works"
          className="mt-6 inline-flex h-10 items-center rounded-md bg-ink px-5 text-[13px] font-medium text-paper"
        >
          返回作品列表
        </Link>
      </div>
    );
  }

  const related = relatedWorks(work, allWorks);

  return (
    <>
      <div className="border-b border-line bg-ink text-paper">
        <div className="mx-auto max-w-[1280px] px-5 py-4 md:px-10">
          <nav aria-label="面包屑" className="flex items-center gap-1.5 text-[12px] text-paper/45">
            <Link to="/" className="hover:text-paper">
              首页
            </Link>
            <ChevronRight className="h-3 w-3" strokeWidth={2} />
            <Link to="/works" className="hover:text-paper">
              设计作品
            </Link>
            <ChevronRight className="h-3 w-3" strokeWidth={2} />
            <span className="truncate text-paper/80">{work.title}</span>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-10 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div>
            <h1 className="font-serif text-[24px] font-bold leading-tight text-ink md:text-[32px]">
              {work.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted">
              <span className="rounded-sm border border-line bg-surface px-2 py-0.5 text-[12px] text-ink-soft">
                {work.type}
              </span>
              <span>{work.categories.join(' · ')}</span>
              <span>{relativeDate(work.publishedAt)} 发布</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span className="font-num">{formatCount(work.views)}</span>
              </span>
              <button
                type="button"
                onClick={() => setLiked((v) => !v)}
                aria-pressed={liked}
                className="inline-flex items-center gap-1 transition-colors hover:text-brand"
              >
                <Heart
                  className={liked ? 'h-3.5 w-3.5 fill-brand text-brand' : 'h-3.5 w-3.5'}
                  strokeWidth={1.5}
                />
                <span className="font-num">{formatCount(work.likes + (liked ? 1 : 0))}</span>
              </button>
            </div>

            {/* 主图：展示 16:9 后接纵向长图 */}
            <div className="mt-6 overflow-hidden rounded-[10px] border border-line bg-surface">
              <SmartImage
                file={work.cover}
                alt={`${work.title}完整效果图`}
                className="aspect-[16/9] w-full"
                eager
              />
            </div>

            <section className="mt-8 border-t border-line pt-7">
              <h2 className="font-serif text-[19px] font-semibold text-ink">设计说明</h2>
              <p className="mt-3 text-[14px] leading-[1.9] text-ink-soft">{work.intro}</p>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {work.tags.map((t) => (
                  <Link
                    key={t}
                    to={`/works?q=${encodeURIComponent(t)}`}
                    className="rounded-sm border border-line bg-surface-2 px-2.5 py-1 text-[12px] text-ink-soft transition-colors hover:border-ink/25"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            </section>

            {related.length > 0 && (
              <section className="mt-9 border-t border-line pt-7">
                <h2 className="font-serif text-[19px] font-semibold text-ink">相关作品</h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {related.map((w) => (
                    <WorkCard key={w.id} work={w} />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside>
            <div className="sticky top-24 space-y-4">
              {author && (
                <div className="rounded-[10px] border border-line bg-surface p-5">
                  <div className="label-xs">作品作者</div>
                  <div className="mt-3 flex items-center gap-3">
                    <SmartImage
                      file={author.avatar}
                      alt={`${author.name}的头像`}
                      className="h-12 w-12 shrink-0 rounded-full"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/designers/${author.id}`}
                        className="block truncate text-[15px] font-semibold text-ink hover:text-brand"
                      >
                        {author.name}
                      </Link>
                      <div className="text-[12px] text-muted">
                        {author.level} · {author.city}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setContactTarget(author)}
                    className="mt-4 h-10 w-full rounded-md bg-brand text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
                  >
                    找 TA 做设计
                  </button>
                  <Link
                    to={`/designers/${author.id}`}
                    className="mt-2 flex h-10 w-full items-center justify-center rounded-md border border-ink text-[13px] font-medium text-ink transition-colors hover:bg-surface-2"
                  >
                    查看完整主页
                  </Link>
                </div>
              )}

              <div className="rounded-[10px] border border-line bg-surface-2 p-5">
                <div className="text-[13px] font-semibold text-ink">想要同样的效果？</div>
                <p className="mt-2 text-[12px] leading-relaxed text-muted">
                  发布需求说明类目与预算，平台按排期推荐 3 位同类目设计师。
                </p>
                <Link
                  to="/publish"
                  className="mt-3 flex h-10 w-full items-center justify-center rounded-md border border-brand bg-transparent text-[13px] font-medium text-brand transition-colors hover:bg-brand-soft"
                >
                  发布需求
                </Link>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-12">
          <Link
            to="/works"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft hover:text-brand"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            返回作品列表
          </Link>
        </div>
      </div>

      <ContactDialog designer={contactTarget} onOpenChange={(o) => !o && setContactTarget(null)} />
    </>
  );
}
