import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Designer } from '@/data/types';
import { CATEGORIES, LEVELS, YEARS } from '@/data/taxonomy';
import { DesignerCard } from '@/components/cards/DesignerCard';
import { EmptyState } from '@/components/common/EmptyState';
import { ContactDialog } from '@/components/common/ContactDialog';
import { FilterGroup } from '@/components/filters/FilterGroup';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { DESIGNER_SORTS, useDesignerFilters } from '@/lib/useDesignerFilters';
import { cn } from '@/lib/utils';

const CATE_OPTS = [{ id: 'all', label: '不限' }, ...CATEGORIES.map((c) => ({ id: c, label: c }))];
const LEVEL_OPTS = [{ id: 'all', label: '不限' }, ...LEVELS.map((l) => ({ id: l, label: l }))];
const YEARS_OPTS = [{ id: 'all', label: '不限' }, ...YEARS.map((y) => ({ id: y, label: y }))];
const GENDER_OPTS = [
  { id: 'all', label: '不限' },
  { id: '女', label: '女' },
  { id: '男', label: '男' },
];
const SALARY_OPTS = [
  { id: 'all', label: '不限' },
  { id: 'b1', label: '4000 以下' },
  { id: 'b2', label: '4000-5500' },
  { id: 'b3', label: '5500-7000' },
  { id: 'b4', label: '7000 以上' },
];

export default function Designers() {
  const { state, sort, update, reset, results, activeCount } = useDesignerFilters();
  const [contactTarget, setContactTarget] = useState<Designer | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filters = (
    <>
      <FilterGroup
        title="擅长类目"
        options={CATE_OPTS}
        value={state.cate}
        onChange={(v) => update({ cate: v })}
      />
      <FilterGroup
        title="设计能力"
        options={LEVEL_OPTS}
        value={state.level}
        onChange={(v) => update({ level: v })}
      />
      <FilterGroup
        title="从业年限"
        options={YEARS_OPTS}
        value={state.years}
        onChange={(v) => update({ years: v })}
      />
      <FilterGroup
        title="性别"
        options={GENDER_OPTS}
        value={state.gender}
        onChange={(v) => update({ gender: v })}
        columns={2}
      />
      <FilterGroup
        title="月薪区间"
        options={SALARY_OPTS}
        value={state.salary}
        onChange={(v) => update({ salary: v })}
        columns={2}
      />
    </>
  );

  return (
    <>
      <div className="border-b border-line bg-surface-2">
        <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
          <div className="label-xs">Designers</div>
          <h1 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-ink md:text-[38px]">
            招聘美工
          </h1>
          <p className="mt-2.5 max-w-[560px] text-[13px] leading-relaxed text-muted md:text-[14px]">
            按类目与职级筛选可接单的远程设计师，查看作品与真实合作记录后直接发起雇佣。
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-10 md:py-10">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          {/* 桌面筛选栏 */}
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
            {/* 结果栏 */}
            <div className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
              <p className="text-[13px] text-muted">
                为您匹配到 <span className="font-num text-[17px] font-medium text-ink">{results.length}</span>{' '}
                位设计师
                {state.q && (
                  <span className="ml-1">
                    · 关键词「<span className="text-ink">{state.q}</span>」
                  </span>
                )}
              </p>

              <div className="ml-auto flex items-center gap-2">
                <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                  <SheetTrigger asChild>
                    <button
                      type="button"
                      className="flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-[13px] text-ink lg:hidden"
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
                        查看 {results.length} 位
                      </button>
                    </div>
                  </SheetContent>
                </Sheet>

                <label htmlFor="sort" className="sr-only">
                  排序方式
                </label>
                <select
                  id="sort"
                  value={sort}
                  onChange={(e) => update({ sort: e.target.value as typeof sort })}
                  className="h-9 rounded-md border border-line bg-surface px-2 pr-7 text-[13px] text-ink focus:border-brand focus:outline-none"
                >
                  {DESIGNER_SORTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 已选条件 */}
            {activeCount > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {state.q && (
                  <Chip label={`关键词：${state.q}`} onClear={() => update({ q: '' })} />
                )}
                {state.cate !== 'all' && (
                  <Chip label={state.cate} onClear={() => update({ cate: 'all' })} />
                )}
                {state.level !== 'all' && (
                  <Chip label={state.level} onClear={() => update({ level: 'all' })} />
                )}
                {state.years !== 'all' && (
                  <Chip label={state.years} onClear={() => update({ years: 'all' })} />
                )}
                {state.gender !== 'all' && (
                  <Chip label={state.gender} onClear={() => update({ gender: 'all' })} />
                )}
                {state.salary !== 'all' && (
                  <Chip
                    label={SALARY_OPTS.find((s) => s.id === state.salary)?.label ?? ''}
                    onClear={() => update({ salary: 'all' })}
                  />
                )}
              </div>
            )}

            {results.length > 0 ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {results.map((d) => (
                  <DesignerCard key={d.id} designer={d} onContact={setContactTarget} />
                ))}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState
                  title="没有符合条件的设计师"
                  description="试着放宽月薪区间或取消类目限制，也可以直接发布需求由平台推荐。"
                  onReset={reset}
                  actionLabel="发布需求"
                  actionTo="/publish"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <ContactDialog designer={contactTarget} onOpenChange={(o) => !o && setContactTarget(null)} />
    </>
  );
}

function Chip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className={cn(
        'inline-flex h-7 items-center gap-1 rounded-sm border border-brand/30 bg-brand-soft px-2 text-[12px] text-brand',
      )}
    >
      {label}
      <X className="h-3 w-3" strokeWidth={2} />
    </button>
  );
}
