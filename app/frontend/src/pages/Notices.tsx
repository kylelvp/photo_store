import { useQuery } from '@tanstack/react-query';
import { siteApi } from '@/lib/siteApi';

export default function Notices() {
  const noticesQuery = useQuery({
    queryKey: ['site', 'notices'],
    queryFn: siteApi.notices,
    staleTime: 60_000,
  });
  const notices = noticesQuery.data ?? [];

  return (
    <>
      <div className="border-b border-line bg-surface-2">
        <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
          <div className="label-xs">Announcements</div>
          <h1 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-ink md:text-[38px]">
            网站公告
          </h1>
          <p className="mt-2.5 max-w-[560px] text-[13px] leading-relaxed text-muted md:text-[14px]">
            平台功能更新、规则调整与服务时间变化的正式通知。
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[860px] px-5 py-10 md:px-10 md:py-14">
        {noticesQuery.isLoading && (
          <p className="border-t border-line py-12 text-center text-[13px] text-muted">正在加载公告…</p>
        )}

        {noticesQuery.isError && (
          <div className="rounded-md border border-line bg-surface px-4 py-10 text-center">
            <p className="text-[13px] text-ink-soft">公告加载失败，请稍后刷新页面。</p>
            <button
              type="button"
              onClick={() => void noticesQuery.refetch()}
              className="mt-4 h-9 rounded-md border border-line px-4 text-[12px] font-medium text-ink hover:bg-surface-2"
            >
              重新加载
            </button>
          </div>
        )}

        {!noticesQuery.isLoading && !noticesQuery.isError && (
          <ol className="border-t border-line">
            {notices.map((n) => (
              <li key={n.id} className="border-b border-line py-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-sm bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand">
                    {n.tag}
                  </span>
                  <time className="font-num text-[12px] text-muted" dateTime={n.date}>
                    {n.date}
                  </time>
                </div>
                <h2 className="mt-2.5 font-serif text-[18px] font-semibold leading-snug text-ink md:text-[20px]">
                  {n.title}
                </h2>
                <p className="mt-2 text-[13px] leading-[1.9] text-ink-soft">{n.body}</p>
              </li>
            ))}
            {notices.length === 0 && (
              <li className="py-14 text-center text-[13px] text-muted">暂无已发布的公告。</li>
            )}
          </ol>
        )}
      </div>
    </>
  );
}
