import { STYLES_CSS } from './styles.js';
import { ICONS_JS } from './icons.js';
import { APP_JS } from './app.js';

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderHtmlPage({
  title = 'Wusper Questionnaire · 極簡黑白免登入問卷與投票系統',
  description = '全站免登入，四步驟快速建立投票、單選批註、多選、文字輸入與複合問卷，即時統計結果佔比。'
} = {}) {
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta name="theme-color" content="#09090B">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='6' fill='%2309090B'/%3E%3Cpath d='M7 9.5h10M7 14h6' stroke='%23FFF' stroke-width='2' stroke-linecap='round'/%3E%3Ccircle cx='16.5' cy='14' r='1.5' fill='%23FFF'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>${STYLES_CSS}</style>
</head>
<body>
  <div id="app"></div>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
  <script>${ICONS_JS}\n${APP_JS}</script>
</body>
</html>`;
}
