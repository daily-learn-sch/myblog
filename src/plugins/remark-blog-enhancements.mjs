import { visit } from 'unist-util-visit';
import { renderMermaidSVG } from 'beautiful-mermaid';

const CALLOUT_LABELS = {
  tip: { icon: '✦', defaultTitle: '提示' },
  warning: { icon: '⚠', defaultTitle: '注意' },
  danger: { icon: '⛔', defaultTitle: '红线 / 风险提示' },
  info: { icon: 'ℹ', defaultTitle: '说明' },
  details: { icon: '▸', defaultTitle: '展开详情' },
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getParagraphText(node) {
  if (!node || node.type !== 'paragraph' || !Array.isArray(node.children)) return null;
  if (node.children.length === 1 && node.children[0].type === 'text') {
    return node.children[0].value;
  }
  return null;
}

function getFirstTextChild(node) {
  if (!node || node.type !== 'paragraph' || !Array.isArray(node.children) || node.children.length === 0) {
    return null;
  }
  return node.children[0].type === 'text' ? node.children[0] : null;
}

function getLastTextChild(node) {
  if (!node || node.type !== 'paragraph' || !Array.isArray(node.children) || node.children.length === 0) {
    return null;
  }
  const last = node.children[node.children.length - 1];
  return last.type === 'text' ? last : null;
}

function buildContainerOpenHtml(type, rawTitle) {
  const meta = CALLOUT_LABELS[type] || CALLOUT_LABELS.info;
  const title = rawTitle && rawTitle.trim() ? rawTitle.trim() : meta.defaultTitle;
  if (type === 'details') {
    return `<details class="callout callout-details"><summary>${escapeHtml(title)}</summary><div class="callout-body">`;
  }
  return `<aside class="callout callout-${type}"><div class="callout-title"><span>${meta.icon}</span><span>${escapeHtml(title)}</span></div><div class="callout-body">`;
}

function buildContainerCloseHtml(type) {
  return type === 'details' ? `</div></details>` : `</div></aside>`;
}

function matchOpeningLine(node) {
  const firstText = getFirstTextChild(node);
  if (!firstText) return null;
  // Matches either "::: tip Title\nrest..." OR standalone "::: tip Title"
  const m = firstText.value.match(/^:::\s*(tip|warning|danger|info|details)(?:[ \t]+([^\n]*))?(?:\n([\s\S]*))?$/);
  if (!m) return null;
  return {
    type: m[1],
    rawTitle: m[2] || '',
    restOfFirstText: m[3] ?? '',
    hasRest: m[3] !== undefined,
  };
}

function stripClosingMarker(node) {
  const full = getParagraphText(node);
  if (full && /^:::[ \t]*$/.test(full.trim())) {
    return { matched: true, keepNode: false, node: null };
  }
  const lastText = getLastTextChild(node);
  if (!lastText) return { matched: false };
  const m = lastText.value.match(/^([\s\S]*?)\n:::[ \t]*$/);
  if (!m) return { matched: false };
  const cloned = { ...node, children: node.children.map((c) => ({ ...c })) };
  cloned.children[cloned.children.length - 1].value = m[1];
  return { matched: true, keepNode: true, node: cloned };
}

function transformContainers(tree) {
  if (!Array.isArray(tree.children)) return;
  const out = [];
  let i = 0;

  while (i < tree.children.length) {
    const node = tree.children[i];
    const open = matchOpeningLine(node);
    if (!open) {
      out.push(node);
      i++;
      continue;
    }

    // Build first paragraph after stripping the "::: type title" line
    const firstCloned = { ...node, children: node.children.map((c) => ({ ...c })) };
    firstCloned.children[0].value = open.restOfFirstText;

    // Case 1: Opens AND closes inside the same single paragraph
    const sameClose = stripClosingMarker(firstCloned);
    if (sameClose.matched) {
      out.push({ type: 'html', value: buildContainerOpenHtml(open.type, open.rawTitle) });
      if (sameClose.keepNode && sameClose.node) out.push(sameClose.node);
      out.push({ type: 'html', value: buildContainerCloseHtml(open.type) });
      i++;
      continue;
    }

    // Case 2 & 3: Multi-node container ending at either standalone ":::" OR paragraph ending with "\n:::"
    let j = i + 1;
    let foundClose = -1;
    let closingResult = null;
    while (j < tree.children.length) {
      const res = stripClosingMarker(tree.children[j]);
      if (res.matched) {
        foundClose = j;
        closingResult = res;
        break;
      }
      j++;
    }

    if (foundClose !== -1) {
      out.push({ type: 'html', value: buildContainerOpenHtml(open.type, open.rawTitle) });
      const firstHasContent =
        firstCloned.children.length > 1 || firstCloned.children[0].value.trim().length > 0;
      if (firstHasContent) {
        out.push(firstCloned);
      }
      for (let k = i + 1; k < foundClose; k++) {
        out.push(tree.children[k]);
      }
      if (closingResult && closingResult.keepNode && closingResult.node) {
        out.push(closingResult.node);
      }
      out.push({ type: 'html', value: buildContainerCloseHtml(open.type) });
      i = foundClose + 1;
      continue;
    }

    out.push(node);
    i++;
  }

  tree.children = out;
}

export default function remarkBlogEnhancements() {
  return (tree) => {
    // 1. Strip leading duplicate H1 (rendered in Article header)
    if (Array.isArray(tree.children) && tree.children.length > 0 && tree.children[0].type === 'heading' && tree.children[0].depth === 1) {
      tree.children.shift();
    }

    // 2. Transform VitePress ::: containers before walking other nodes
    transformContainers(tree);

    // 3. Remove raw [[toc]] marker paragraphs
    if (Array.isArray(tree.children)) {
      tree.children = tree.children.filter((node) => {
        const txt = getParagraphText(node);
        return !(txt && txt.trim().toLowerCase() === '[[toc]]');
      });
    }

    // 4. Rewrite relative ./slug.md links to /tutorials/slug
    visit(tree, 'link', (node) => {
      if (typeof node.url === 'string') {
        const match = node.url.match(/^\.\/([^#?]+)\.md(#.*)?$/);
        if (match) {
          const slug = match[1];
          const hash = match[2] || '';
          node.url = slug === 'index' ? `/tutorials/${hash}` : `/tutorials/${slug}${hash}`;
        }
      }
    });

    // 5. Render Mermaid code blocks at build time to zero-JS themeable SVG
    let diagramIdx = 0;
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== 'mermaid' || !parent || typeof index !== 'number') return;
      diagramIdx += 1;
      try {
        let svg = renderMermaidSVG(node.value, {
          transparent: true,
          bg: 'var(--diag-bg)',
          fg: 'var(--diag-fg)',
          accent: 'var(--diag-accent)',
          line: 'var(--diag-line)',
          muted: 'var(--diag-muted)',
          surface: 'var(--diag-surface)',
          border: 'var(--diag-border)',
        });
        // Remove Google Fonts @import for instant China loading and clean font inheritance
        svg = svg
          .replace(/@import\s+url\([^)]*fonts\.googleapis\.com[^)]*\);?/gi, '')
          .replace(/font-family:\s*'Inter',\s*system-ui,\s*sans-serif;?/gi, 'font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", system-ui, sans-serif;');

        const vbMatch = svg.match(/viewBox="[\d.\-]+\s+[\d.\-]+\s+([\d.]+)\s+([\d.]+)"/);
        const vbW = vbMatch ? parseFloat(vbMatch[1]) : 0;
        const isWide = vbW > 520;
        const mobileW = Math.min(820, Math.max(580, Math.round(vbW * 0.72)));

        const html = `
<figure class="mermaid-figure" data-mermaid-idx="${diagramIdx}"${isWide ? ' data-has-wide="true"' : ''}>
  <div class="mermaid-figure-bar">
    <span class="mermaid-figure-title">◇ 架构图 #${diagramIdx}</span>
    <button type="button" class="mermaid-zoom-btn" data-mermaid-expand>⛶ 放大查看</button>
  </div>
  <div class="mermaid-svg-wrap" data-mermaid-expand${isWide ? ` data-wide-svg="true" style="--svg-mobile-w: ${mobileW}px;"` : ''} title="点击全屏放大查看">
    ${svg}
  </div>
  <div class="mermaid-mobile-hint">← 左右滑动查看完整拓扑 · 点击右上角全屏放大 →</div>
</figure>`;
        parent.children[index] = { type: 'html', value: html };
      } catch (err) {
        console.warn(`[remark-blog-enhancements] Failed to render mermaid #${diagramIdx}:`, err?.message || err);
      }
    });
  };
}
