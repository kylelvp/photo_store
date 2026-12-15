import type { DesignerLevel, WorkType } from './types';

export const CATEGORIES = [
  '服装鞋包',
  '母婴玩具',
  '精品鞋包',
  '生活百货',
  '3C数码',
  '家电办公',
  '化妆美容',
  '家具家纺',
  '珠宝手表',
  '食品保健',
  '汽车配件',
  '运动户外',
] as const;

export const LEVELS: DesignerLevel[] = [
  '初级设计师',
  '中级设计师',
  '高级设计师',
  '资深设计师',
  '专家设计师',
];

export const YEARS = ['0.3-1年', '1-2年', '2-3年', '3-5年', '5年以上'];

export const WORK_TYPES: WorkType[] = ['详情页', '主图', 'Banner', '首页装修', '海报', '包装'];

export const SKILLS = [
  '电商美工',
  '网页设计师',
  '平面设计师',
  'UI设计师',
  '动漫设计师',
  '包装设计师',
  '摄影后期',
  '三维建模',
];

export const POPULAR_KEYWORDS = ['淘宝美工', '详情页', '主图', '直通车', '女装', '食品', '京东'];

export const SALARY_RANGE = { min: 3000, max: 12000, step: 500 };

/** 月薪区间筛选档位 */
export const SALARY_BUCKETS = [
  { id: 'all', label: '不限', min: 0, max: Infinity },
  { id: 'b1', label: '4000 以下', min: 0, max: 4000 },
  { id: 'b2', label: '4000 - 5500', min: 4000, max: 5500 },
  { id: 'b3', label: '5500 - 7000', min: 5500, max: 7000 },
  { id: 'b4', label: '7000 以上', min: 7000, max: Infinity },
] as const;

export const CITIES = ['杭州', '广州', '义乌', '深圳', '上海', '成都'];

export const HOT_TAGS = [
  '详情页设计师',
  '爆款设计师',
  '店铺装修',
  '直通车图',
  '产品精修',
  'LOGO设计师',
  '海报设计师',
  '主图视频',
];
