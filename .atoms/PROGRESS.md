---
last_updated: 2026-12-15T04:02:42Z
---

# Requirements & Progress

## Requirements Overview

对标 93soho.com（嗖猴网）做一个电商视觉设计人才按月中介/雇佣平台。用户先要求先分析原站、列出理解与不确定点再提问；未在期限内回复，遂按默认方向推进：同行业对标、现代化改版、首版可点前台 + 演示数据。

## User Stories

- 雇主按类目/职级/年限/性别/月薪筛选设计师，查看详情与作品后发起沟通或发布需求
- 雇主按类型/类目筛选作品，查看作品详情与作者并直达雇佣
- 访问者通过首页了解平台机制、类目、职级薪资与雇佣流程

## Task Breakdown
| ID | Task | Assignee | Status | Deps |
|----|------|----------|--------|------|
| 1 | 原站结构分析（首页/招聘美工/设计作品） | Alex | done | - |
| 2 | 设计规范 DESIGN.md 与设计令牌 | Alex | done | 1 |
| 3 | 素材生成（10 作品封面 + 8 头像） | Alex | done | 2 |
| 4 | 数据层与类型契约 | Alex | done | 2 |
| 5 | 站点框架与通用组件 | Alex | done | 4 |
| 6 | 首页 | Alex | done | 5 |
| 7 | 设计师列表与详情 | Alex | done | 5 |
| 8 | 作品列表与详情 | Alex | done | 5 |
| 9 | 发布需求/指南/公告/登录 | Alex | done | 5 |
| 10 | lint + build 校验 | Alex | done | 6-9 |
| 11 | UI 渲染检查 | Alex | done | 10 |
| 12 | 后台管理平台：数据契约与状态层（AdminProvider） | Alex | done | 10 |
| 13 | 后台框架（深色侧栏 + 吸顶条 + 角标） | Alex | done | 12 |
| 14 | 概览仪表盘（统计卡/待处理/类目供给/操作留痕） | Alex | done | 13 |
| 15 | 设计师管理（审核入驻 + 暂停/恢复接单） | Alex | done | 13 |
| 16 | 作品审核（通过/驳回 + 前台预览） | Alex | done | 13 |
| 17 | 需求单匹配（候选排序 + 多选推荐 + 关闭） | Alex | done | 13 |
| 18 | 公告管理与平台设置 | Alex | done | 13 |
| 19 | 前后台互通入口 + lint/build 校验 | Alex | done | 14-18 |
| 20 | 修复登录无反应：新增 AuthProvider（本地会话持久化/注册/登录/退出）+ 页头登录态 | Alex | done | 19 |
| 21 | FuncSea 后端接入：backend-only 模板 + 数据库/OIDC/OSS 资源初始化 | Alex | done | 20 |
| 22 | 建表 designers/works/demands/notices/platform_settings/activity_logs/admin_members 并导入首批真实数据 | Alex | done | 21 |
| 23 | 后端接口：公开站点 /api/v1/site/*（含需求真实落库）+ 运营后台 /api/v1/admin/*（服务端鉴权） | Alex | done | 22 |
| 24 | 前端改造：SiteDataProvider + siteApi 读取真实数据，Publish 提交真实入库 | Alex | done | 23 |
| 25 | 后台改造：AdminProvider 接真实接口、AdminGate 权限门、首位管理员认领 | Alex | done | 24 |
| 26 | 校验：tsc + lint + build 通过；接口实测（works 7/designers 7/notices 2，未授权 401，需求落库） | Alex | done | 25 |

## Progress Log
- 2026-12-14 完成原站三页结构分析，确认双边市场 + 按月雇佣 + 筛选浏览三条主线
- 2026-12-14 完成 DESIGN.md（暖白纸面/近黑首屏/朱红强调），生成 18 张素材
- 2026-12-14 完成 9 个页面与 URL 驱动的筛选，lint 与 build 均通过
- 2026-12-14 修复 tailwind.config.ts 未注册 paper/ink/line/surface/brand 令牌导致深色首屏与朱红强调未生效；重启 dev server 后确认样式已加载
- 2026-12-14 用户要求在无参考站前提下设计后台管理平台，新建 /admin 控制台（概览/设计师/作品审核/需求单/公告/平台设置），复用前台设计语言但提高信息密度
- 2026-12-14 后台接入 AdminProvider 全局状态，审核、推荐、公告发布等操作均真实改变页面数据并写入操作留痕；lint 与 build 通过
- 2026-12-14 用户反馈前台登录点击无反应：原因是 Login.tsx 的 submit 仅做格式校验后直接 return，未写入会话也未跳转。已新增 AuthProvider（localStorage 持久化会话 + 注册/登录/退出 + 演示账号），登录成功跳转并让页头显示用户名下拉菜单；lint 与 build 通过
- 2026-12-15 用户指出「拿着 Demo 没真正的东西谈什么合作」：接入 FuncSea 后端（backend-only），建 7 张表并导入首批真实数据；新增 /api/v1/site/* 与 /api/v1/admin/*，需求单真实落库；前端与后台全部改为真实接口，账号切换为平台统一 OIDC 登录，后台加服务端鉴权门 + 首位管理员认领；tsc/lint/build 通过，接口实测通过
- 2026-12-15 企业级改版第一轮：新建 8 张运营表（orders/settlements/support_tickets/companies/applications/leads/cms_pages 等），新增 admin_ops.py 运营接口；前台补齐关于/定价/流程/FAQ/联系/隐私/条款/入驻/案例中心等页面并全部读取 CMS 与真实接口；重做首页、页头、页脚；SEO 落地（lang=zh-CN、唯一 title/description/canonical、OG/Twitter、JSON-LD Organization/FAQPage/Breadcrumb、favicon、robots、sitemap 域名）；后台新增订单/结算/工单/线索/入驻审核 5 个模块并接入看板指标
- 2026-12-15 校验：tsc + lint + build 通过；实测 /site/pages、/site/pages?kind=faq、POST /site/leads、POST /site/applications 均正常返回业务编号，未授权 /admin/ops/dashboard 返回 401，测试数据已清理
- 2026-12-15 交付《巧匠·企业级运营与 SEO 手册》PDF（assets/documents/）

