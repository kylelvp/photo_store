import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Work } from '@/data/types';
import { useSiteData } from '@/lib/useSiteData';
import { CATEGORIES, WORK_TYPES } from '@/data/taxonomy';

interface WorkFilterState {
  q: string;
  cate: string;
  type: string;
}

export function useWorkFilters() {
  const { works, isLoading, error } = useSiteData();
  const [params, setParams] = useSearchParams();

  const state: WorkFilterState = {
    q: params.get('q') ?? '',
    cate: params.get('cate') ?? 'all',
    type: params.get('type') ?? 'all',
  };

  const update = useCallback(
    (patch: Partial<WorkFilterState>) => {
      const next = new URLSearchParams(params);
      Object.entries(patch).forEach(([key, value]) => {
        if (!value || value === 'all') next.delete(key);
        else next.set(key, String(value));
      });
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  const reset = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  const results = useMemo(() => {
    const q = state.q.trim().toLowerCase();
    return works.filter((w) => {
      if (state.cate !== 'all' && !w.categories.includes(state.cate)) return false;
      if (state.type !== 'all' && w.type !== state.type) return false;
      if (q) {
        const haystack = [w.title, w.type, w.intro, ...w.tags, ...w.categories]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [works, state]);

  const activeCount = [
    state.q !== '',
    state.cate !== 'all',
    state.type !== 'all',
  ].filter(Boolean).length;

  return { state, update, reset, results, activeCount, isLoading, error };
}

export const WORK_FILTER_OPTIONS = {
  cate: [{ id: 'all', label: '不限' }, ...CATEGORIES.map((c) => ({ id: c, label: c }))],
  type: [{ id: 'all', label: '不限' }, ...WORK_TYPES.map((t) => ({ id: t, label: t }))],
};

export function relatedWorks(work: Work, works: Work[], limit = 3): Work[] {
  return works
    .filter(
      (w) =>
        w.id !== work.id &&
        (w.categories.some((c) => work.categories.includes(c)) || w.type === work.type),
    )
    .slice(0, limit);
}
