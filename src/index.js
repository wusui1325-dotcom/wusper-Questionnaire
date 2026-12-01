import { renderHtmlPage } from './ui/html.js';

const ID_ALPHABET = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomId(length = 8) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
  }
  return out;
}

async function sha256Hex(str) {
  const buf = new TextEncoder().encode(str);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  }
  return out;
}

function getFormStatus(row) {
  if (row.is_closed) return 'closed';
  if (row.expires_at) {
    const exp = Date.parse(row.expires_at);
    if (!Number.isNaN(exp) && Date.now() > exp) return 'expired';
  }
  if (row.max_total_responses && row.response_count >= row.max_total_responses) {
    return 'full';
  }
  return 'open';
}

function formatPublicForm(row, cookieCount = 0) {
  let questions = [];
  try {
    questions = JSON.parse(row.schema_json || '[]');
  } catch {
    questions = [];
  }
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    description: row.description || '',
    questions,
    showPublicResults: Boolean(row.show_public_results),
    maxSubmissionsPerUser: Number(row.max_submissions_per_user),
    enableResultsLink: Boolean(row.enable_results_link),
    expiresAt: row.expires_at || null,
    maxTotalResponses: row.max_total_responses || null,
    collectNickname: Boolean(row.collect_nickname),
    shuffleOptions: Boolean(row.shuffle_options),
    thankYouMessage: row.thank_you_message || '',
    requiresPassword: Boolean(row.access_password_hash),
    isClosed: Boolean(row.is_closed),
    status: getFormStatus(row),
    responseCount: Number(row.response_count || 0),
    cookieCount,
    createdAt: row.created_at
  };
}

function computeStats(questions, responseRows) {
  const qStats = {};
  for (const q of questions) {
    const counts = {};
    if (Array.isArray(q.options)) {
      for (const o of q.options) counts[o.id] = 0;
    }
    if (q.allowOther) counts['__other__'] = 0;
    qStats[q.id] = { counts, totalAnswered: 0, texts: [], notes: [] };
  }

  for (const row of responseRows) {
    let answers = {};
    try {
      answers = JSON.parse(row.answers_json || '{}');
    } catch {
      answers = {};
    }
    for (const q of questions) {
      const a = answers[q.id];
      if (!a) continue;
      const bucket = qStats[q.id];
      if (q.type === 'input') {
        const text = (a.text || '').trim();
        if (text) {
          bucket.totalAnswered += 1;
          bucket.texts.push({
            text,
            note: (a.note || '').trim(),
            nickname: row.nickname || '',
            createdAt: row.created_at
          });
        }
      } else {
        const selected = Array.isArray(a.selected) ? a.selected : [];
        if (selected.length > 0) {
          bucket.totalAnswered += 1;
          for (const oid of selected) {
            bucket.counts[oid] = (bucket.counts[oid] || 0) + 1;
          }
        }
        const note = (a.note || '').trim();
        if (note && q.type !== 'poll') {
          bucket.notes.push({
            note,
            nickname: row.nickname || '',
            createdAt: row.created_at
          });
        }
      }
    }
  }

  return {
    totalResponses: responseRows.length,
    questions: qStats
  };
}

async function handleCreateForm(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '無效的 JSON 請求內容' }, 400);
  }

  const allowedTypes = new Set(['poll', 'single', 'multiple', 'input', 'composite']);
  const type = allowedTypes.has(body.type) ? body.type : 'poll';
  const title = String(body.title || '').trim().slice(0, 200);
  const description = String(body.description || '').trim().slice(0, 2000);
  const questions = Array.isArray(body.questions) ? body.questions : [];
  const settings = body.settings || {};

  if (!title) return jsonResponse({ error: '請填寫表單標題' }, 400);
  if (questions.length === 0 || questions.length > 50) {
    return jsonResponse({ error: '題目數量必須介於 1 至 50 題之間' }, 400);
  }

  const sanitizedQuestions = [];
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const qType = ['poll', 'single', 'multiple', 'input'].includes(q.type) ? q.type : 'poll';
    const qTitle = String(q.title || '').trim().slice(0, 300);
    if (!qTitle) return jsonResponse({ error: `第 ${i + 1} 題缺少題目內容` }, 400);

    let options = [];
    if (qType !== 'input') {
      const rawOpts = Array.isArray(q.options) ? q.options : [];
      options = rawOpts
        .map((o) => ({
          id: String(o.id || randomId(6)).slice(0, 32),
          label: String(o.label || '').trim().slice(0, 200)
        }))
        .filter((o) => o.label.length > 0)
        .slice(0, 50);
      if (options.length < 2) {
        return jsonResponse({ error: `第 ${i + 1} 題至少需要 2 個選項` }, 400);
      }
    }

    sanitizedQuestions.push({
      id: String(q.id || randomId(6)).slice(0, 32),
      type: qType,
      title: qTitle,
      required: q.required !== false,
      options,
      allowNote: qType === 'poll' ? false : Boolean(q.allowNote),
      noteRequired: qType === 'poll' ? false : Boolean(q.noteRequired),
      notePlaceholder: String(q.notePlaceholder || '').trim().slice(0, 150),
      allowOther: qType === 'input' ? false : Boolean(q.allowOther),
      minSelect: Math.max(1, parseInt(q.minSelect, 10) || 1),
      maxSelect: Math.max(0, parseInt(q.maxSelect, 10) || 0),
      inputType: ['text', 'textarea', 'number', 'email'].includes(q.inputType) ? q.inputType : 'textarea',
      inputPlaceholder: String(q.inputPlaceholder || '').trim().slice(0, 150),
      maxLength: Math.min(5000, Math.max(10, parseInt(q.maxLength, 10) || 500))
    });
  }

  const formId = randomId(8);
  const enableResultsLink = settings.enableResultsLink !== false;
  const resultsToken = enableResultsLink ? randomId(24) : null;
  const showPublicResults = settings.showPublicResults ? 1 : 0;
  const maxSubmissionsPerUser = Math.max(0, Math.min(999, parseInt(settings.maxSubmissionsPerUser, 10) || 0));
  const expiresAt = settings.expiresAt ? String(settings.expiresAt).trim() : null;
  const maxTotalResponses = settings.maxTotalResponses ? Math.max(1, parseInt(settings.maxTotalResponses, 10)) : null;
  const collectNickname = settings.collectNickname ? 1 : 0;
  const shuffleOptions = settings.shuffleOptions ? 1 : 0;
  const thankYouMessage = String(settings.thankYouMessage || '').trim().slice(0, 500);
  const rawPwd = String(settings.accessPassword || '').trim();
  const accessPasswordHash = rawPwd ? await sha256Hex(`${formId}:${rawPwd}`) : null;
  const createdAt = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO forms (
      id, type, title, description, schema_json,
      show_public_results, max_submissions_per_user, enable_results_link, results_token,
      expires_at, max_total_responses, collect_nickname, shuffle_options,
      thank_you_message, access_password_hash, is_closed, response_count, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)`
  ).bind(
    formId, type, title, description, JSON.stringify(sanitizedQuestions),
    showPublicResults, maxSubmissionsPerUser, enableResultsLink ? 1 : 0, resultsToken,
    expiresAt, maxTotalResponses, collectNickname, shuffleOptions,
    thankYouMessage, accessPasswordHash, createdAt
  ).run();

  return jsonResponse({
    id: formId,
    resultsToken,
    createdAt
  }, 201);
}

async function handleGetForm(request, env, formId) {
  const row = await env.DB.prepare('SELECT * FROM forms WHERE id = ?').bind(formId).first();
  if (!row) return jsonResponse({ error: '找不到此表單' }, 404);

  const cookies = parseCookies(request.headers.get('Cookie'));
  const cookieCount = Math.max(0, parseInt(cookies[`wq_sub_${formId}`] || '0', 10) || 0);
  const form = formatPublicForm(row, cookieCount);

  let publicResults = null;
  const reachedLimit = form.maxSubmissionsPerUser > 0 && cookieCount >= form.maxSubmissionsPerUser;
  if (form.showPublicResults && (reachedLimit || form.status !== 'open')) {
    const resRows = await env.DB.prepare(
      'SELECT nickname, answers_json, created_at FROM responses WHERE form_id = ? ORDER BY created_at DESC LIMIT 2000'
    ).bind(formId).all();
    publicResults = computeStats(form.questions, resRows.results || []);
  }

  return jsonResponse({ form, publicResults });
}

async function handleVerifyPassword(request, env, formId) {
  const row = await env.DB.prepare('SELECT id, access_password_hash FROM forms WHERE id = ?').bind(formId).first();
  if (!row) return jsonResponse({ error: '找不到此表單' }, 404);
  if (!row.access_password_hash) return jsonResponse({ ok: true });

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '無效請求' }, 400);
  }
  const hash = await sha256Hex(`${formId}:${String(body.password || '').trim()}`);
  if (hash !== row.access_password_hash) {
    return jsonResponse({ error: '訪問密碼錯誤' }, 403);
  }
  return jsonResponse({ ok: true });
}

async function handleSubmitForm(request, env, formId) {
  const row = await env.DB.prepare('SELECT * FROM forms WHERE id = ?').bind(formId).first();
  if (!row) return jsonResponse({ error: '找不到此表單' }, 404);

  const status = getFormStatus(row);
  if (status !== 'open') {
    return jsonResponse({ error: '此表單目前已停止收件' }, 403);
  }

  const cookies = parseCookies(request.headers.get('Cookie'));
  const cookieCount = Math.max(0, parseInt(cookies[`wq_sub_${formId}`] || '0', 10) || 0);
  const maxPerUser = Number(row.max_submissions_per_user);
  if (maxPerUser > 0 && cookieCount >= maxPerUser) {
    return jsonResponse({
      error: `您已達到此表單的單人填寫次數上限（${maxPerUser} 次）`,
      cookieCount
    }, 429);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '無效的提交內容' }, 400);
  }

  if (row.access_password_hash) {
    const hash = await sha256Hex(`${formId}:${String(body.password || '').trim()}`);
    if (hash !== row.access_password_hash) {
      return jsonResponse({ error: '訪問密碼驗證失敗' }, 403);
    }
  }

  const questions = JSON.parse(row.schema_json || '[]');
  const rawAnswers = body.answers && typeof body.answers === 'object' ? body.answers : {};
  const cleanAnswers = {};

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const a = rawAnswers[q.id] || {};
    const validOptIds = new Set((q.options || []).map((o) => o.id));
    if (q.allowOther) validOptIds.add('__other__');

    if (q.type === 'input') {
      const text = String(a.text || '').trim().slice(0, q.maxLength || 500);
      const note = q.allowNote ? String(a.note || '').trim().slice(0, 1000) : '';
      if (q.required && !text) {
        return jsonResponse({ error: `第 ${i + 1} 題為必填` }, 400);
      }
      if (q.allowNote && q.noteRequired && !note) {
        return jsonResponse({ error: `第 ${i + 1} 題的批註為必填` }, 400);
      }
      cleanAnswers[q.id] = { text, note };
    } else {
      let selected = Array.isArray(a.selected) ? a.selected.filter((id) => validOptIds.has(id)) : [];
      selected = Array.from(new Set(selected));
      if (q.type !== 'multiple' && selected.length > 1) {
        selected = selected.slice(0, 1);
      }
      if (q.required && selected.length === 0) {
        return jsonResponse({ error: `第 ${i + 1} 題為必填` }, 400);
      }
      if (q.type === 'multiple' && selected.length > 0) {
        if (q.minSelect && selected.length < q.minSelect) {
          return jsonResponse({ error: `第 ${i + 1} 題至少需選擇 ${q.minSelect} 項` }, 400);
        }
        if (q.maxSelect > 0 && selected.length > q.maxSelect) {
          return jsonResponse({ error: `第 ${i + 1} 題最多選擇 ${q.maxSelect} 項` }, 400);
        }
      }
      const otherText = selected.includes('__other__') ? String(a.otherText || '').trim().slice(0, 200) : '';
      const note = (q.allowNote && q.type !== 'poll') ? String(a.note || '').trim().slice(0, 1000) : '';
      if (q.allowNote && q.type !== 'poll' && q.noteRequired && !note) {
        return jsonResponse({ error: `第 ${i + 1} 題的批註為必填` }, 400);
      }
      cleanAnswers[q.id] = { selected, otherText, note };
    }
  }

  const responseId = randomId(12);
  const nickname = row.collect_nickname ? String(body.nickname || '').trim().slice(0, 60) : '';
  const createdAt = new Date().toISOString();

  await env.DB.batch([
    env.DB.prepare(
      'INSERT INTO responses (id, form_id, nickname, answers_json, created_at) VALUES (?, ?, ?, ?, ?)'
    ).bind(responseId, formId, nickname, JSON.stringify(cleanAnswers), createdAt),
    env.DB.prepare(
      'UPDATE forms SET response_count = response_count + 1 WHERE id = ?'
    ).bind(formId)
  ]);

  const newCookieCount = cookieCount + 1;
  const setCookie = `wq_sub_${formId}=${newCookieCount}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;

  let publicResults = null;
  if (row.show_public_results) {
    const resRows = await env.DB.prepare(
      'SELECT nickname, answers_json, created_at FROM responses WHERE form_id = ? ORDER BY created_at DESC LIMIT 2000'
    ).bind(formId).all();
    publicResults = computeStats(questions, resRows.results || []);
  }

  return jsonResponse({
    ok: true,
    responseId,
    cookieCount: newCookieCount,
    publicResults
  }, 201, {
    'Set-Cookie': setCookie
  });
}

async function handleGetResults(env, formId, token) {
  const row = await env.DB.prepare('SELECT * FROM forms WHERE id = ?').bind(formId).first();
  if (!row || !row.enable_results_link || !row.results_token || row.results_token !== token) {
    return jsonResponse({ error: '結果網址無效或未啟用結果查看功能' }, 403);
  }

  const form = formatPublicForm(row, 0);
  const resRows = await env.DB.prepare(
    'SELECT id, nickname, answers_json, created_at FROM responses WHERE form_id = ? ORDER BY created_at DESC LIMIT 2000'
  ).bind(formId).all();

  const rows = resRows.results || [];
  const stats = computeStats(form.questions, rows);
  const responses = rows.map((r) => {
    let answers = {};
    try { answers = JSON.parse(r.answers_json || '{}'); } catch {}
    return {
      id: r.id,
      nickname: r.nickname || '',
      answers,
      createdAt: r.created_at
    };
  });

  return jsonResponse({ form, stats, responses });
}

async function handleToggleStatus(env, formId, token) {
  const row = await env.DB.prepare('SELECT id, is_closed, results_token FROM forms WHERE id = ?').bind(formId).first();
  if (!row || !row.results_token || row.results_token !== token) {
    return jsonResponse({ error: '無權限操作此表單' }, 403);
  }
  const nextClosed = row.is_closed ? 0 : 1;
  await env.DB.prepare('UPDATE forms SET is_closed = ? WHERE id = ?').bind(nextClosed, formId).run();
  return jsonResponse({ ok: true, isClosed: Boolean(nextClosed) });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();

    try {
      // API Routes
      if (path === '/api/health' && method === 'GET') {
        return jsonResponse({ ok: true, service: 'wusper-questionnaire', timestamp: new Date().toISOString() });
      }

      if (path === '/api/forms' && method === 'POST') {
        return await handleCreateForm(request, env);
      }

      const formMatch = path.match(/^\/api\/forms\/([a-zA-Z0-9_-]+)$/);
      if (formMatch && method === 'GET') {
        return await handleGetForm(request, env, formMatch[1]);
      }

      const verifyMatch = path.match(/^\/api\/forms\/([a-zA-Z0-9_-]+)\/verify$/);
      if (verifyMatch && method === 'POST') {
        return await handleVerifyPassword(request, env, verifyMatch[1]);
      }

      const submitMatch = path.match(/^\/api\/forms\/([a-zA-Z0-9_-]+)\/submit$/);
      if (submitMatch && method === 'POST') {
        return await handleSubmitForm(request, env, submitMatch[1]);
      }

      const resultsMatch = path.match(/^\/api\/results\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_-]+)$/);
      if (resultsMatch && method === 'GET') {
        return await handleGetResults(env, resultsMatch[1], resultsMatch[2]);
      }

      const toggleMatch = path.match(/^\/api\/results\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_-]+)\/toggle-status$/);
      if (toggleMatch && method === 'POST') {
        return await handleToggleStatus(env, toggleMatch[1], toggleMatch[2]);
      }

      // Dynamic OG meta tags for shared form links (/f/:id)
      const pageFormMatch = path.match(/^\/f\/([a-zA-Z0-9_-]+)$/);
      if (pageFormMatch && method === 'GET') {
        const row = await env.DB.prepare('SELECT title, description FROM forms WHERE id = ?').bind(pageFormMatch[1]).first();
        const html = renderHtmlPage(row ? {
          title: `${row.title} · Wusper Questionnaire`,
          description: row.description || '免登入立即填寫表單 · ques.wusper.com'
        } : {});
        return new Response(html, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      }

      // SPA fallback for /, /r/:id/:token, etc.
      return new Response(renderHtmlPage(), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    } catch (err) {
      return jsonResponse({ error: '伺服器內部錯誤', detail: err.message }, 500);
    }
  }
};
