import { useState } from 'react';
import { Check, Mail, MessageSquare, Phone } from 'lucide-react';
import { CATEGORIES } from '@/data/taxonomy';
import { siteApi } from '@/lib/siteApi';
import { usePageMeta } from '@/lib/usePageMeta';
import { JsonLd, breadcrumbLd } from '@/components/seo/JsonLd';

const INTENTS = ['雇佣设计', '批量用人', '品牌视觉咨询', '媒体与商务合作'];
const BUDGETS = ['3000-4500', '4500-5500', '5500-7000', '7000-9000', '9000 以上', '待评估'];

const FIELD =
  'w-full rounded-md border border-line bg-surface px-3 py-2.5 text-[14px] text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

interface FormState {
  name: string;
  company: string;
  contact: string;
  intent: string;
  category: string;
  budget: string;
  message: string;
}

const INITIAL: FormState = {
  name: '',
  company: '',
  contact: '',
  intent: INTENTS[0],
  category: CATEGORIES[0],
  budget: BUDGETS[1],
  message: '',
};

export default function Contact() {
  usePageMeta({
    title: '联系我们｜雇佣咨询与商务合作',
    description:
      '巧匠提供电商设计人才雇佣咨询、批量用人方案与商务合作洽谈，留资后一个工作日内回复。',
    path: '/contact',
  });

  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [leadNo, setLeadNo] = useState('');

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 1) next.name = '请填写你的称呼';
    if (form.contact.trim().length < 5) next.contact = '请填写手机号或微信号';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting || !validate()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const created = await siteApi.createLead({
        name: form.name.trim(),
        contact: form.contact.trim(),
        company: form.company.trim(),
        intent: form.intent,
        message: [
          form.category && `类目：${form.category}`,
          form.budget && `预算：¥${form.budget}/月`,
          form.message.trim(),
        ]
          .filter(Boolean)
          .join('；'),
        source: 'contact_form',
      });
      setLeadNo(created.leadNo);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : '提交失败，请稍后重试。');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="border-b border-line bg-surface-2">
        <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
          <div className="label-xs">Contact</div>
          <h1 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-ink md:text-[38px]">
            联系我们
          </h1>
          <p className="mt-3 max-w-[620px] text-[13px] leading-relaxed text-muted md:text-[14px]">
            雇佣咨询、批量用人、入驻问题与商务合作，都可以在这里留言。留资后会生成受理编号，便于后续跟进。
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          {leadNo ? (
            <div className="rounded-[10px] border border-line bg-surface p-8 md:p-10">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft">
                <Check className="h-6 w-6 text-brand" strokeWidth={2} />
              </div>
              <h2 className="mt-5 font-serif text-[24px] font-bold text-ink">已收到你的信息</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
                受理编号 <span className="font-num font-medium text-brand">{leadNo}</span>
                ，商务顾问会在一个工作日内通过你留下的联系方式与你沟通。
              </p>
              <dl className="mt-6 space-y-3 border-t border-line pt-6 text-[13px]">
                <Row label="称呼" value={form.name} />
                {form.company && <Row label="公司 / 店铺" value={form.company} />}
                <Row label="咨询类型" value={form.intent} />
                <Row label="联系方式" value={form.contact} />
              </dl>
              <button
                type="button"
                onClick={() => {
                  setLeadNo('');
                  setForm(INITIAL);
                }}
                className="mt-7 h-10 rounded-md border border-line px-5 text-[13px] font-medium text-ink transition-colors hover:bg-surface-2"
              >
                再提交一条
              </button>
            </div>
          ) : (
            <form
              onSubmit={submit}
              noValidate
              className="rounded-[10px] border border-line bg-surface p-6 md:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-2 block text-[12px] font-medium text-ink-soft">
                    你的称呼 <span className="text-brand">*</span>
                  </label>
                  <input
                    id="name"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      if (errors.name) setErrors({ ...errors, name: '' });
                    }}
                    placeholder="例如：李经理"
                    aria-invalid={!!errors.name}
                    className={`${FIELD} ${errors.name ? 'border-[#B3352B]' : ''}`}
                  />
                  {errors.name && <p className="mt-1.5 text-[12px] text-[#B3352B]">{errors.name}</p>}
                </div>

                <div>
                  <label
                    htmlFor="company"
                    className="mb-2 block text-[12px] font-medium text-ink-soft"
                  >
                    公司 / 店铺
                  </label>
                  <input
                    id="company"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="例如：木野家居旗舰店"
                    className={FIELD}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact"
                    className="mb-2 block text-[12px] font-medium text-ink-soft"
                  >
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

                <div>
                  <label
                    htmlFor="intent"
                    className="mb-2 block text-[12px] font-medium text-ink-soft"
                  >
                    咨询类型
                  </label>
                  <select
                    id="intent"
                    value={form.intent}
                    onChange={(e) => setForm({ ...form, intent: e.target.value })}
                    className={FIELD}
                  >
                    {INTENTS.map((intent) => (
                      <option key={intent} value={intent}>
                        {intent}
                      </option>
                    ))}
                  </select>
                </div>

                {form.intent === '雇佣设计' || form.intent === '批量用人' ? (
                  <>
                    <div>
                      <label
                        htmlFor="category"
                        className="mb-2 block text-[12px] font-medium text-ink-soft"
                      >
                        主营类目
                      </label>
                      <select
                        id="category"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className={FIELD}
                      >
                        {CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="budget"
                        className="mb-2 block text-[12px] font-medium text-ink-soft"
                      >
                        月薪预算
                      </label>
                      <select
                        id="budget"
                        value={form.budget}
                        onChange={(e) => setForm({ ...form, budget: e.target.value })}
                        className={FIELD}
                      >
                        {BUDGETS.map((budget) => (
                          <option key={budget} value={budget}>
                            ¥{budget} / 月
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : null}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="message"
                  className="mb-2 block text-[12px] font-medium text-ink-soft"
                >
                  需求说明
                </label>
                <textarea
                  id="message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="店铺现状、上新频率、希望解决的问题…"
                  className={`${FIELD} resize-none leading-relaxed`}
                />
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-6">
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-11 rounded-md bg-brand px-7 text-[14px] font-semibold text-white transition-colors hover:bg-[#bf3823] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? '提交中…' : '提交咨询'}
                </button>
                <span className="text-[12px] text-muted">一个工作日内回复</span>
              </div>

              {submitError && (
                <p className="mt-3 rounded-md border border-[#B3352B]/30 bg-[#B3352B]/5 px-3 py-2 text-[12px] text-[#B3352B]">
                  {submitError}
                </p>
              )}
            </form>
          )}

          <aside className="space-y-4">
            <div className="rounded-[10px] border border-line bg-surface p-5">
              <div className="text-[13px] font-semibold text-ink">直接联系</div>
              <ul className="mt-4 space-y-3.5 text-[13px] text-ink-soft">
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand" strokeWidth={1.6} />
                  <div>
                    <div className="font-num text-ink">0571-8888 0000</div>
                    <div className="text-[11px] text-muted">工作日 9:00 - 18:00</div>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand" strokeWidth={1.6} />
                  <div>
                    <div className="text-ink">hello@qiaojiang.design</div>
                    <div className="text-[11px] text-muted">商务与合作</div>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand" strokeWidth={1.6} />
                  <div>
                    <div className="text-ink">企业微信 · 巧匠商务</div>
                    <div className="text-[11px] text-muted">批量用人方案咨询</div>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-[10px] border border-line bg-surface-2 p-5 text-[12px] leading-relaxed text-muted">
              你是设计师？可以直接提交入驻申请，平台会在三个工作日内完成作品集复核。
            </div>
          </aside>
        </div>
      </div>

      <JsonLd
        id="contact-breadcrumb"
        data={breadcrumbLd([
          { name: '首页', path: '/' },
          { name: '联系我们', path: '/contact' },
        ])}
      />
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4">
      <dt className="w-24 shrink-0 text-muted">{label}</dt>
      <dd className="flex-1 text-ink">{value}</dd>
    </div>
  );
}
