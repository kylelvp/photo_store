---
last_updated: 2026-12-15
---

# 架构设计

## 概览

「巧匠」——电商视觉设计人才按月雇佣双边市场平台。前台为品牌站点与筛选/表单入口，
后台为运营控制台，全部数据由 Atoms Cloud（FuncSea）后端提供，接口走 `/api/v1`。

技术栈：前端 Vite + React 18 + TypeScript + shadcn/ui + Tailwind CSS + React Router v6
+ TanStack Query；后端 FastAPI + SQLAlchemy(async) + PostgreSQL，服务端鉴权。

## 目录结构

```
app/frontend/
  index.html                     唯一 title/description/OG/Twitter，lang=zh-CN
  public/favicon.svg             站点图标
  public/robots.txt              放行前台，禁止 /admin、/auth、/login
  src/
    App.tsx                      路由表（SiteLayout 12 页 + /admin 11 页）
    components/
      layout/                     SiteHeader（分组导航）/ SiteFooter / SiteLayout
      content/ContentPage.tsx     CMS 内容页统一壳（about/pricing/process/privacy/terms）
      seo/JsonLd.tsx              Organization / BreadcrumbList / FAQPage 注入
      cards/ filters/ common/     DesignerCard、WorkCard、筛选控件、SmartImage 等
      admin/                      AdminLayout（侧栏+角标）、AdminGate、AdminUI
    lib/
      siteApi.ts                  公开接口：designers/works/notices/pages/demands/leads/applications
      useSiteData.tsx             React Query 站点数据（designers/works + map）
      useCmsPage.ts               useCmsPage / useFaqPages / parseBody / parseFaq
      usePageMeta.ts              每页 title、description、canonical、OG
      format.ts taxonomies etc.
    admin/
      adminApi.ts                 后台基础接口（whoami/claim/overview/审核/推荐/公告/设置）
      opsApi.ts                   运营接口（dashboard/orders/settlements/tickets/leads/applications）
      opsTypes.ts                 运营实体类型与状态中文标签
      AdminStore.tsx              React Query 后台状态
    pages/                        前台 12 页 + pages/admin/ 11 页

app/backend/
  routers/site.py                 公开接口 + 三类线索落库（需求/线索/申请）
  routers/admin_console.py        后台基础运营接口
  routers/admin_access.py         后台身份查询与首位管理员认领
  routers/admin_ops.py            运营接口（订单/结算/工单/线索/入驻/看板）
  dependencies/admin.py           get_admin_user（role=admin 或白名单）
```

## 数据模型（14 张业务表）

| 表 | 作用 |
| --- | --- |
| designers | 设计师档案（类目、职级、薪资、可接单状态、评分） |
| works | 作品（类型、类目、标签、作者、审核状态） |
| demands | 雇主需求单（类目、职级、预算、匹配状态、推荐集合） |
| notices | 网站公告 |
| cms_pages | 内容页与 FAQ（slug、kind、body、SEO 字段、发布状态） |
| platform_settings | 平台服务费率、试用天数、作品免审、通知邮箱 |
| activity_logs | 运营动作留痕 |
| admin_members | 后台白名单（首位管理员认领后写入） |
| orders | 雇佣订单（设计师、雇主、月薪、费率、试用/在岗/完结） |
| settlements | 结算单（账期、应发、佣金、实发、发放状态） |
| support_tickets | 服务工单（订单、类别、优先级、处理人、结论） |
| companies | 企业客户档案 |
| applications | 设计师入驻申请（职级、类目、作品集、审核状态） |
| leads | 咨询线索（意向、来源、跟进状态、负责人） |

## 接口分层

- 公开（无鉴权）：`GET /site/designers|works|notices|pages|settings`，
  `POST /site/demands|leads|applications`（返回可追踪业务编号，写 activity_logs）。
- 后台（`get_admin_user` 依赖）：`/admin/overview`、审核与推荐、公告与设置。
- 运营（`get_admin_user` 依赖）：`/admin/ops/*` 订单、结算、工单、线索、入驻、看板。
- 身份：`/admin/access/whoami`、`/admin/access/claim`（白名单为空时允许首位管理员开通）。

## 关键决策

| 决策 | 理由 |
| --- | --- |
| 数据全部下沉到服务端，前端不做本地模拟 | 用户明确要求「真正运营的网站」，线索必须可追踪 |
| 内容页（关于/定价/条款/FAQ）存 cms_pages | 运营可改文案而不发版，FAQ 同时产出 FAQPage 结构化数据 |
| 后台权限双通道（平台 admin 或白名单） | 复用平台统一身份，避免第二套账号体系 |
| 站点数据用 React Query 统一缓存 | 卡片组件自行取 designerMap，避免层层传 props |
| 筛选态放 URL | 列表页可分享、可回退，便于 SEO 落地页 |
| 三类线索统一生成业务编号 | 客服可用编号定位，避免「记不住是谁」的跟进断点 |

## 边界与后续

- 支付未接入：当前结算为运营手工确认发放，接入支付需新增支付网关与对账。
- 邮件与定时任务：平台网关能力可用，启用前需确认发件域名。
- 站内消息中心与文件上传（作品原图）未实现。
