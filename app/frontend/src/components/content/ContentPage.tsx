import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCmsPage, parseBody } from '@/lib/useCmsPage';
import { usePageMeta } from '@/lib/usePageMeta';

interface ContentPageProps {
  slug: string;
  eyebrow: string;
  path: string;
  title: string;
  description: string;
}

/**
 * Shared shell for CMS-backed pages (about / pricing / process / privacy / terms).
 * Falls back to the declared title and description when the CMS row is missing.
 */
export function ContentPage({ slug, eyebrow, path, title, description }: ContentPageProps) {
  const { data: page, isLoading } = useCmsPage(slug);

  const pageTitle = page?.seoTitle || page?.title || title;
  const pageDescription = page?.seoDescription || page?.summary || description;

  usePageMeta({ title: pageTitle, description: pageDescription, path });

  const blocks = parseBody(page?.body ?? '');
  const steps = blocks.filter((block) => block.type === 'step');
  const rest = blocks.filter((block) => block.type !== 'step');

  return (
    <>
      <div className="border-b border-line bg-surface-2">
        <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[12px] text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            返回首页
          </Link>
          <div className="label-xs mt-5">{eyebrow}</div>
          <h1 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-ink md:text-[38px]">
            {page?.title || title}
          </h1>
          <p className="mt-3 max-w-[640px] text-[13px] leading-relaxed text-muted md:text-[14px]">
            {page?.summary || description}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,760px)_minmax(0,300px)]">
          <article>
            {isLoading && (
              <div className="space-y-3" aria-hidden>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-4 rounded bg-surface-2" style={{ width: `${92 - i * 8}%` }} />
                ))}
              </div>
            )}

            {!isLoading && steps.length > 0 && (
              <ol className="mb-8 grid gap-3 sm:grid-cols-2">
                {steps.map((step, i) => (
                  <li
                    key={`${step.label}-${i}`}
                    className="rounded-[10px] border border-line bg-surface p-5"
                  >
                    <span className="font-num text-[12px] text-brand">{step.label}</span>
                    <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{step.text}</p>
                  </li>
                ))}
              </ol>
            )}

            <div className="space-y-4">
              {rest.map((block, i) =>
                block.type === 'qa' ? (
                  <div key={i} className="rounded-[10px] border border-line bg-surface p-5">
                    <h2 className="text-[15px] font-semibold text-ink">{block.question}</h2>
                    <p className="mt-2 text-[13px] leading-[1.9] text-ink-soft">{block.answer}</p>
                  </div>
                ) : (
                  <p key={i} className="text-[14px] leading-[1.95] text-ink-soft">
                    {block.text}
                  </p>
                ),
              )}
            </div>

            {!isLoading && blocks.length === 0 && (
              <p className="rounded-[10px] border border-line bg-surface p-6 text-[13px] text-muted">
                该页面内容正在更新，商务咨询可直接通过联系页面提交，我们会在一个工作日内回复。
              </p>
            )}

            {page?.updatedOn && (
              <p className="mt-8 border-t border-line pt-4 text-[12px] text-muted">
                最近更新：<span className="font-num">{page.updatedOn}</span>
              </p>
            )}
          </article>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[10px] border border-line bg-surface p-5">
              <div className="text-[13px] font-semibold text-ink">需要更具体的方案？</div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                留下店铺类目与预算，平台按排期推荐可接单的设计师。
              </p>
              <Link
                to="/publish"
                className="mt-4 flex h-10 items-center justify-center rounded-md bg-brand text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
              >
                发布需求
              </Link>
              <Link
                to="/contact"
                className="mt-2 flex h-10 items-center justify-center rounded-md border border-line text-[13px] font-medium text-ink transition-colors hover:bg-surface-2"
              >
                商务咨询
              </Link>
            </div>

            <div className="rounded-[10px] border border-line bg-surface-2 p-5 text-[12px] leading-relaxed text-muted">
              <div className="text-[13px] font-semibold text-ink">快速导航</div>
              <ul className="mt-3 space-y-2">
                {[
                  { to: '/pricing', label: '服务与定价' },
                  { to: '/process', label: '雇佣流程与保障' },
                  { to: '/faq', label: '常见问题' },
                  { to: '/works', label: '案例中心' },
                  { to: '/designers', label: '设计师名录' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
