import { client } from '@/lib/api';
import { adminErrorMessage } from './adminApi';
import type {
  OpsApplication,
  OpsCompany,
  OpsDashboard,
  OpsLead,
  OpsOrder,
  OpsSettlement,
  OpsTicket,
} from './opsTypes';

function readData<T>(response: { data?: unknown } | undefined): T {
  return (response?.data ?? null) as T;
}

async function call<T>(url: string, method: 'GET' | 'POST' | 'PATCH', data?: unknown): Promise<T> {
  try {
    const response = await client.apiCall.invoke({
      url,
      method,
      ...(data === undefined ? {} : { data }),
    });
    return readData<T>(response);
  } catch (error) {
    throw new Error(adminErrorMessage(error, '操作失败，请稍后重试。'));
  }
}

async function list<T>(url: string): Promise<T[]> {
  const payload = await call<{ items: T[] }>(url, 'GET');
  return payload?.items ?? [];
}

export const opsApi = {
  dashboard: () => call<OpsDashboard>('/api/v1/admin/ops/dashboard', 'GET'),

  orders: (status?: string) =>
    list<OpsOrder>(status ? `/api/v1/admin/ops/orders?status=${encodeURIComponent(status)}` : '/api/v1/admin/ops/orders'),

  createOrder: (payload: {
    designer_id: number;
    company: string;
    category?: string;
    level?: string;
    monthly_salary: number;
    commission_rate?: number;
    note?: string;
  }) => call<OpsOrder>('/api/v1/admin/ops/orders', 'POST', payload),

  patchOrder: (id: string, payload: { status: string; note?: string }) =>
    call<OpsOrder>(`/api/v1/admin/ops/orders/${id}`, 'PATCH', payload),

  settlements: () => list<OpsSettlement>('/api/v1/admin/ops/settlements'),

  createSettlement: (payload: { order_id: number; period?: string }) =>
    call<OpsSettlement>('/api/v1/admin/ops/settlements', 'POST', payload),

  patchSettlement: (id: string, payload: { status: string; remark?: string }) =>
    call<OpsSettlement>(`/api/v1/admin/ops/settlements/${id}`, 'PATCH', payload),

  tickets: () => list<OpsTicket>('/api/v1/admin/ops/tickets'),

  patchTicket: (id: string, payload: { status: string; resolved_note?: string }) =>
    call<OpsTicket>(`/api/v1/admin/ops/tickets/${id}`, 'PATCH', payload),

  leads: () => list<OpsLead>('/api/v1/admin/ops/leads'),

  patchLead: (id: string, payload: { status: string; owner?: string }) =>
    call<OpsLead>(`/api/v1/admin/ops/leads/${id}`, 'PATCH', payload),

  applications: () => list<OpsApplication>('/api/v1/admin/ops/applications'),

  reviewApplication: (id: string, action: 'approve' | 'reject') =>
    call<OpsApplication>(`/api/v1/admin/ops/applications/${id}`, 'PATCH', { action }),

  companies: () => list<OpsCompany>('/api/v1/admin/ops/companies'),
};
