import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, WORK_TYPES } from '@/data/taxonomy';
import { WorkCard } from '@/components/cards/WorkCard';
import { EmptyState } from '@/components/common/EmptyState';
import { FilterGroup } from '@/components/filters/FilterGroup';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useWorkFilters } from '@/lib/useWorkFilters';

const CATE_OPTS = [{ id: 'all', label: '不限' }, ...CATEGORIES.map((c) => ({ id: c, label: c }))];
const TYPE_OPTS = [{ id: 'all', label: '不限' }, ...WORK_TYPES.map((t) => ({ id: t, label: t }))];

export default function Works() {
  const { state, update, reset, results, activeCount } = useWorkFilters();
  const [sheetOpen, setSheetOpen] = useState(false);

  const filters = (
    <>
      <FilterGroup
        title="作品类型"
        options={TYPE_OPTS}
        value={state.type}
        onChange={(v) => update({ type: v })}
        columns={2}
      />
      <FilterGroup
        title="擅长类目"
        options={CATE_OPTS}
        value={state.cate}
        onChange={(v) => update({ cate: v })}
      />
    </>
  );

  return (
    <>
      <div className="border-b border-line bg-surface-2">
        <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
          <div className="label-xs">Portfolio</div>
          <h1 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-ink md:text-[38px]">
            设计作品
          </h1>
          <p className="mt-2.5 max-w-[560px] text-[13px] leading-relaxed text-muted md:text-[14px]">
            真人在售店铺的视觉交付。点开任意作品可看完整版式与作者，直接对接沟通。
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-10 md:py-10">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-5">
              <div className="flex items-center justify-between">
                <div className="text-[13px] font-semibold text-ink">筛选条件</div>
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={reset}
                    className="text-[12px] text-muted underline-offset-2 hover:text-brand hover:underline"
                  >
                    清空 {activeCount}
                  </button>
                )}
              </div>
              {filters}
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
              <p className="text-[13px] text-muted">
                为您匹配到 <span className="font-num text-[17px] font-medium text-ink">{results.length}</span>{' '}
                款作品
                {state.q && (
                  <span className="ml-1">
                    · 关键词「<span className="text-ink">{state.q}</span>」
                  </span>
                )}
              </p>

              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    className="ml-auto flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-[13px] text-ink lg:hidden"
                  >
                    <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
                    筛选
                    {activeCount > 0 && (
                      <span className="rounded-sm bg-brand px-1 text-[11px] font-medium text-white">
                        {activeCount}
                      </span>
                    )}
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[320px] overflow-y-auto bg-paper">
                  <SheetTitle className="font-serif text-[17px] text-ink">筛选条件</SheetTitle>
                  <div className="mt-6 space-y-5">{filters}</div>
                  <div className="sticky bottom-0 mt-6 flex gap-2 bg-paper py-3">
                    <button
                      type="button"
                      onClick={() => {
                        reset();
                        setSheetOpen(false);
                      }}
                      className="h-10 flex-1 rounded-md border border-line text-[13px] font-medium text-ink"
                    >
                      清空
                    </button>
                    <button
                      type="button"
                      onClick={() => setSheetOpen(false)}
                      className="h-10 flex-1 rounded-md bg-ink text-[13px] font-medium text-paper"
                    >
                      查看 {results.length} 款
                    </button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {activeCount > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {state.q && <Chip label={`关键词：${state.q}`} onClear={() => update({ q: '' })} />}
                {state.type !== 'all' && (
                  <Chip label={state.type} onClear={() => update({ type: 'all' })} />
                )}
                {state.cate !== 'all' && (
                  <Chip label={state.cate} onClear={() => update({ cate: 'all' })} />
                )}
              </div>
            )}

            {results.length > 0 ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((w) => (
                  <WorkCard key={w.id} work={w} />
                ))}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState
                  title="没有找到相关作品"
                  description="换个关键词，或取消类目与类型限制再试一次。"
                  onReset={reset}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Chip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className="inline-flex h-7 items-center gap-1 rounded-sm border border-brand/30 bg-brand-soft px-2 text-[12px] text-brand"
    >
      {label}
      <X className="h-3 w-3" strokeWidth={2} />
    </button>
  );
}
