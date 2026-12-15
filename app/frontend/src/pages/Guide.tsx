import { Link } from 'react-router-dom';
import { ShieldCheck, Timer, Wallet, FileCheck2 } from 'lucide-react';
import { LEVELS } from '@/data/taxonomy';

const SECTIONS = [
  {
    icon: FileCheck2,
    title: '选人面试',
    desc: '先看作品集、类目经验与历史评价，确认风格是否匹配。确认意向后可发起一次免费沟通，对方通常 2 小时内回复。',
  },
  {
    icon: ShieldCheck,
    title: '在线雇佣',
    desc: '按月建立雇佣关系，需求范围、交付节奏与报价都记录在平台内。出现分歧时以这些记录为准，平台可介入判定。',
  },
  {
    icon: Timer,
    title: '三天试用',
    desc: '设计师上岗后 3 天内，如风格或配合度不合适，可无成本申请更换，已产生的薪资由平台退回。',
  },
  {
    icon: Wallet,
    title: '薪资托管与发放',
    desc: '雇主按月将薪资托管至平台，平台在每月结算日发放给设计师，避免预付款风险与拖欠纠纷。',
  },
];

const RULES = [
  { title: '工作标准', desc: '每日响应时间、改稿轮次与交付格式的默认约定。' },
  { title: '设计标准', desc: '主图、详情页、活动页的基础版式与尺寸规范。' },
  { title: '投诉规则', desc: '受理范围、举证材料与处理时限。' },
  { title: '解雇与暂停', desc: '双方可终止合作的情形与结算方式。' },
];

const BANDS = [
  { price: '3,000 – 4,500', desc: '套版改图、日常上新主图，需要明确规范' },
  { price: '4,500 – 5,500', desc: '独立完成详情页与主图，能读运营需求' },
  { price: '5,500 – 7,000', desc: '承接活动页与整店视觉，有类目经验' },
  { price: '7,000 – 9,000', desc: '把控品牌调性，沉淀可复用组件库' },
  { price: '9,000 起', desc: '制定视觉方案，可带小组完成大促出图' },
];

export default function Guide() {
  return (
    <>
      <div className="border-b border-line bg-surface-2">
        <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
          <div className="label-xs">How we work</div>
          <h1 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-ink md:text-[38px]">
            雇佣指南
          </h1>
          <p className="mt-2.5 max-w-[600px] text-[13px] leading-relaxed text-muted md:text-[14px]">
            从选人到发薪，四个环节都有明确约定。先弄清流程，再谈具体需求。
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
        <div className="grid gap-5 sm:grid-cols-2">
          {SECTIONS.map((s, i) => (
            <div key={s.title} className="rounded-[10px] border border-line bg-surface p-6">
              <div className="flex items-center justify-between">
                <s.icon className="h-5 w-5 text-brand" strokeWidth={1.5} />
                <span className="font-num text-[12px] text-muted">0{i + 1}</span>
              </div>
              <h2 className="mt-4 font-serif text-[19px] font-semibold text-ink">{s.title}</h2>
              <p className="mt-2.5 text-[13px] leading-[1.85] text-ink-soft">{s.desc}</p>
            </div>
          ))}
        </div>

        <section className="mt-14">
          <h2 className="font-serif text-[24px] font-bold text-ink">职级与薪资标准</h2>
          <p className="mt-2 max-w-[560px] text-[13px] leading-relaxed text-muted">
            职级由作品质量与从业年限共同评定，价格区间为平台统计的市场参考价，非强制报价。
          </p>
          <div className="mt-6 overflow-hidden rounded-[10px] border border-line bg-surface">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line bg-surface-2 text-[11px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-5 py-3 font-medium">职级</th>
                  <th className="px-5 py-3 font-medium">月薪参考</th>
                  <th className="hidden px-5 py-3 font-medium sm:table-cell">典型交付</th>
                </tr>
              </thead>
              <tbody>
                {LEVELS.map((level, i) => (
                  <tr key={level} className="border-b border-line last:border-b-0">
                    <td className="px-5 py-4 text-[14px] font-medium text-ink">{level}</td>
                    <td className="font-num px-5 py-4 text-[14px] text-brand">{BANDS[i].price}</td>
                    <td className="hidden px-5 py-4 text-[13px] text-ink-soft sm:table-cell">
                      {BANDS[i].desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-serif text-[24px] font-bold text-ink">平台规则</h2>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {RULES.map((r) => (
              <div key={r.title} className="rounded-md border border-line bg-surface px-5 py-4">
                <div className="text-[14px] font-medium text-ink">{r.title}</div>
                <p className="mt-1 text-[12px] leading-relaxed text-muted">{r.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-14 flex flex-col gap-4 rounded-[10px] bg-ink px-7 py-9 text-paper sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-[22px] font-bold">看明白了，直接开始</h2>
            <p className="mt-1.5 text-[13px] text-paper/60">先浏览可接单的设计师，或直接发布需求。</p>
          </div>
          <div className="flex gap-2.5">
            <Link
              to="/designers"
              className="flex h-10 items-center rounded-md bg-brand px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#bf3823]"
            >
              浏览设计师
            </Link>
            <Link
              to="/publish"
              className="flex h-10 items-center rounded-md border border-paper/25 px-5 text-[13px] font-medium text-paper transition-colors hover:bg-paper/10"
            >
              发布需求
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
