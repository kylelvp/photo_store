import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock3, FileCheck2, Wallet } from 'lucide-react';
import { CATEGORIES, LEVELS, YEARS } from '@/data/taxonomy';
import { siteApi } from '@/lib/siteApi';
import { usePageMeta } from '@/lib/usePageMeta';

const FIELD =
  'w-full rounded-md border border-line bg-surface px-3 py-2.5 text-[14px] text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

const PROMISES = [
  { icon: FileCheck2, title: '作品集复核', desc: '三天内给出明确结论，不做无限期挂起。' },
  { icon: Clock3, title: '排期可控', desc: '按可投入工时接单，不强制超量接活。' },
  { icon: Wallet, title: '薪资托管', desc: '每月 10 日统一结算，平台担保不拖欠。' },
];

interface FormState {
  name: string;
  phone: string;
  city: string;
  level: string;
  years: string;
  categories: string[];
  portfolio_url: string;
  expected_salary: string;
  intro: string;
}

const INITIAL: FormState = {
  name: '',
  phone: '',
  city: '',
  level: '',
  years: '',
  categories: [],
  portfolio_url: '',
  expected_salary: '',
  intro: '',
};

export default function DesignerApply() {
  usePageMeta({
    title: '设计师入驻｜加入巧匠设计人才库',
    description:
      '电商设计师入驻巧匠，作品集复核后按月接单，薪资平台托管、每月 10 日统一结算。',
    path: '/designer-apply',
  });

  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [applicationNo, setApplicationNo] = useState('');

  const toggleCategory = (category: string) =>
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((item) => item !== category)
        : [...prev.categories, category],
    }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 1) next.name = '请填写真实姓名';
    if (form.phone.trim().length < 5) next.phone = '请填写手机号或微信号';
    if (!form.level) next.level = '请选择自评职级';
    if (form.categories.length === 0) next.categories = '至少选择一个擅长类目';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting || !validate()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const created = await siteApi.createApplication({
        name: form.name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        level: form.level,
        years: form.years,
        categories: form.categories,
        portfolio_url: form.portfolio_url.trim(),
        expected_salary: Number(form.expected_salary) || 0,
        intro: form.intro.trim(),
      });
      setApplicationNo(created.applicationNo);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : '提交失败，请稍后重试。');
    } finally {
      setSubmitting(false);
    }
  };

  if (applicationNo) {
    return (
      <div className="mx-auto max-w-[760px] px-5 py-16 md:px-10 md:py-20">
        <div className="rounded-[10px] border border-line bg-surface p-8 md:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft">
            <Check className="h-6 w-6 text-brand" strokeWidth={2} />
          </div>
          <h1 className="mt-5 font-serif text-[26px] font-bold text-ink">入驻申请已提交</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
            受理编号 <span className="font-num font-medium text-brand">{applicationNo}</span>
            。平台会在三个工作日内完成作品集复核，并通过你留下的联系方式告知结果。
          </p>
          <dl className="mt-6 space-y-3 border-t border-line pt-6 text-[13px]">
            <Row label="姓名" value={form.name} />
            <Row label="自评职级" value={form.level} />
            <Row label="擅长类目" value={form.categories.join('、')} />
            <Row label="联系方式" value={form.phone} />
            {form.portfolio_url && <Row label="作品链接" value={form.portfolio_url} />}
          </dl>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link
              to="/designers"
              className="flex h-10 items-center rounded-md bg-ink px-5 text-[13px] font-medium text-paper transition-colors hover:bg-ink-soft"
            >
              看看同行主页
            </Link>
            <button
              type="button"
              onClick={() => {
                setApplicationNo('');
                setForm(INITIAL);
              }}
              className="h-10 rounded-md border border-line px-5 text-[13px] font-medium text-ink transition-colors hover:bg-surface-2"
            >
              再填一份
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="border-b border-line bg-surface-2">
        <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
          <div className="label-xs">For designers</div>
          <h1 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-ink md:text-[38px]">
            设计师入驻
          </h1>
          <p className="mt-3 max-w-[620px] text-[13px] leading-relaxed text-muted md:text-[14px]">
            把作品集交给我们，通过复核后按月接单。没有抢单、没有无限改稿，薪资由平台托管结算。
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <form
            onSubmit={submit}
            noValidate
            className="rounded-[10px] border border-line bg-surface p-6 md:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-2 block text-[12px] font-medium text-ink-soft">
                  真实姓名 <span className="text-brand">*</span>
                </label>
                <input
                  id="name"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: '' });
                  }}
                  placeholder="用于结算与合同"
                  aria-invalid={!!errors.name}
                  className={`${FIELD} ${errors.name ? 'border-[#B3352B]' : ''}`}
                />
                {errors.name && <p className="mt-1.5 text-[12px] text-[#B3352B]">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="mb-2 block text-[12px] font-medium text-ink-soft">
                  联系方式 <span className="text-brand">*</span>
                </label>
                <input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => {
                    setForm({ ...form, phone: e.target.value });
                    if (errors.phone) setErrors({ ...errors, phone: '' });
                  }}
                  placeholder="手机号或微信号"
                  aria-invalid={!!errors.phone}
                  className={`${FIELD} ${errors.phone ? 'border-[#B3352B]' : ''}`}
                />
                {errors.phone && <p className="mt-1.5 text-[12px] text-[#B3352B]">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="city" className="mb-2 block text-[12px] font-medium text-ink-soft">
                  常驻城市
                </label>
                <input
                  id="city"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="例如：杭州"
                  className={FIELD}
                />
              </div>

              <div>
                <label htmlFor="years" className="mb-2 block text-[12px] font-medium text-ink-soft">
                  从业年限
                </label>
                <select
                  id="years"
                  value={form.years}
                  onChange={(e) => setForm({ ...form, years: e.target.value })}
                  className={FIELD}
                >
                  <option value="">请选择</option>
                  {YEARS.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="expected_salary"
                  className="mb-2 block text-[12px] font-medium text-ink-soft"
                >
                  期望月薪（元）
                </label>
                <input
                  id="expected_salary"
                  inputMode="numeric"
                  value={form.expected_salary}
                  onChange={(e) =>
                    setForm({ ...form, expected_salary: e.target.value.replace(/[^\d]/g, '') })
                  }
                  placeholder="例如：6000"
                  className={`${FIELD} font-num`}
                />
              </div>

              <div>
                <label
                  htmlFor="portfolio_url"
                  className="mb-2 block text-[12px] font-medium text-ink-soft"
                >
                  作品集链接
                </label>
                <input
                  id="portfolio_url"
                  value={form.portfolio_url}
                  onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })}
                  placeholder="站酷 / 花瓣 / 网盘链接"
                  className={FIELD}
                />
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className="mb-2 text-[12px] font-medium text-ink-soft">
                自评职级 <span className="text-brand">*</span>
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={form.level === level}
                    onClick={() => {
                      setForm({ ...form, level });
                      if (errors.level) setErrors({ ...errors, level: '' });
                    }}
                    className={
                      form.level === level
                        ? 'rounded-md border border-brand bg-brand-soft px-3 py-1.5 text-[13px] font-medium text-brand'
                        : 'rounded-md border border-line px-3 py-1.5 text-[13px] text-ink-soft transition-colors hover:bg-surface-2'
                    }
                  >
                    {level}
                  </button>
                ))}
              </div>
              {errors.level && <p className="mt-1.5 text-[12px] text-[#B3352B]">{errors.level}</p>}
            </fieldset>

            <fieldset className="mt-6">
              <legend className="mb-2 text-[12px] font-medium text-ink-soft">
                擅长类目 <span className="text-brand">*</span>
                <span className="ml-1 font-normal text-muted">（可多选）</span>
              </legend>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {CATEGORIES.map((category) => {
                  const active = form.categories.includes(category);
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        toggleCategory(category);
                        if (errors.categories) setErrors({ ...errors, categories: '' });
                      }}
                      className={
                        active
                          ? 'flex items-center justify-between rounded-md border border-brand bg-brand-soft px-3 py-2 text-[13px] font-medium text-brand'
                          : 'flex items-center justify-between rounded-md border border-line px-3 py-2 text-[13px] text-ink-soft transition-colors hover:bg-surface-2'
                      }
                    >
                      {category}
                      {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
              {errors.categories && (
                <p className="mt-1.5 text-[12px] text-[#B3352B]">{errors.categories}</p>
              )}
            </fieldset>

            <div className="mt-6">
              <label htmlFor="intro" className="mb-2 block text-[12px] font-medium text-ink-soft">
                自我介绍
              </label>
              <textarea
                id="intro"
                rows={4}
                value={form.intro}
                onChange={(e) => setForm({ ...form, intro: e.target.value })}
                placeholder="过往服务的店铺类型、擅长风格、可投入的每周工时…"
                className={`${FIELD} resize-none leading-relaxed`}
              />
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-6">
              <button
                type="submit"
                disabled={submitting}
                className="h-11 rounded-md bg-brand px-7 text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? '提交中…' : '提交入驻申请'}
              </button>
              <span className="text-[12px] text-muted">三个工作日内给出复核结果</span>
            </div>

            {submitError && (
              <p className="mt-3 rounded-md border border-[#B3352B]/30 bg-[#B3352B]/5 px-3 py-2 text-[12px] text-[#B3352B]">
                {submitError}
              </p>
            )}
          </form>

          <aside className="space-y-4">
            {PROMISES.map((item) => (
              <div key={item.title} className="rounded-[10px] border border-line bg-surface p-5">
                <item.icon className="h-4.5 w-4.5 text-brand" strokeWidth={1.6} />
                <div className="mt-3 text-[13px] font-semibold text-ink">{item.title}</div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{item.desc}</p>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4">
      <dt className="w-24 shrink-0 text-muted">{label}</dt>
      <dd className="flex-1 break-all text-ink">{value}</dd>
    </div>
  );
}
