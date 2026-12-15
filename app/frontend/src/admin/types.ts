import type { Designer, Work } from '@/data/types';

export type DesignerStatus = 'active' | 'paused' | 'pending';
export type WorkStatus = 'approved' | 'pending' | 'rejected';
export type DemandStatus = 'matching' | 'recommended' | 'hired' | 'closed';

export interface AdminDesigner extends Designer {
  status: DesignerStatus;
  joinedAt: string;
  contact: string;
}

export interface AdminWork extends Work {
  status: WorkStatus;
  submittedAt: string;
}

export interface Demand {
  id: string;
  shop: string;
  category: string;
  level: string;
  scenes: string[];
  budget: string;
  contact: string;
  brief: string;
  createdAt: string;
  status: DemandStatus;
  recommendedIds: string[];
  hiredId?: string;
}

export interface AdminNotice {
  id: string;
  date: string;
  tag: string;
  title: string;
  body: string;
  published: boolean;
}

export interface Activity {
  id: string;
  at: string;
  actor: string;
  text: string;
}

export interface PlatformSettings {
  /** 平台服务费率，单位 % */
  commission: number;
  /** 试用期天数 */
  trialDays: number;
  /** 作品是否免审核直接上展 */
  autoPublishWorks: boolean;
  /** 平台通知接收邮箱 */
  notifyEmail: string;
}

export const DESIGNER_STATUS_LABEL: Record<DesignerStatus, string> = {
  active: '在岗',
  paused: '已暂停',
  pending: '待审核',
};

export const WORK_STATUS_LABEL: Record<WorkStatus, string> = {
  approved: '已上展',
  pending: '待审核',
  rejected: '已驳回',
};

export const DEMAND_STATUS_LABEL: Record<DemandStatus, string> = {
  matching: '待匹配',
  recommended: '已推荐',
  hired: '已雇佣',
  closed: '已关闭',
};
