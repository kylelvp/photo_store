import { useState } from 'react';
import { Check } from 'lucide-react';
import { useAdmin } from '@/admin/AdminStore';
import { AdminPageHeader, Panel } from '@/components/admin/AdminUI';

const FIELD =
  'w-full rounded-md border border-line bg-surface px-3 py-2 text-[13px] text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

export default function AdminSettings() {
  const { settings, updateSettings } = useAdmin();
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const dirty =
    draft.commission !== settings.commission ||
    draft.trialDays !== settings.trialDays ||
    draft.autoPublishWorks !== settings.autoPublishWorks ||
    draft.notifyEmail !== settings.notifyEmail;

  const save = () => {
    if (!Number.isFinite(draft.commission) || draft.commission < 0 || draft.commission > 30) {
      setError('服务费率需在 0 - 30% 之间');
      return;
    }
    if (!draft.notifyEmail.includes('@')) {
      setError('请填写有效的通知邮箱');
      return;
    }
    setError('');
    updateSettings(draft);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <>
      <AdminPageHeader
        title="平台设置"
        desc="影响全站的规则参数。修改后立即作用于新产生的雇佣关系，不影响已生效的合同。"
        actions={
          <button
            type="button"
            onClick={save}
            disabled={!dirty}
            className="flex h-9 items-center gap-1.5 rounded-md bg-brand px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Check className="h-4 w-4" strokeWidth={2.4} />
            保存修改
          </button>
        }
      />

      {saved && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-[#1F6B4A]/25 bg-[#EAF3EE] px-4 py-2.5 text-[12px] text-[#1F6B4A]">
          <Check className="h-4 w-4" strokeWidth={2.4} />
          设置已保存
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="交易与雇佣" desc="服务费率与试用期长度">
          <div className="space-y-5 px-5 py-4">
            <div>
              <label htmlFor="commission" className="mb-1.5 block text-[12px] font-medium text-ink-soft">
                平台服务费率
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="commission"
                  type="number"
                  min={0}
                  max={30}
                  value={draft.commission}
                  onChange={(e) => {
                    setDraft({ ...draft, commission: Number(e.target.value) });
                    setError('');
                  }}
                  className={`${FIELD} w-24 font-num`}
                />
                <span className="text-[12px] text-muted">% 从每笔托管薪资中收取</span>
              </div>
              <p className="mt-1.5 text-[11px] text-muted">
                按当前 {draft.commission}% 计算，月薪 ¥5,000 的雇主持平成本约 ¥
                {Math.round(5000 * (1 + draft.commission / 100)).toLocaleString('zh-CN')}。
              </p>
            </div>

            <div>
              <label htmlFor="trial" className="mb-1.5 block text-[12px] font-medium text-ink-soft">
                试用期天数
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="trial"
                  type="number"
                  min={0}
                  max={14}
                  value={draft.trialDays}
                  onChange={(e) => setDraft({ ...draft, trialDays: Number(e.target.value) })}
                  className={`${FIELD} w-24 font-num`}
                />
                <span className="text-[12px] text-muted">天内可无成本更换设计师</span>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="内容与通知" desc="作品上展策略与运营通知">
          <div className="space-y-5 px-5 py-4">
            <div>
              <span className="mb-1.5 block text-[12px] font-medium text-ink-soft">
                作品审核策略
              </span>
              <div className="flex gap-1.5">
                {[
                  { v: false, label: '人工审核后上展' },
                  { v: true, label: '提交即上展' },
                ].map((opt) => (
                  <button
                    key={String(opt.v)}
                    type="button"
                    aria-pressed={draft.autoPublishWorks === opt.v}
                    onClick={() => setDraft({ ...draft, autoPublishWorks: opt.v })}
                    className={
                      draft.autoPublishWorks === opt.v
                        ? 'flex-1 rounded-md border border-brand bg-brand-soft px-3 py-2 text-[12px] font-medium text-brand'
                        : 'flex-1 rounded-md border border-line px-3 py-2 text-[12px] text-ink-soft transition-colors hover:bg-surface-2'
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-muted">
                {draft.autoPublishWorks
                  ? '风险提示：作品将绕过审核直接出现在前台。'
                  : '当前所有作品需经人工审核后才在前台上展。'}
              </p>
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-[12px] font-medium text-ink-soft">
                运营通知邮箱
              </label>
              <input
                id="email"
                value={draft.notifyEmail}
                onChange={(e) => {
                  setDraft({ ...draft, notifyEmail: e.target.value });
                  setError('');
                }}
                className={FIELD}
              />
              <p className="mt-1.5 text-[11px] text-muted">
                新入驻申请、超时未匹配的需求单会发送到该邮箱。
              </p>
            </div>
          </div>
        </Panel>
      </div>

      {error && (
        <p className="mt-3 rounded-md border border-[#B3352B]/25 bg-[#FBEDE9] px-3 py-2 text-[12px] text-[#B3352B]">
          {error}
        </p>
      )}

      <Panel className="mt-4" title="危险区域" desc="演示站点不会真实执行，仅作交互说明">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <div className="text-[13px] font-medium text-ink">重置演示数据</div>
            <p className="mt-0.5 text-[11px] text-muted">
              将设计师、作品、需求单与公告恢复到初始示例状态。
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-9 rounded-md border border-[#B3352B]/40 px-4 text-[12px] font-medium text-[#B3352B] transition-colors hover:bg-[#FBEDE9]"
          >
            重新载入页面
          </button>
        </div>
      </Panel>
    </>
  );
}
