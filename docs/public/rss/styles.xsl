<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes" />
  <xsl:template match="/">
    <html xmlns="http://www.w3.org/1999/xhtml" lang="zh-CN">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <title><xsl:value-of select="/rss/channel/title" /> · RSS 订阅源</title>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <style>
          :root {
            --bg: #f8f9fc;
            --card: #ffffff;
            --surface-2: #f1f5f9;
            --ink: #0c1220;
            --muted: #4b5568;
            --subtle: #64748b;
            --line: rgba(15, 23, 42, 0.09);
            --accent: #2563eb;
            --accent-2: #7c3aed;
            --accent-soft: rgba(37, 99, 235, 0.1);
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --bg: #07090f;
              --card: #0f131e;
              --surface-2: rgba(255, 255, 255, 0.05);
              --ink: #f5f7fc;
              --muted: #9aa5bb;
              --subtle: #737f98;
              --line: rgba(255, 255, 255, 0.1);
              --accent: #60a5fa;
              --accent-2: #a78bfa;
              --accent-soft: rgba(96, 165, 250, 0.14);
            }
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            background: var(--bg);
            color: var(--ink);
            font: 15px/1.65 -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif;
            -webkit-font-smoothing: antialiased;
          }
          .wrap {
            max-width: 820px;
            margin: 0 auto;
            padding: 28px 18px 64px;
          }
          .top-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 22px;
          }
          .brand {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            text-decoration: none;
            color: var(--ink);
            font-weight: 700;
            font-size: 15px;
          }
          .logo {
            width: 28px;
            height: 28px;
            border-radius: 8px;
            background: linear-gradient(135deg, var(--accent), var(--accent-2));
            color: #fff;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            font-weight: 800;
          }
          .back-link {
            text-decoration: none;
            color: var(--accent);
            font-size: 13px;
            font-weight: 600;
          }
          .back-link:hover { text-decoration: underline; }
          .hero {
            background: var(--card);
            border: 1px solid var(--line);
            border-radius: 16px;
            padding: 24px;
            margin-bottom: 24px;
          }
          .badge {
            display: inline-block;
            font-size: 12px;
            font-weight: 600;
            padding: 3px 10px;
            border-radius: 999px;
            background: var(--accent-soft);
            color: var(--accent);
            margin-bottom: 10px;
          }
          h1 {
            margin: 0 0 8px;
            font-size: 22px;
            line-height: 1.3;
          }
          .desc {
            margin: 0 0 16px;
            font-size: 14px;
            color: var(--muted);
          }
          .feed-box {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px;
            padding: 10px 12px;
            border-radius: 12px;
            background: var(--surface-2);
            border: 1px solid var(--line);
          }
          .feed-url {
            flex: 1;
            min-width: 200px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 13px;
            color: var(--ink);
            word-break: break-all;
          }
          .copy-btn {
            border: 0;
            border-radius: 9px;
            padding: 8px 14px;
            background: linear-gradient(135deg, var(--accent), var(--accent-2));
            color: #fff;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
          }
          .copy-btn:hover { opacity: 0.92; }
          .hint {
            margin-top: 12px;
            font-size: 12px;
            color: var(--subtle);
          }
          .section-title {
            font-size: 14px;
            font-weight: 700;
            color: var(--subtle);
            margin: 0 0 12px;
            display: flex;
            justify-content: space-between;
          }
          .list {
            background: var(--card);
            border: 1px solid var(--line);
            border-radius: 16px;
            overflow: hidden;
          }
          .item {
            display: block;
            padding: 18px 22px;
            text-decoration: none;
            color: var(--ink);
            border-bottom: 1px solid var(--line);
            transition: background 0.15s ease;
          }
          .item:last-child { border-bottom: 0; }
          .item:hover { background: var(--surface-2); }
          .item-head {
            display: flex;
            flex-wrap: wrap;
            align-items: baseline;
            justify-content: space-between;
            gap: 8px;
            margin-bottom: 6px;
          }
          .item-title {
            font-size: 16px;
            font-weight: 700;
            line-height: 1.4;
          }
          .item-date {
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 12px;
            color: var(--subtle);
            white-space: nowrap;
          }
          .item-desc {
            margin: 0 0 8px;
            font-size: 13px;
            color: var(--muted);
          }
          .tags {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
          }
          .tag {
            font-size: 12px;
            padding: 2px 8px;
            border-radius: 6px;
            background: var(--surface-2);
            color: var(--muted);
          }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="top-bar">
            <a class="brand" href="/">
              <img src="/favicon.svg" alt="XHX Blog" width="28" height="28" style="border-radius: 8px; display: block;" />
              <span><xsl:value-of select="/rss/channel/title" /></span>
            </a>
            <a class="back-link" href="/">← 返回 XHX Blog</a>
          </div>

          <section class="hero">
            <div class="badge">RSS 2.0 订阅源</div>
            <h1>订阅「<xsl:value-of select="/rss/channel/title" />」</h1>
            <p class="desc"><xsl:value-of select="/rss/channel/description" /></p>
            <div class="feed-box">
              <span class="feed-url" id="rss-url">https://blog.xiaohaixiong.com/rss.xml</span>
              <button type="button" class="copy-btn" id="copy-rss-btn">复制订阅地址</button>
            </div>
            <div class="hint">
              使用方法：复制上方地址，粘贴到 Follow、NetNewsWire、Inoreader、Feedly 或 Reeder 等 RSS 阅读器即可自动追更（无需注册，无广告推送）。
            </div>
          </section>

          <div class="section-title">
            <span>最新实战教程</span>
            <span>共 <xsl:value-of select="count(/rss/channel/item)" /> 篇</span>
          </div>

          <div class="list">
            <xsl:for-each select="/rss/channel/item">
              <a class="item">
                <xsl:attribute name="href">
                  <xsl:value-of select="link" />
                </xsl:attribute>
                <div class="item-head">
                  <div class="item-title"><xsl:value-of select="title" /></div>
                  <div class="item-date"><xsl:value-of select="substring(pubDate, 1, 16)" /></div>
                </div>
                <p class="item-desc"><xsl:value-of select="description" /></p>
                <div class="tags">
                  <xsl:for-each select="category">
                    <span class="tag">#<xsl:value-of select="." /></span>
                  </xsl:for-each>
                </div>
              </a>
            </xsl:for-each>
          </div>
        </div>
        <script>
          (function () {
            var btn = document.getElementById('copy-rss-btn');
            var urlEl = document.getElementById('rss-url');
            if (urlEl &amp;&amp; window.location &amp;&amp; window.location.href) {
              urlEl.textContent = window.location.href;
            }
            if (btn &amp;&amp; urlEl) {
              btn.addEventListener('click', function () {
                var txt = urlEl.textContent;
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(txt).then(function () {
                    btn.textContent = '✓ 已复制订阅地址';
                    setTimeout(function () { btn.textContent = '复制订阅地址'; }, 1600);
                  });
                }
              });
            }
          })();
        </script>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
