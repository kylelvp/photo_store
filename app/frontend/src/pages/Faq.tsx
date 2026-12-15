import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { useFaqPages, parseFaq } from '@/lib/useCmsPage';
import { usePageMeta } from '@/lib/usePageMeta';
import { JsonLd, breadcrumbLd, faqLd } from '@/components/seo/JsonLd';

export default function Faq() {
  const { data: groups, isLoading } = useFaqPages();
  const [openKey, setOpenKey] = useState<string>('');

  usePageMeta({
    title: '常见问题｜按月雇佣、费用与结算',
    description:
      '关于按月雇佣、试用期更换、平台服务费、发票、退款与交付延期的常见问题解答。',
    path: '/faq',
  });

  const sections = (groups ?? [])
    .map((group) => ({ title: group.title, items: parseFaq(group.body) }))
    .filter((section) => section.items.length > 0);

  const allItems = sections.flatMap((section) => section.items);

  return (
    <>
      <div className="border-b border-line bg-surface-2">
        <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
          <div className="label-xs">FAQ</div>
          <h1 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-ink md:text-[38px]">
            常见问题
          </h1>
          <p className="mt-3 max-w-[620px] text-[13px] leading-relaxed text-muted md:text-[14px]">
            雇佣方式、费用结算与交付争议的处理规则都在这里。没找到答案可以直接问我们。
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,760px)_minmax(0,300px)]">
          <div className="space-y-10">
            {isLoading && (
              <div className="space-y-3" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-12 rounded-md border border-line bg-surface" />
                ))}
              </div>
            )}

            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="font-serif text-[20px] font-bold text-ink">{section.title}</h2>
                <div className="mt-4 divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface">
                  {section.items.map((item, index) => {
                    const key = `${section.title}-${index}`;
                    const open = openKey === key;
                    return (
                      <div key={key}>
                        <button
                          type="button"
                          onClick={() => setOpenKey(open ? '' : key)}
                          aria-expanded={open}
                          className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-2"
                        >
                          <span className="text-[14px] font-medium text-ink">{item.question}</span>
                          {open ? (
                            <Minus className="mt-0.5 h-4 w-4 shrink-0 text-brand" strokeWidth={2} />
                          ) : (
                            <Plus className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={2} />
                          )}
                        </button>
                        {open && (
                          <div className="px-5 pb-5 text-[13px] leading-[1.95] text-ink-soft">
                            {item.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}

            {!isLoading && sections.length === 0 && (
              <p className="rounded-[10px] border border-line bg-surface p-6 text-[13px] text-muted">
                问题库正在整理中，可先通过联系页面提交你的疑问。
              </p>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[10px] border border-line bg-surface p-5">
              <div className="text-[13px] font-semibold text-ink">还有别的疑问？</div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                留下联系方式，商务顾问会在一个工作日内回复你的问题。
              </p>
              <Link
                to="/contact"
                className="mt-4 flex h-10 items-center justify-center rounded-md bg-brand text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
              >
                联系我们
              </Link>
            </div>
            <div className="rounded-[10px] border border-line bg-surface-2 p-5 text-[12px] leading-relaxed text-muted">
              <div className="text-[13px] font-semibold text-ink">相关页面</div>
              <ul className="mt-3 space-y-2">
                {[
                  { to: '/pricing', label: '服务与定价' },
                  { to: '/process', label: '雇佣流程与保障' },
                  { to: '/terms', label: '服务条款' },
                  { to: '/privacy', label: '隐私政策' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="transition-colors hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {allItems.length > 0 && <JsonLd id="faq" data={faqLd(allItems)} />}
      <JsonLd
        id="faq-breadcrumb"
        data={breadcrumbLd([
          { name: '首页', path: '/' },
          { name: '常见问题', path: '/faq' },
        ])}
      />
    </>
  );
}
