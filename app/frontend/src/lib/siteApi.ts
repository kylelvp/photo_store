import { client } from './api';
import type { Designer, Work } from '@/data/types';

export interface SiteNotice {
  id: string;
  date: string;
  tag: string;
  title: string;
  body: string;
}

export interface SitePage {
  slug: string;
  title: string;
  summary: string;
  body: string;
  kind: string;
  seoTitle: string;
  seoDescription: string;
  updatedOn: string;
}

export interface DemandPayload {
  shop: string;
  category: string;
  level: string;
  scenes: string[];
  budget: string;
  contact: string;
  brief: string;
}

export interface LeadPayload {
  name: string;
  contact: string;
  company?: string;
  intent?: string;
  message?: string;
  source?: string;
}

export interface ApplicationPayload {
  name: string;
  phone: string;
  city?: string;
  level?: string;
  years?: string;
  categories?: string[];
  portfolio_url?: string;
  expected_salary?: number;
  intro?: string;
}

function readData<T>(response: { data?: unknown } | undefined): T {
  return (response?.data ?? null) as T;
}

function errorMessage(error: unknown, fallback: string): string {
  const candidate = error as {
    data?: { detail?: string };
    message?: string;
    response?: { data?: { detail?: string } };
  };
  return candidate?.data?.detail || candidate?.response?.data?.detail || candidate?.message || fallback;
}

export const siteApi = {
  async designers(): Promise<Designer[]> {
    const response = await client.apiCall.invoke({
      url: '/api/v1/site/designers',
      method: 'GET',
    });
    const payload = readData<{ items: Designer[] }>(response);
    return payload?.items ?? [];
  },

  async works(): Promise<Work[]> {
    const response = await client.apiCall.invoke({
      url: '/api/v1/site/works',
      method: 'GET',
    });
    const payload = readData<{ items: Work[] }>(response);
    return payload?.items ?? [];
  },

  async notices(): Promise<SiteNotice[]> {
    const response = await client.apiCall.invoke({
      url: '/api/v1/site/notices',
      method: 'GET',
    });
    const payload = readData<{ items: SiteNotice[] }>(response);
    return payload?.items ?? [];
  },

  async pages(kind?: string): Promise<SitePage[]> {
    const response = await client.apiCall.invoke({
      url: kind ? `/api/v1/site/pages?kind=${encodeURIComponent(kind)}` : '/api/v1/site/pages',
      method: 'GET',
    });
    const payload = readData<{ items: SitePage[] }>(response);
    return payload?.items ?? [];
  },

  async page(slug: string): Promise<SitePage | null> {
    try {
      const response = await client.apiCall.invoke({
        url: `/api/v1/site/pages/${slug}`,
        method: 'GET',
      });
      return readData<SitePage | null>(response);
    } catch {
      return null;
    }
  },

  async createDemand(payload: DemandPayload): Promise<{ id: string; shop: string; status: string }> {
    try {
      const response = await client.apiCall.invoke({
        url: '/api/v1/site/demands',
        method: 'POST',
        data: payload,
      });
      const data = readData<{ id: string; shop: string; status: string }>(response);
      if (!data?.id) throw new Error('需求已提交，但未收到确认编号，请稍后重试。');
      return data;
    } catch (error) {
      throw new Error(errorMessage(error, '需求提交失败，请稍后重试。'));
    }
  },

  async createLead(payload: LeadPayload): Promise<{ leadNo: string; status: string }> {
    try {
      const response = await client.apiCall.invoke({
        url: '/api/v1/site/leads',
        method: 'POST',
        data: payload,
      });
      const data = readData<{ leadNo: string; status: string }>(response);
      if (!data?.leadNo) throw new Error('信息已提交，但未收到受理编号，请稍后重试。');
      return data;
    } catch (error) {
      throw new Error(errorMessage(error, '提交失败，请稍后重试。'));
    }
  },

  async createApplication(
    payload: ApplicationPayload,
  ): Promise<{ applicationNo: string; status: string }> {
    try {
      const response = await client.apiCall.invoke({
        url: '/api/v1/site/applications',
        method: 'POST',
        data: payload,
      });
      const data = readData<{ applicationNo: string; status: string }>(response);
      if (!data?.applicationNo) throw new Error('申请已提交，但未收到受理编号，请稍后重试。');
      return data;
    } catch (error) {
      throw new Error(errorMessage(error, '提交失败，请稍后重试。'));
    }
  },
};
