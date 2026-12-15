import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import { CATEGORIES, LEVELS, WORK_TYPES } from '@/data/taxonomy';
import { siteApi } from '@/lib/siteApi';

interface FormState {
  shop: string;
  category: string;
  level: string;
  scenes: string[];
  budget: string;
  contact: string;
  brief: string;
}

const BUDGETS = ['3000-4500', '4500-5500', '5500-7000', '7000-9000', '9000 以上'];

const INITIAL: FormState = {
  shop: '',
  category: CATEGORIES[0],
  level: '',
  scenes: [],
  budget: BUDGETS[1],
  contact: '',
  brief: '',
};

const FIELD =
  'w-full rounded-md border border-line bg-surface px-3 py-2.5 text-[14px] text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

export default function Publish() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [demandId, setDemandId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const toggleScene = (scene: string) =>
    setForm((f) => ({
      ...f,
      scenes: f.scenes.includes(scene) ? f.scenes.filter((s) => s !== scene) : [...f.scenes, scene],
    }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.shop.trim().length < 2) next.shop = '请填写店铺名称或经营业务';
    if (!form.level) next.level = '请选择期望的设计师职级';
    if (form.scenes.length === 0) next.scenes = '至少选择一项需求类型';
    if (form.contact.trim().length < 5) next.contact = '请填写可联系的手机号或微信号';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const created = await siteApi.createDemand({
        shop: form.shop.trim(),
        category: form.category,
        level: form.level,
        scenes: form.scenes,
        budget: form.budget,
        contact: form.contact.trim(),
        brief: form.brief.trim(),
      });
      setDemandId(created.id);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : '需求提交失败，请稍后重试。');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-[720px] px-5 py-20 md:px-10">
        <div className="rounded-[10px] border border-line bg-surface p-8 md:p-12">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft">
            <Check className="h-6 w-6 text-brand" strokeWidth={2} />
          </div>
          <h1 className="mt-5 font-serif text-[26px] font-bold text-ink">需求已提交</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
            我们已收到你对「{form.shop}」的需求，平台会在 1 个工作日内按类目与排期推荐 3
            位设计师，并通过你留下的联系方式跟进。
          </p>

          <dl className="mt-7 space-y-3 border-t border-line pt-6 text-[13px]">
            <Row label="需求编号" value={`#${demandId}`} />
            <Row label="擅长类目" value={form.category} />
            <Row label="期望职级" value={form.level} />
            <Row label="需求类型" value={form.scenes.join('、')} />
            <Row label="月薪预算" value={`¥${form.budget}`} />
            <Row label="联系方式" value={form.contact} />
            {form.brief && <Row label="补充说明" value={form.brief} />}
          </dl>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <Link
              to="/designers"
              className="flex h-10 items-center rounded-md bg-ink px-5 text-[13px] font-medium text-paper transition-colors hover:bg-ink-soft"
            >
              先去逛逛设计师
            </Link>
            <button
              type="button"
              onClick={() => {
                setForm(INITIAL);
                setSubmitted(false);
                setDemandId('');
              }}
              className="h-10 rounded-md border border-line px-5 text-[13px] font-medium text-ink transition-colors hover:bg-surface-2"
            >
              再发一条
            </button>
          </div>
          <p className="mt-4 text-[11px] text-muted">
            请保留需求编号，沟通时报给平台客服可快速定位这一单。
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="border-b border-line bg-surface-2">
        <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
          <div className="label-xs">Post a brief</div>
          <h1 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-ink md:text-[38px]">
            发布需求
          </h1>
          <p className="mt-2.5 max-w-[560px] text-[13px] leading-relaxed text-muted md:text-[14px]">
            说清类目、预算与出图节奏，平台按排期为你推荐合适的设计师，省去逐个比价。
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-10 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <form onSubmit={submit} noValidate className="rounded-[10px] border border-line bg-surface p-6 md:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="shop" className="mb-2 block text-[12px] font-medium text-ink-soft">
                  店铺 / 品牌名称 <span className="text-brand">*</span>
                </label>
                <input
                  id="shop"
                  value={form.shop}
                  onChange={(e) => {
                    setForm({ ...form, shop: e.target.value });
                    if (errors.shop) setErrors({ ...errors, shop: '' });
                  }}
                  placeholder="例如：木野家居旗舰店"
                  aria-invalid={!!errors.shop}
                  className={`${FIELD} ${errors.shop ? 'border-[#B3352B]' : ''}`}
                />
                {errors.shop && <p className="mt-1.5 text-[12px] text-[#B3352B]">{errors.shop}</p>}
              </div>

              <div>
                <label htmlFor="category" className="mb-2 block text-[12px] font-medium text-ink-soft">
                  主营类目
                </label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className={FIELD}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="budget" className="mb-2 block text-[12px] font-medium text-ink-soft">
                  月薪预算
                </label>
                <select
                  id="budget"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  className={FIELD}
                >
                  {BUDGETS.map((b) => (
                    <option key={b} value={b}>
                      ¥{b} / 月
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className="mb-2 text-[12px] font-medium text-ink-soft">
                期望职级 <span className="text-brand">*</span>
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {LEVELS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={form.level === l}
                    onClick={() => {
                      setForm({ ...form, level: l });
                      if (errors.level) setErrors({ ...errors, level: '' });
                    }}
                    className={
                      form.level === l
                        ? 'rounded-md border border-brand bg-brand-soft px-3 py-1.5 text-[13px] font-medium text-brand'
                        : 'rounded-md border border-line px-3 py-1.5 text-[13px] text-ink-soft transition-colors hover:bg-surface-2'
                    }
                  >
                    {l}
                  </button>
                ))}
              </div>
              {errors.level && <p className="mt-1.5 text-[12px] text-[#B3352B]">{errors.level}</p>}
            </fieldset>

            <fieldset className="mt-6">
              <legend className="mb-2 text-[12px] font-medium text-ink-soft">
                需求类型 <span className="text-brand">*</span>
                <span className="ml-1 font-normal text-muted">（可多选）</span>
              </legend>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {WORK_TYPES.map((t) => {
                  const active = form.scenes.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        toggleScene(t);
                        if (errors.scenes) setErrors({ ...errors, scenes: '' });
                      }}
                      className={
                        active
                          ? 'flex items-center justify-between rounded-md border border-brand bg-brand-soft px-3 py-2 text-[13px] font-medium text-brand'
                          : 'flex items-center justify-between rounded-md border border-line px-3 py-2 text-[13px] text-ink-soft transition-colors hover:bg-surface-2'
                      }
                    >
                      {t}
                      {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
              {errors.scenes && <p className="mt-1.5 text-[12px] text-[#B3352B]">{errors.scenes}</p>}
            </fieldset>

            <div className="mt-6">
              <label htmlFor="brief" className="mb-2 block text-[12px] font-medium text-ink-soft">
                补充说明
              </label>
              <textarea
                id="brief"
                rows={4}
                value={form.brief}
                onChange={(e) => setForm({ ...form, brief: e.target.value })}
                placeholder="上新频率、现有视觉问题、参考风格、期望到岗时间…"
                className={`${FIELD} resize-none leading-relaxed`}
              />
            </div>

            <div className="mt-6">
              <label htmlFor="contact" className="mb-2 block text-[12px] font-medium text-ink-soft">
                联系方式 <span className="text-brand">*</span>
              </label>
              <input
                id="contact"
                value={form.contact}
                onChange={(e) => {
                  setForm({ ...form, contact: e.target.value });
                  if (errors.contact) setErrors({ ...errors, contact: '' });
                }}
                placeholder="手机号或微信号"
                aria-invalid={!!errors.contact}
                className={`${FIELD} ${errors.contact ? 'border-[#B3352B]' : ''}`}
              />
              {errors.contact && (
                <p className="mt-1.5 text-[12px] text-[#B3352B]">{errors.contact}</p>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-6">
              <button
                type="submit"
                disabled={submitting}
                className="h-11 rounded-md bg-brand px-7 text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? '提交中…' : '提交需求'}
              </button>
              <span className="text-[12px] text-muted">提交后 1 个工作日内会有推荐结果</span>
            </div>
            {submitError && (
              <p className="mt-3 rounded-md border border-[#B3352B]/30 bg-[#B3352B]/5 px-3 py-2 text-[12px] text-[#B3352B]">
                {submitError}
              </p>
            )}
          </form>

          <aside className="space-y-4">
            <div className="rounded-[10px] border border-line bg-surface p-5">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <Sparkles className="h-4 w-4 text-brand" strokeWidth={1.75} />
                平台会怎么帮你配
              </div>
              <ol className="mt-3 space-y-3 text-[12px] leading-relaxed text-muted">
                <li className="flex gap-2">
                  <span className="font-num text-brand">01</span>
                  按主营类目与预算筛出可接单的设计师
                </li>
                <li className="flex gap-2">
                  <span className="font-num text-brand">02</span>
                  人工复核作品集与历史合作评价
                </li>
                <li className="flex gap-2">
                  <span className="font-num text-brand">03</span>
                  推荐 3 位并附上匹配理由与报价
                </li>
              </ol>
            </div>

            <div className="rounded-[10px] border border-line bg-surface-2 p-5">
              <div className="text-[13px] font-semibold text-ink">不确定预算够不够？</div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                看看各职级的市场价区间，再决定要找什么水平的人。
              </p>
              <Link
                to="/guide"
                className="mt-3 inline-block text-[12px] font-medium text-brand underline-offset-4 hover:underline"
              >
                查看职级与薪资标准
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4">
      <dt className="w-20 shrink-0 text-muted">{label}</dt>
      <dd className="flex-1 text-ink">{value}</dd>
    </div>
  );
}
