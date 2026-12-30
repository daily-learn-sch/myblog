# XHX Blog (`blog.xiaohaixiong.com`)

基于 **Astro 5 + Tailwind CSS v4 + TypeScript + Pagefind + beautiful-mermaid** 构建的 Flagship 独立技术博客，部署在 GitHub Pages。

## 核心特性

- **零前端 Mermaid 开销**：构建期通过 `beautiful-mermaid` 将所有流程图预渲染为自适应主题的纯 SVG，支持点击全屏精览与缩放。
- **多皮肤主题工坊**：内置「星云微光 Spotlight / 极光玻璃 Aurora Pro / 刊物纸墨 Editorial」3 套视觉皮肤 + 亮/暗切换 + `0–360°` 色相实时滑块。
- **交互式长文阅读器**：滚动变形灵动岛阅读栏 + 实时进度环 + 专注阅读模式 + 自动识别代码块 `<占位符>` 生成实时参数演练栏 + Shiki 双主题代码卡一键复制。
- **全局命令面板 (`⌘K` / `/`)**：融合即时标题索引、Pagefind 中文全文检索与快捷主题命令。
- **严守 URL 不变红线**：`docs/tutorials/*.md` 文件名与 `/tutorials/<slug>`（含 `.html`）路由 100% 兼容，每次 `docs:build` 自动执行 `scripts/check-urls.mjs` 回归校验。

## 常用命令

```bash
npm ci                 # 安装依赖
npm run docs:dev       # 本地热更新开发
npm run docs:build     # Astro 构建 + Pagefind 索引 + URL/质量回归校验（推 main 前必跑）
npm run docs:preview   # 预览构建产物
```

## 发一篇新教程（只需一步）

在 `docs/tutorials/` 新建 `<slug>.md` 并写好 Frontmatter（首页、教程库、专题路线、RSS、Sitemap、全文搜索自动更新，无需手工改导航）：

```yaml
---
title: "完整标题"
shortTitle: "列表短标题（可选）"
description: "一句话摘要，用于列表卡片与 SEO description"
date: 2026-12-23
updated: 2026-12-23
category: "Claude & AI 实战" # 可选: Claude & AI 实战 | 网络与代理基建 | 本地 AI 与效率 | 全栈与自动化
series: "Claude 稳定专线体系"
seriesOrder: 7
tags: ["Claude", "实战"]
difficulty: "实战部署"
featured: false
---
```

## 更新独立加密手册（明文绝不入库）

```bash
GUIDE_PASSWORD="你的密码" npm run encrypt:guide -- \
  "/Users/xiaohaixiong/Learn/Coding/document/2026年底合肥赴港自由基建实战攻略.html" \
  "docs/public/guides/hk-2026-guide.html"
```
