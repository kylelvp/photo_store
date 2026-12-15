import { client } from '@/lib/api';
import type {
  Activity,
  AdminDesigner,
  AdminNotice,
  AdminWork,
  Demand,
  PlatformSettings,
} from '@/admin/types';

export interface AdminOverview {
  designers: AdminDesigner[];
  works: AdminWork[];
  demands: Demand[];
  notices: AdminNotice[];
  activities: Activity[];
  settings: PlatformSettings;
  viewer: { name: string; email: string };
}

function readData<T>(response: { data?: unknown } | undefined): T {
  return (response?.data ?? null) as T;
}

export function adminErrorMessage(error: unknown, fallback: string): string {
  const candidate = error as {
    data?: { detail?: string };
    message?: string;
    response?: { data?: { detail?: string } };
  };
  return candidate?.data?.detail || candidate?.response?.data?.detail || candidate?.message || fallback;
}

async function call<T>(url: string, method: 'GET' | 'POST' | 'PATCH', data?: unknown): Promise<T> {
  const response = await client.apiCall.invoke({ url, method, ...(data === undefined ? {} : { data }) });
  return readData<T>(response);
}

export const adminApi = {
  whoami: () =>
    call<{ is_admin: boolean; can_claim: boolean; name: string; email: string }>(
      '/api/v1/admin/access/whoami',
      'GET',
    ),

  claim: () =>
    call<{ is_admin: boolean; can_claim: boolean }>('/api/v1/admin/access/claim', 'POST'),

  overview: () => call<AdminOverview>('/api/v1/admin/overview', 'GET'),

  setDesignerStatus: (id: string, status: string) =>
    call<AdminDesigner>(`/api/v1/admin/designers/${id}`, 'PATCH', { status }),

  approveDesigner: (id: string) => call<AdminDesigner>(`/api/v1/admin/designers/${id}/approve`, 'POST'),

  rejectDesigner: (id: string) => call<{ id: string; deleted: boolean }>(`/api/v1/admin/designers/${id}/reject`, 'POST'),

  setWorkStatus: (id: string, status: string) =>
    call<AdminWork>(`/api/v1/admin/works/${id}`, 'PATCH', { status }),

  recommendDemand: (id: string, designerIds: string[]) =>
    call<Demand>(`/api/v1/admin/demands/${id}/recommend`, 'PATCH', {
      designer_ids: designerIds.map((value) => Number(value)).filter((value) => Number.isFinite(value)),
    }),

  hireDemand: (id: string, designerId: string) =>
    call<Demand>(`/api/v1/admin/demands/${id}/hire`, 'PATCH', {
      designer_id: Number(designerId),
    }),

  closeDemand: (id: string) => call<Demand>(`/api/v1/admin/demands/${id}/close`, 'PATCH'),

  createNotice: (notice: Omit<AdminNotice, 'id'>) =>
    call<AdminNotice>('/api/v1/admin/notices', 'POST', notice),

  toggleNotice: (id: string) => call<AdminNotice>(`/api/v1/admin/notices/${id}/publish`, 'PATCH'),

  updateSettings: (patch: Partial<PlatformSettings>) =>
    call<PlatformSettings>('/api/v1/admin/settings', 'PATCH', {
      ...(patch.commission === undefined ? {} : { commission: patch.commission }),
      ...(patch.trialDays === undefined ? {} : { trial_days: patch.trialDays }),
      ...(patch.autoPublishWorks === undefined ? {} : { auto_publish_works: patch.autoPublishWorks }),
      ...(patch.notifyEmail === undefined ? {} : { notify_email: patch.notifyEmail }),
    }),
};
