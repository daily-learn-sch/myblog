import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

export default withMermaid(defineConfig({
  base: '/',
  title: "小海的技术笔记",
  description: "Java 开发者的实战教程：VPN、云服务、自动化",
  lang: 'zh-CN',
  head: [
    ['script', { defer: '', src: 'https://monitor.xiaohaixiong.com/t.js', 'data-site': 'blog' }],
  ],
  srcExclude: ['public/**'],
  ignoreDeadLinks: [/^http:\/\/localhost/, /^\/guides\//],
  themeConfig: {    nav: [
      { text: '首页', link: '/' },
      { text: '教程', link: '/tutorials/' },
      { text: '关于', link: '/about' },
    ],
    sidebar: {
      '/tutorials/': [
        {
          text: '实战教程',
          items: [
            { text: '个人网站全自动发布：GitHub + R2', link: '/tutorials/ailearn-auto-publish' },
            { text: 'Claude 专线全记录：WireGuard → VLESS → Tailscale', link: '/tutorials/claude-wireguard-vpn' },
            { text: 'IdeaVim 配置与快速上手', link: '/tutorials/ideavim-setup-guide' },
            { text: 'VPN / 代理工具科普：六个工具一次讲清', link: '/tutorials/vpn-tools-guide' },
            { text: 'Mac 本地大模型搭建（Ollama + Open WebUI）', link: '/tutorials/ollama-openwebui-setup-guide' },
            { text: 'Supabase 与 PostgreSQL 入门（MySQL 用户版）', link: '/tutorials/supabase-postgresql-mysql-guide' },
            { text: '从 0 到 1，给自己搭一套 Claude API 中转（备用线）', link: '/tutorials/claude-api-relay-guide' },
            { text: 'Claude 多账号切换且不丢会话（Desktop / Code）', link: '/tutorials/claude-multi-account-switch' },
            { text: 'Claude 桌面版 Try again：两轮根因、诊断与改法', link: '/tutorials/claude-desktop-try-again' },
            { text: '从零把 Claude 接到美国静态住宅 IP', link: '/tutorials/residential-proxy-vps-relay' },
            { text: 'AdsPower 住宅出口 IP 变 ---：排障与验收', link: '/tutorials/adspower-resip-proxy-debug' },
            { text: '🔒 2026 赴港实战手册（加密）', link: '/guides/hk-2026-guide.html', target: '_blank' },
          ],
        },
      ],
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/daily-learn-sch' },
    ],
    footer: {
      copyright: 'Copyright © 2026 小海',
    },
    search: { provider: 'local' },
  },
  mermaid: {
    theme: 'base',
    htmlLabels: false,
    flowchart: {
      useMaxWidth: true,
      curve: 'basis',
    },
  },
}))
