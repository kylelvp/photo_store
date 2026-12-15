import { useEffect, useState } from 'react';
import { Check, MessageSquare } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { Designer } from '@/data/types';
import { formatSalary } from '@/lib/format';
import { SmartImage } from '@/components/common/SmartImage';

interface ContactDialogProps {
  designer: Designer | null;
  onOpenChange: (open: boolean) => void;
}

const SCENES = ['整店装修', '详情页设计', '主图/直通车图', '活动海报', '长期按月雇佣'];

export function ContactDialog({ designer, onOpenChange }: ContactDialogProps) {
  const [scene, setScene] = useState(SCENES[0]);
  const [brief, setBrief] = useState('');
  const [contact, setContact] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (designer) {
      setScene(SCENES[0]);
      setBrief('');
      setContact('');
      setSent(false);
      setError('');
    }
  }, [designer]);

  const submit = () => {
    if (contact.trim().length < 5) {
      setError('请填写可联系的手机号或微信号');
      return;
    }
    setError('');
    setSent(true);
  };

  const inputClass =
    'w-full rounded-md border border-line bg-surface px-3 py-2.5 text-[14px] text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

  return (
    <Dialog open={!!designer} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px] gap-0 rounded-[10px] border-line bg-surface p-0">
        {designer && !sent && (
          <>
            <div className="border-b border-line px-6 py-5">
              <DialogTitle className="font-serif text-[19px] font-semibold text-ink">
                向 {designer.name} 发起沟通
              </DialogTitle>
              <DialogDescription className="mt-1 text-[13px] text-muted">
                说明你的需求，设计师通常会在 2 小时内回复。
              </DialogDescription>
            </div>

            <div className="px-6 py-5">
              <div className="flex items-center gap-3 rounded-md border border-line bg-surface-2 p-3">
                <SmartImage
                  file={designer.avatar}
                  alt={`${designer.name}的头像`}
                  className="h-11 w-11 shrink-0 rounded-full"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-medium text-ink">{designer.name}</div>
                  <div className="text-[12px] text-muted">
                    {designer.level} · {designer.city} · {designer.years}
                  </div>
                </div>
                <div className="font-num text-[15px] text-brand">¥{formatSalary(designer.salary)}/月</div>
              </div>

              <div className="mt-5">
                <div className="mb-2 text-[12px] font-medium text-ink-soft">需求类型</div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="需求类型">
                  {SCENES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={scene === s}
                      onClick={() => setScene(s)}
                      className={
                        scene === s
                          ? 'rounded-md border border-brand bg-brand-soft px-2.5 py-1.5 text-[12px] font-medium text-brand'
                          : 'rounded-md border border-line px-2.5 py-1.5 text-[12px] text-ink-soft transition-colors hover:bg-surface-2'
                      }
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="brief" className="mb-2 block text-[12px] font-medium text-ink-soft">
                  需求说明
                </label>
                <textarea
                  id="brief"
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  rows={3}
                  placeholder="店铺类目、需要做的页面、期望上线时间、参考风格…"
                  className={`${inputClass} resize-none leading-relaxed`}
                />
              </div>

              <div className="mt-4">
                <label htmlFor="contact" className="mb-2 block text-[12px] font-medium text-ink-soft">
                  联系方式 <span className="text-brand">*</span>
                </label>
                <input
                  id="contact"
                  value={contact}
                  onChange={(e) => {
                    setContact(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="手机号或微信号"
                  aria-invalid={!!error}
                  aria-describedby={error ? 'contact-error' : undefined}
                  className={`${inputClass} ${error ? 'border-[#B3352B]' : ''}`}
                />
                {error && (
                  <p id="contact-error" className="mt-1.5 text-[12px] text-[#B3352B]">
                    {error}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
              <span className="text-[11px] leading-snug text-muted">
                演示站点，提交内容不会真实发送
              </span>
              <button
                type="button"
                onClick={submit}
                className="h-10 shrink-0 rounded-md bg-brand px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
              >
                发送需求
              </button>
            </div>
          </>
        )}

        {designer && sent && (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft">
              <Check className="h-6 w-6 text-brand" strokeWidth={2} />
            </div>
            <DialogTitle className="mt-4 font-serif text-[19px] font-semibold text-ink">
              需求已提交
            </DialogTitle>
            <DialogDescription className="mx-auto mt-2 max-w-[300px] text-[13px] leading-relaxed text-muted">
              已记录你与 {designer.name} 的「{scene}」需求。正式站点中，设计师会在工作台收到这条消息。
            </DialogDescription>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="mt-6 h-10 w-full rounded-md border border-ink bg-ink text-[13px] font-medium text-paper transition-colors hover:bg-ink-soft"
            >
              完成
            </button>
          </div>
        )}

        {!designer && (
          <div className="flex items-center gap-2 px-6 py-10 text-muted">
            <MessageSquare className="h-4 w-4" />
            请选择设计师
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
