import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Designer } from '@/data/types';
import { useSiteData } from '@/lib/useSiteData';
import { CATEGORIES, LEVELS, YEARS } from '@/data/taxonomy';
import { SALARY_BUCKETS } from '@/data/taxonomy';

export type DesignerSort = 'recommend' | 'salary-asc' | 'salary-desc' | 'rating';

export const DESIGNER_SORTS: { id: DesignerSort; label: string }[] = [
  { id: 'recommend', label: '综合推荐' },
  { id: 'salary-asc', label: '月薪从低到高' },
  { id: 'salary-desc', label: '月薪从高到低' },
  { id: 'rating', label: '评分优先' },
];

interface DesignerFilterState {
  q: string;
  cate: string;
  level: string;
  years: string;
  gender: string;
  salary: string;
}

const EMPTY: DesignerFilterState = {
  q: '',
  cate: 'all',
  level: 'all',
  years: 'all',
  gender: 'all',
  salary: 'all',
};

export function useDesignerFilters() {
  const { designers, isLoading, error } = useSiteData();
  const [params, setParams] = useSearchParams();

  const state: DesignerFilterState = {
    q: params.get('q') ?? EMPTY.q,
    cate: params.get('cate') ?? EMPTY.cate,
    level: params.get('level') ?? EMPTY.level,
    years: params.get('years') ?? EMPTY.years,
    gender: params.get('gender') ?? EMPTY.gender,
    salary: params.get('salary') ?? EMPTY.salary,
  };
  const sort = (params.get('sort') as DesignerSort) ?? 'recommend';

  const update = useCallback(
    (patch: Partial<DesignerFilterState & { sort: DesignerSort }>) => {
      const next = new URLSearchParams(params);
      Object.entries(patch).forEach(([key, value]) => {
        if (!value || value === 'all' || value === '' || (key === 'sort' && value === 'recommend')) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  const reset = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  const results = useMemo(() => {
    const q = state.q.trim().toLowerCase();
    const bucket = SALARY_BUCKETS.find((b) => b.id === state.salary);

    const filtered = designers.filter((d) => {
      if (state.cate !== 'all' && !d.categories.includes(state.cate)) return false;
      if (state.level !== 'all' && d.level !== state.level) return false;
      if (state.years !== 'all' && d.years !== state.years) return false;
      if (state.gender !== 'all' && d.gender !== state.gender) return false;
      if (bucket && bucket.id !== 'all' && (d.salary < bucket.min || d.salary >= bucket.max)) {
        return false;
      }
      if (q) {
        const haystack = [d.name, d.city, d.level, d.advantage, ...d.skills, ...d.categories]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return sortDesigners(filtered, sort);
  }, [designers, state, sort]);

  const activeCount = [
    state.cate !== 'all',
    state.level !== 'all',
    state.years !== 'all',
    state.gender !== 'all',
    state.salary !== 'all',
    state.q !== '',
  ].filter(Boolean).length;

  return { state, sort, update, reset, results, activeCount, isLoading, error };
}

function sortDesigners(list: Designer[], sort: DesignerSort): Designer[] {
  const copy = [...list];
  switch (sort) {
    case 'salary-asc':
      return copy.sort((a, b) => a.salary - b.salary);
    case 'salary-desc':
      return copy.sort((a, b) => b.salary - a.salary);
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || b.orders - a.orders);
    default:
      return copy.sort(
        (a, b) =>
          Number(b.available) - Number(a.available) || b.rating - a.rating || b.orders - a.orders,
      );
  }
}

export const DESIGNER_FILTER_OPTIONS = {
  cate: [{ id: 'all', label: '不限' }, ...CATEGORIES.map((c) => ({ id: c, label: c }))],
  level: [{ id: 'all', label: '不限' }, ...LEVELS.map((l) => ({ id: l, label: l }))],
  years: [{ id: 'all', label: '不限' }, ...YEARS.map((y) => ({ id: y, label: y }))],
  gender: [
    { id: 'all', label: '不限' },
    { id: '女', label: '女' },
    { id: '男', label: '男' },
  ],
};
