import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Designer, Work } from '@/data/types';
import { siteApi } from './siteApi';

interface SiteData {
  designers: Designer[];
  works: Work[];
  designerMap: Map<string, Designer>;
  workMap: Map<string, Work>;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

const SiteDataContext = createContext<SiteData | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const designersQuery = useQuery({
    queryKey: ['site', 'designers'],
    queryFn: siteApi.designers,
    staleTime: 60_000,
  });
  const worksQuery = useQuery({
    queryKey: ['site', 'works'],
    queryFn: siteApi.works,
    staleTime: 60_000,
  });

  const designers = designersQuery.data ?? [];
  const works = worksQuery.data ?? [];

  const value = useMemo<SiteData>(
    () => ({
      designers,
      works,
      designerMap: new Map(designers.map((d) => [d.id, d])),
      workMap: new Map(works.map((w) => [w.id, w])),
      isLoading: designersQuery.isLoading || worksQuery.isLoading,
      error:
        designersQuery.error || worksQuery.error
          ? '内容加载失败，请检查网络后刷新页面。'
          : null,
      reload: () => {
        void designersQuery.refetch();
        void worksQuery.refetch();
      },
    }),
    [designers, works, designersQuery, worksQuery],
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteData {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData 必须在 SiteDataProvider 内使用');
  return ctx;
}
