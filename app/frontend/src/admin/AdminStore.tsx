import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminApi, adminErrorMessage, type AdminOverview } from './adminApi';
import type {
  AdminDesigner,
  AdminNotice,
  AdminWork,
  Demand,
  DesignerStatus,
  PlatformSettings,
  WorkStatus,
} from './types';

interface AdminStore {
  designers: AdminDesigner[];
  works: AdminWork[];
  demands: Demand[];
  notices: AdminNotice[];
  activities: AdminOverview['activities'];
  settings: PlatformSettings;
  viewer: AdminOverview['viewer'] | null;
  loading: boolean;
  loadError: string | null;
  reload: () => void;
  setDesignerStatus: (id: string, status: DesignerStatus) => void;
  approveApplicant: (id: string) => void;
  rejectApplicant: (id: string) => void;
  setWorkStatus: (id: string, status: WorkStatus) => void;
  assignDemand: (id: string, designerIds: string[]) => void;
  hireDemand: (id: string, designerId: string) => void;
  closeDemand: (id: string) => void;
  toggleNotice: (id: string) => void;
  addNotice: (notice: Omit<AdminNotice, 'id'>) => void;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
}

const EMPTY_OVERVIEW: AdminOverview = {
  designers: [],
  works: [],
  demands: [],
  notices: [],
  activities: [],
  settings: { commission: 0, trialDays: 0, autoPublishWorks: false, notifyEmail: '' },
  viewer: { name: '', email: '' },
};

const AdminStoreContext = createContext<AdminStore | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const overviewQuery = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: adminApi.overview,
    retry: false,
    staleTime: 10_000,
  });

  const data = overviewQuery.data ?? EMPTY_OVERVIEW;

  const reload = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    void queryClient.invalidateQueries({ queryKey: ['site'] });
  }, [queryClient]);

  const run = useCallback(
    async (action: () => Promise<unknown>, fallback: string) => {
      try {
        await action();
        reload();
      } catch (error) {
        toast.error(adminErrorMessage(error, fallback));
      }
    },
    [reload],
  );

  const loadError = useMemo(() => {
    if (!overviewQuery.error) return null;
    return adminErrorMessage(overviewQuery.error, '后台数据加载失败');
  }, [overviewQuery.error]);

  const value = useMemo<AdminStore>(
    () => ({
      designers: data.designers,
      works: data.works,
      demands: data.demands,
      notices: data.notices,
      activities: data.activities,
      settings: data.settings,
      viewer: overviewQuery.data ? data.viewer : null,
      loading: overviewQuery.isLoading,
      loadError,
      reload,
      setDesignerStatus: (id, status) => {
        void run(() => adminApi.setDesignerStatus(id, status), '更新接单状态失败');
      },
      approveApplicant: (id) => {
        void run(() => adminApi.approveDesigner(id), '审核通过失败');
      },
      rejectApplicant: (id) => {
        void run(() => adminApi.rejectDesigner(id), '驳回申请失败');
      },
      setWorkStatus: (id, status) => {
        void run(() => adminApi.setWorkStatus(id, status), '更新作品状态失败');
      },
      assignDemand: (id, designerIds) => {
        void run(() => adminApi.recommendDemand(id, designerIds), '推荐设计师失败');
      },
      hireDemand: (id, designerId) => {
        void run(() => adminApi.hireDemand(id, designerId), '确认雇佣失败');
      },
      closeDemand: (id) => {
        void run(() => adminApi.closeDemand(id), '关闭需求单失败');
      },
      toggleNotice: (id) => {
        void run(() => adminApi.toggleNotice(id), '更新公告状态失败');
      },
      addNotice: (notice) => {
        void run(() => adminApi.createNotice(notice), '发布公告失败');
      },
      updateSettings: (patch) => {
        void run(() => adminApi.updateSettings(patch), '保存平台设置失败');
      },
    }),
    [data, loadError, overviewQuery.data, overviewQuery.isLoading, reload, run],
  );

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>;
}

export function useAdmin(): AdminStore {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) throw new Error('useAdmin 必须在 AdminProvider 内使用');
  return ctx;
}
