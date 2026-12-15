import { useState } from 'react';
import { Eye, EyeOff, Plus } from 'lucide-react';
import { useAdmin } from '@/admin/AdminStore';
import { AdminPageHeader, Panel, StatusPill } from '@/components/admin/AdminUI';
import { cn } from '@/lib/utils';

const TAGS = ['平台更新', '规则调整', '服务公告'];

const FIELD =
  'w-full rounded-md border border-line bg-surface px-3 py-2 text-[13px] text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

export default function AdminNotices() {
  const { notices, toggleNotice, addNotice } = useAdmin();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState(TAGS[0]);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  const submit = (publish: boolean) => {
    if (title.trim().length < 4) {
      setError('标题至少 4 个字');
      return;
    }
    if (body.trim().length < 10) {
      setError('正文至少 10 个字');
      return;
    }
    setError('');
    addNotice({
      title: title.trim(),
      tag,
      body: body.trim(),
      date: new Date().toISOString().slice(0, 10),
      published: publish,
    });
    setTitle('');
    setBody('');
    setTag(TAGS[0]);
    setOpen(false);
  };

  return (
    <>
      <AdminPageHeader
        title="公告管理"
        desc="平台功能更新与规则调整。草稿不会出现在前台，发布后立即生效。"
        actions={
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 items-center gap-1.5 rounded-md bg-brand px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            新建公告
          </button>
        }
      />

      {open && (
        <Panel className="mb-4" title="新建公告" desc="填写后可直接发布，或先存为草稿">
          <div className="space-y-3 px-5 py-4">
            <div>
              <label htmlFor="notice-title" className="mb-1.5 block text-[12px] font-medium text-ink-soft">
                标题
              </label>
              <input
                id="notice-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                placeholder="例如：平台服务费率调整通知"
                className={FIELD}
              />
            </div>

            <div>
              <span className="mb-1.5 block text-[12px] font-medium text-ink-soft">分类</span>
              <div className="flex flex-wrap gap-1.5">
                {TAGS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={tag === t}
                    onClick={() => setTag(t)}
                    className={cn(
                      'rounded-md border px-2.5 py-1.5 text-[12px] transition-colors',
                      tag === t
                        ? 'border-brand bg-brand-soft font-medium text-brand'
                        : 'border-line text-ink-soft hover:bg-surface-2',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="notice-body" className="mb-1.5 block text-[12px] font-medium text-ink-soft">
                正文
              </label>
              <textarea
                id="notice-body"
                rows={4}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  if (error) setError('');
                }}
                placeholder="说明变更内容、生效时间与对用户的影响"
                className={`${FIELD} resize-none leading-relaxed`}
              />
            </div>

            {error && <p className="text-[12px] text-[#B3352B]">{error}</p>}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => submit(true)}
                className="h-9 rounded-md bg-brand px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
              >
                立即发布
              </button>
              <button
                type="button"
                onClick={() => submit(false)}
                className="h-9 rounded-md border border-line px-4 text-[12px] font-medium text-ink-soft transition-colors hover:bg-surface-2"
              >
                存为草稿
              </button>
            </div>
          </div>
        </Panel>
      )}

      <Panel>
        <ul className="divide-y divide-line">
          {notices.map((n) => (
            <li key={n.id} className="flex flex-wrap items-start gap-3 px-5 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone={n.published ? 'ok' : 'muted'}>
                    {n.published ? '已发布' : '草稿'}
                  </StatusPill>
                  <span className="rounded-sm bg-brand-soft px-1.5 py-0.5 text-[11px] text-brand">
                    {n.tag}
                  </span>
                  <span className="font-num text-[11px] text-muted">{n.date}</span>
                </div>
                <h3 className="mt-1.5 text-[14px] font-semibold text-ink">{n.title}</h3>
                <p className="clamp-2 mt-1 text-[12px] leading-relaxed text-muted">{n.body}</p>
              </div>

              <button
                type="button"
                onClick={() => toggleNotice(n.id)}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-line px-2.5 text-[12px] text-ink-soft transition-colors hover:border-ink/30 hover:bg-surface-2"
              >
                {n.published ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" strokeWidth={1.8} />
                    撤回
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.8} />
                    发布
                  </>
                )}
              </button>
            </li>
          ))}
          {notices.length === 0 && (
            <li className="px-5 py-14 text-center text-[13px] text-muted">暂无公告</li>
          )}
        </ul>
      </Panel>
    </>
  );
}
