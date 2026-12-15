export type DesignerLevel =
  | '初级设计师'
  | '中级设计师'
  | '高级设计师'
  | '资深设计师'
  | '专家设计师';

export type WorkType = '详情页' | '主图' | 'Banner' | '首页装修' | '海报' | '包装';

export interface Designer {
  id: string;
  name: string;
  avatar: string;
  /** 元 / 月 */
  salary: number;
  level: DesignerLevel;
  years: string;
  gender: '男' | '女';
  age: number;
  city: string;
  education: string;
  skills: string[];
  categories: string[];
  advantage: string;
  available: boolean;
  rating: number;
  orders: number;
  workIds: string[];
}

export interface Work {
  id: string;
  title: string;
  cover: string;
  type: WorkType;
  categories: string[];
  tags: string[];
  authorId: string;
  views: number;
  likes: number;
  /** ISO 日期，仅日期部分 */
  publishedAt: string;
  intro: string;
}
