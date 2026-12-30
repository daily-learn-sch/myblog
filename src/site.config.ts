export const SITE = {
  title: 'XHX Blog',
  shortName: 'XHX',
  tagline: '把硬核踩坑，写成能直接跑通的交互式蓝图',
  description:
    'Java 后端与 AI 工程化实战博客：涵盖 Claude 稳定专线与静态住宅 IP、代理网络基建、Apple Silicon 本地大模型与独立站全栈自动化。',
  url: 'https://blog.xiaohaixiong.com',
  lang: 'zh-CN',
  author: {
    name: '小海',
    handle: 'daily-learn-sch',
    role: 'Java 开发者 · AI 工程化 · 独立建站实践',
    bio: '长期扎根一线工程实战，专注把折腾过的 VPN/代理基建、Claude 稳定连接、本地大模型与全栈自动化部署写成“一次看明白、复制粘贴就能跑通”的长教程。',
    github: 'https://github.com/daily-learn-sch',
    repo: 'https://github.com/daily-learn-sch/myblog',
  },
  analytics: {
    scriptSrc: 'https://monitor.xiaohaixiong.com/t.js',
    siteId: 'blog',
  },
  publicProjects: [
    {
      name: '英语精听 & 跟读训练',
      domain: 'learn.xiaohaixiong.com',
      url: 'https://learn.xiaohaixiong.com/',
      status: '在线运行',
      desc: '自研每日英语精听与影子跟读练习站，搭配定时任务 + Cloudflare R2 全自动更新。',
    },
  ],
  privateGuides: [
    {
      slug: 'vacation-49d-2027',
      url: '/guides/vacation-49d-2027.html',
      title: '🔒 49 天静默跃迁作战总图（需密码访问）',
      shortTitle: '🔒 49 天静默跃迁总图（加密）',
      description: '端到端 AES-256-GCM 加密的个人阶段规划与验收手册，正文仅在你的浏览器内存中解密展示。',
      category: '私密文档',
      series: '私密手册',
      tags: ['假期', '规划', '计划', '49天', '50天', '静默跃迁', '作战总图', '2027', '英语', '交易', '读书', '验收', '加密', '私密文档'],
      date: '2026-12-29',
      readMin: 12,
    },
    {
      slug: 'hk-2026-guide',
      url: '/guides/hk-2026-guide.html',
      title: '🔒 2026 赴港实战手册（需密码访问）',
      shortTitle: '🔒 2026 赴港实战手册（加密）',
      description: '端到端 AES-256-GCM 加密的独立交互手册，正文仅在你的浏览器内存中解密展示。',
      category: '私密文档',
      series: '私密手册',
      tags: ['香港', '赴港', '香港行', 'hk', '加密', '私密文档'],
      date: '2026-12-20',
      readMin: 15,
    },
  ],
  seriesTracks: [
    {
      name: 'Claude 稳定专线体系',
      trackNo: 'TRACK 01',
      desc: 'WireGuard → 静态住宅 IP → API 备用线 → 桌面白屏排障 → 多账号无损切，一条龙打通。',
      category: 'Claude & AI 实战',
    },
    {
      name: '本地 AI 与开发提效',
      trackNo: 'TRACK 02',
      desc: 'Apple Silicon 本地 LLM 部署、六大代理网络工具原理科普与 IdeaVim 高效配置体检。',
      category: '本地 AI 与效率',
    },
    {
      name: '独立站全栈基建',
      trackNo: 'TRACK 03',
      desc: 'MySQL 平滑切入 Supabase/PostgreSQL，以及定时任务 + Cloudflare R2 无人值守发布。',
      category: '全栈与自动化',
    },
  ],
  // Giscus config: fill categoryId once GitHub Discussions + Giscus App are enabled on daily-learn-sch/myblog
  giscus: {
    repo: 'daily-learn-sch/myblog',
    repoId: 'R_kgDOVFlbNw',
    category: 'General',
    categoryId: '',
  },
} as const;
