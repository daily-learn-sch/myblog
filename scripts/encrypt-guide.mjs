#!/usr/bin/env node
/**
 * Encrypt a standalone HTML guide using AES-256-GCM + PBKDF2-SHA256 (600,000 iter)
 * compatible with docs/public/guides/hk-2026-guide.html.
 *
 * Usage:
 *   GUIDE_PASSWORD="your-passphrase" node scripts/encrypt-guide.mjs \
 *     "/path/to/plaintext.html" \
 *     "docs/public/guides/hk-2026-guide.html"
 *
 * Security:
 * - Never commit plaintext HTML or passphrases to this public repository.
 * - Output page includes noindex, nofollow and monitor.xiaohaixiong.com/t.js (visit counter only).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const ITERATIONS = 600_000;

async function readPassword() {
  if (process.env.GUIDE_PASSWORD) {
    return process.env.GUIDE_PASSWORD.trim();
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question('请输入加密访问密码（不会写入日志或代码）: ', (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  const [inputPath, outputPath] = process.argv.slice(2);
  if (!inputPath || !outputPath) {
    console.error('用法: GUIDE_PASSWORD="..." node scripts/encrypt-guide.mjs <明文HTML路径> <输出加密HTML路径>');
    process.exit(1);
  }

  const password = await readPassword();
  if (!password) {
    console.error('错误：密码不能为空。');
    process.exit(1);
  }

  const plaintext = fs.readFileSync(path.resolve(inputPath), 'utf8');
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256');
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const ct = Buffer.concat([encrypted, authTag]).toString('base64');

  const payload = JSON.stringify({
    v: 1,
    alg: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256',
    iter: ITERATIONS,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    ct,
  });

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>私密文档 · XHX Blog</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-title" content="XHX Blog">
<script defer src="https://monitor.xiaohaixiong.com/t.js" data-site="blog"></script>
<style>
  :root {
    --bg: #f6f7f9; --card: #ffffff; --ink: #111827; --muted: #6b7280;
    --line: #e5e7eb; --accent: #1d4ed8; --accent-hover: #1e40af; --err: #dc2626;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0f172a; --card: #1e293b; --ink: #f8fafc; --muted: #94a3b8;
      --line: #334155; --accent: #3b82f6; --accent-hover: #2563eb; --err: #f87171;
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
    padding: 20px; background: var(--bg); color: var(--ink);
    font: 15px/1.5 -apple-system, BlinkMacSystemFont, "PingFang SC", "Segoe UI", sans-serif;
  }
  .card {
    width: 100%; max-width: 400px; background: var(--card); border: 1px solid var(--line);
    border-radius: 16px; padding: 28px 24px; box-shadow: 0 10px 30px rgba(0, 0, 0, .06);
  }
  .badge {
    display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600;
    padding: 4px 10px; border-radius: 999px; background: color-mix(in srgb, var(--accent) 12%, transparent);
    color: var(--accent); margin-bottom: 14px;
  }
  h1 { margin: 0 0 6px; font-size: 20px; }
  .sub { margin: 0 0 20px; font-size: 13px; color: var(--muted); }
  .input-wrap { position: relative; margin-bottom: 12px; }
  input {
    width: 100%; height: 44px; padding: 0 56px 0 14px; border-radius: 10px;
    border: 1px solid var(--line); background: var(--bg); color: var(--ink); font-size: 15px; outline: none;
  }
  input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent); }
  .toggle {
    position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
    border: 0; background: transparent; color: var(--muted); cursor: pointer; padding: 6px 8px; font-size: 13px;
  }
  button.primary {
    width: 100%; height: 44px; border: 0; border-radius: 10px; background: var(--accent);
    color: #fff; font-size: 15px; font-weight: 600; cursor: pointer;
  }
  button.primary:hover { background: var(--accent-hover); }
  button.primary:disabled { opacity: .6; cursor: wait; }
  .err { margin-top: 10px; font-size: 13px; color: var(--err); min-height: 20px; }
  .foot { margin-top: 18px; display: flex; justify-content: space-between; font-size: 12px; color: var(--muted); }
  .foot a { color: var(--muted); text-decoration: none; }
  .foot a:hover { text-decoration: underline; }
</style>
</head>
<body>
  <main class="card">
    <div class="badge">🔒 AES-256-GCM 端到端加密</div>
    <h1>私密文档</h1>
    <p class="sub">正文已在本地加密，仅在你的浏览器内存中解密展示。</p>
    <form id="unlockForm" autocomplete="off">
      <div class="input-wrap">
        <input id="pwd" type="password" placeholder="请输入访问密码" autofocus required>
        <button type="button" class="toggle" id="toggleBtn" aria-label="显示密码">显示</button>
      </div>
      <button type="submit" class="primary" id="submitBtn">解锁阅读</button>
      <div class="err" id="errMsg" role="alert"></div>
    </form>
    <div class="foot">
      <span>PBKDF2-SHA256</span>
      <a href="/tutorials/">← 返回 XHX Blog</a>
    </div>
  </main>

  <script id="enc-payload" type="application/json">${payload}</script>
  <script>
    const SESSION_KEY = 'guide_unlocked_pwd_v1:' + location.pathname;
    const payload = JSON.parse(document.getElementById('enc-payload').textContent);
    const pwdInput = document.getElementById('pwd');
    const toggleBtn = document.getElementById('toggleBtn');
    const submitBtn = document.getElementById('submitBtn');
    const errMsg = document.getElementById('errMsg');

    toggleBtn.addEventListener('click', () => {
      const show = pwdInput.type === 'password';
      pwdInput.type = show ? 'text' : 'password';
      toggleBtn.textContent = show ? '隐藏' : '显示';
      pwdInput.focus();
    });

    function b64ToBytes(b64) {
      const bin = atob(b64);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }

    async function decryptWithPassword(password) {
      if (!window.crypto || !window.crypto.subtle) {
        throw new Error('请通过 HTTPS 打开此页面以启用浏览器解密。');
      }
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: b64ToBytes(payload.salt), iterations: payload.iter, hash: 'SHA-256' },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt']
      );
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: b64ToBytes(payload.iv) },
        key,
        b64ToBytes(payload.ct)
      );
      return new TextDecoder().decode(decrypted);
    }

    async function tryUnlock(password, saveSession) {
      errMsg.textContent = '';
      submitBtn.disabled = true;
      submitBtn.textContent = '解密中…';
      try {
        const html = await decryptWithPassword(password);
        if (saveSession) {
          try { sessionStorage.setItem(SESSION_KEY, password); } catch (e) {}
        }
        document.open();
        document.write(html);
        document.close();
      } catch (e) {
        try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
        errMsg.textContent = e && e.message && e.message.includes('HTTPS') ? e.message : '密码错误，请重试。';
        submitBtn.disabled = false;
        submitBtn.textContent = '解锁阅读';
        pwdInput.select();
      }
    }

    document.getElementById('unlockForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = pwdInput.value.trim();
      if (!val) return;
      tryUnlock(val, true);
    });

    try {
      const cached = sessionStorage.getItem(SESSION_KEY);
      if (cached) tryUnlock(cached, false);
    } catch (e) {}

    // Standalone PWA Pull-to-Refresh support
    if (window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)) {
      let sy = 0, sx = 0, armed = false;
      window.addEventListener('touchstart', (e) => {
        if (window.scrollY <= 2 && e.touches.length === 1) { sy = e.touches[0].screenY; sx = e.touches[0].screenX; armed = true; }
      }, { passive: true });
      window.addEventListener('touchend', (e) => {
        if (!armed || !e.changedTouches.length) return;
        armed = false;
        const dy = e.changedTouches[0].screenY - sy;
        const dx = Math.abs(e.changedTouches[0].screenX - sx);
        if (window.scrollY <= 2 && dy >= 80 && dy > dx * 1.4) window.location.reload();
      }, { passive: true });
    }
  </script>
</body>
</html>
`;

  fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
  fs.writeFileSync(path.resolve(outputPath), html, 'utf8');
  console.log(`✓ Encrypted ${inputPath} -> ${outputPath} (${(html.length / 1024).toFixed(1)} KB, PBKDF2 ${ITERATIONS} iter)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
