export type OrderStatus = 'pending' | 'trial' | 'active' | 'finished' | 'cancelled';
export type SettlementStatus = 'pending' | 'paid' | 'failed';
export type TicketStatus = 'open' | 'processing' | 'resolved' | 'closed';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'closed';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface OpsOrder {
  id: string;
  orderNo: string;
  designerId: string;
  designerName: string;
  company: string;
  category: string;
  level: string;
  monthlySalary: number;
  commissionRate: number;
  status: OrderStatus;
  startedOn: string;
  trialEndsOn: string;
  closedOn: string;
  note: string;
}

export interface OpsSettlement {
  id: string;
  settlementNo: string;
  orderId: string;
  orderNo: string;
  period: string;
  grossAmount: number;
  commissionAmount: number;
  netAmount: number;
  status: SettlementStatus;
  paidOn: string;
  remark: string;
}

export interface OpsTicket {
  id: string;
  ticketNo: string;
  orderNo: string;
  company: string;
  contact: string;
  category: string;
  subject: string;
  detail: string;
  status: TicketStatus;
  priority: string;
  handler: string;
  resolvedNote: string;
  openedAt: string;
}

export interface OpsLead {
  id: string;
  leadNo: string;
  name: string;
  contact: string;
  company: string;
  intent: string;
  message: string;
  source: string;
  status: LeadStatus;
  owner: string;
  createdOn: string;
}

export interface OpsApplication {
  id: string;
  applicationNo: string;
  name: string;
  phone: string;
  city: string;
  level: string;
  years: string;
  categories: string[];
  portfolioUrl: string;
  expectedSalary: number;
  intro: string;
  status: ApplicationStatus;
  reviewer: string;
  reviewedOn: string;
  submittedOn: string;
}

export interface OpsCompany {
  id: string;
  name: string;
  industry: string;
  contactName: string;
  contactPhone: string;
  city: string;
  scale: string;
  status: string;
  firstSeenOn: string;
}

export interface OpsDashboard {
  activeDesigners: number;
  pendingDesigners: number;
  activeOrders: number;
  openTickets: number;
  newLeads: number;
  pendingApplications: number;
  unmatchedDemands: number;
  approvedWorks: number;
  paidGmv: number;
  paidCommission: number;
  pendingPayout: number;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: '待开始',
  trial: '试用中',
  active: '在岗',
  finished: '已完结',
  cancelled: '已终止',
};

export const SETTLEMENT_STATUS_LABEL: Record<SettlementStatus, string> = {
  pending: '待发放',
  paid: '已发放',
  failed: '发放失败',
};

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  open: '待处理',
  processing: '处理中',
  resolved: '已解决',
  closed: '已关闭',
};

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  new: '新线索',
  contacted: '已联系',
  qualified: '已确认意向',
  closed: '已关闭',
};

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已驳回',
};
