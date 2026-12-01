// Frontend SPA logic for Wusper Questionnaire
export const APP_JS = `
(function () {
  'use strict';

  const FORM_TYPES = [
    {
      id: 'poll',
      name: '投票',
      badge: '不批註',
      icon: 'poll',
      desc: '純選項快速表決，不附帶文字批註欄位，適合群組投票與即時統計佔比。'
    },
    {
      id: 'single',
      name: '單選',
      badge: '附批註',
      icon: 'single',
      desc: '單一選項作答並內建批註輸入欄，方便收集選擇背後的理由與補充說明。'
    },
    {
      id: 'multiple',
      name: '多選',
      badge: '可選批註',
      icon: 'multiple',
      desc: '支援複選與最少／最多選數限制，可自由開關是否讓填寫者附加批註。'
    },
    {
      id: 'input',
      name: '輸入',
      badge: '可選批註',
      icon: 'input',
      desc: '支援短文、長文、數字與 Email 格式填寫，並可選擇附加補充批註欄。'
    },
    {
      id: 'composite',
      name: '複合表單',
      badge: '自由組合多題',
      icon: 'composite',
      desc: '在同一份問卷中自由混搭投票、單選（批註）、多選與文字輸入，完整客製化流程。',
      fullSpan: true
    }
  ];

  const TYPE_LABELS = {
    poll: '投票（不批註）',
    single: '單選（批註）',
    multiple: '多選（可選批註）',
    input: '輸入（可選批註）',
    composite: '複合表單'
  };

  const QUICK_TEMPLATES = [
    {
      name: '聚餐投票',
      icon: 'poll',
      build: () => ({
        type: 'poll',
        title: '週末聚餐吃什麼？',
        description: '一人一票，截止前選出大家最想去的餐廳類型！',
        settings: { showPublicResults: true, maxSubmissionsPerUser: 1, enableResultsLink: true, expiresAt: '', maxTotalResponses: '', collectNickname: false, shuffleOptions: false, thankYouMessage: '感謝投票！結果將即時更新。', accessPassword: '' },
        questions: [makeQuestion('poll', '請選擇你最想吃的料理', ['日式燒肉', '港式點心', '義式餐酒館', '台式火鍋'])]
      })
    },
    {
      name: '單選意見收集',
      icon: 'single',
      build: () => ({
        type: 'single',
        title: '新功能優先開發調查',
        description: '請選出你最期待的功能，並在批註欄告訴我們你的使用情境。',
        settings: { showPublicResults: true, maxSubmissionsPerUser: 1, enableResultsLink: true, expiresAt: '', maxTotalResponses: '', collectNickname: false, shuffleOptions: false, thankYouMessage: '已收到你的寶貴意見！', accessPassword: '' },
        questions: [makeQuestion('single', '下個版本最希望優先推出哪項功能？', ['深色／淺色自動切換', '離線草稿同步', 'CSV 與圖表報告匯出', '自訂網址別名'])]
      })
    },
    {
      name: '活動回饋複合問卷',
      icon: 'composite',
      build: () => ({
        type: 'composite',
        title: '活動滿意度與回饋問卷',
        description: '匿名填寫僅需 1 分鐘，幫助我們把下次活動辦得更好。',
        settings: { showPublicResults: false, maxSubmissionsPerUser: 1, enableResultsLink: true, expiresAt: '', maxTotalResponses: '', collectNickname: true, shuffleOptions: false, thankYouMessage: '感謝參與本次活動與填寫回饋！', accessPassword: '' },
        questions: [
          makeQuestion('single', '整體活動滿意度如何？', ['非常滿意', '滿意', '普通', '有待加強']),
          makeQuestion('multiple', '本次活動哪些環節最有收穫？（可複選）', ['主題演講', '現場互動 Q&A', '自由交流時間', '茶點與場地安排']),
          makeQuestion('input', '對下次活動有任何建議或想聽的主題嗎？', [])
        ]
      })
    }
  ];

  function uid(prefix = 'id') {
    return prefix + '_' + Math.random().toString(36).slice(2, 9);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeQuestion(type, title = '', optLabels = null) {
    const qType = type === 'composite' ? 'poll' : type;
    const defaultOpts = optLabels && optLabels.length
      ? optLabels.map((l) => ({ id: uid('opt'), label: l }))
      : (qType === 'input' ? [] : [
          { id: uid('opt'), label: '選項一' },
          { id: uid('opt'), label: '選項二' },
          { id: uid('opt'), label: '選項三' }
        ]);
    return {
      id: uid('q'),
      type: qType,
      title: title || '',
      description: '',
      required: true,
      options: defaultOpts,
      allowNote: qType === 'single',
      noteRequired: false,
      notePlaceholder: qType === 'single' ? '請輸入你的理由或補充批註...' : '選填：附加你的補充說明...',
      allowOther: false,
      minSelect: 1,
      maxSelect: 0,
      inputType: 'textarea',
      inputPlaceholder: '請輸入你的回答...',
      maxLength: 500
    };
  }

  function createInitialWizardState() {
    return {
      step: 1,
      type: 'poll',
      title: '',
      description: '',
      previewMode: false,
      publishing: false,
      published: null,
      clonedFrom: null,
      settings: {
        showPublicResults: true,
        maxSubmissionsPerUser: 1,
        enableResultsLink: true,
        expiresAt: '',
        maxTotalResponses: '',
        collectNickname: false,
        shuffleOptions: false,
        thankYouMessage: '',
        accessPassword: ''
      },
      questions: [makeQuestion('poll')]
    };
  }

  const state = {
    route: 'wizard', // 'wizard' | 'fill' | 'results'
    formId: null,
    resultsToken: null,
    wizard: createInitialWizardState(),
    fill: {
      loading: false,
      error: null,
      form: null,
      unlocked: false,
      passwordInput: '',
      passwordError: '',
      nickname: '',
      answers: {},
      submitting: false,
      submitted: false,
      publicResults: null,
      shuffledMap: {}
    },
    results: {
      loading: false,
      error: null,
      data: null,
      search: '',
      toggling: false
    }
  };

  let toastTimer = null;
  function showToast(msg, ic = 'check') {
    const el = document.getElementById('toast');
    if (!el) return;
    el.innerHTML = icon(ic, 'ic ic-sm') + '<span>' + esc(msg) + '</span>';
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function copyText(text, label = '已複製到剪貼簿') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(label, 'check')).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }
  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(label, 'check'); } catch (_) {}
    document.body.removeChild(ta);
  }

  function getCookie(name) {
    const m = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/[.*+?^$()|[\\]\\\\]/g, '\\\\$&') + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
  }

  function setFormCookieCount(formId, count) {
    const maxAge = 60 * 60 * 24 * 365;
    document.cookie = 'wq_sub_' + formId + '=' + encodeURIComponent(String(count)) + '; Path=/; Max-Age=' + maxAge + '; SameSite=Lax';
  }

  function getLocalSubCount(formId, serverCount = 0) {
    const c = parseInt(getCookie('wq_sub_' + formId) || '0', 10);
    return Math.max(isNaN(c) ? 0 : c, Number(serverCount || 0));
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      return d.toLocaleString('zh-Hant', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch { return iso; }
  }

  function navigate(path) {
    window.history.pushState({}, '', path);
    parseRoute();
  }

  function parseRoute() {
    const path = window.location.pathname.replace(/\\/+$/, '') || '/';
    const params = new URLSearchParams(window.location.search);

    if (path.startsWith('/f/')) {
      const id = path.slice(3).split('/')[0];
      if (id) {
        state.route = 'fill';
        state.formId = id;
        loadFormForFill(id);
        return;
      }
    }

    if (path.startsWith('/r/')) {
      const parts = path.slice(3).split('/');
      if (parts[0] && parts[1]) {
        state.route = 'results';
        state.formId = parts[0];
        state.resultsToken = parts[1];
        loadResultsPage(parts[0], parts[1]);
        return;
      }
    }

    state.route = 'wizard';
    state.formId = null;
    state.resultsToken = null;
    const cloneId = params.get('clone');
    if (cloneId && state.wizard.clonedFrom !== cloneId) {
      loadCloneIntoWizard(cloneId);
    } else {
      render();
    }
  }

  async function loadCloneIntoWizard(cloneId) {
    state.wizard = createInitialWizardState();
    state.wizard.clonedFrom = cloneId;
    render();
    try {
      const res = await fetch('/api/forms/' + encodeURIComponent(cloneId));
      const data = await res.json();
      if (res.ok && data.form) {
        const f = data.form;
        state.wizard.type = f.type;
        state.wizard.title = f.title + '（我的版本）';
        state.wizard.description = f.description || '';
        state.wizard.settings = {
          showPublicResults: Boolean(f.showPublicResults),
          maxSubmissionsPerUser: f.maxSubmissionsPerUser,
          enableResultsLink: true,
          expiresAt: '',
          maxTotalResponses: f.maxTotalResponses || '',
          collectNickname: Boolean(f.collectNickname),
          shuffleOptions: Boolean(f.shuffleOptions),
          thankYouMessage: f.thankYouMessage || '',
          accessPassword: ''
        };
        state.wizard.questions = (f.questions || []).map((q) => ({
          ...makeQuestion(q.type),
          ...q,
          id: uid('q'),
          options: (q.options || []).map((o) => ({ id: uid('opt'), label: o.label }))
        }));
        state.wizard.step = 3;
        showToast('已套用原表單結構，可自由修改後發布', 'clone');
      }
    } catch (_) {}
    render();
  }

  async function loadFormForFill(id) {
    state.fill = {
      loading: true, error: null, form: null, unlocked: false,
      passwordInput: '', passwordError: '', nickname: '',
      answers: {}, submitting: false, submitted: false,
      publicResults: null, shuffledMap: {}
    };
    render();
    try {
      const res = await fetch('/api/forms/' + encodeURIComponent(id));
      const data = await res.json();
      if (!res.ok) {
        state.fill.loading = false;
        state.fill.error = data.error || '找不到此表單或表單已被移除。';
        render();
        return;
      }
      state.fill.loading = false;
      state.fill.form = data.form;
      state.fill.unlocked = !data.form.requiresPassword;
      if (data.publicResults) {
        state.fill.publicResults = data.publicResults;
      }
      initShuffledOptions(data.form);
      render();
    } catch (e) {
      state.fill.loading = false;
      state.fill.error = '載入表單時發生網路錯誤，請稍後重試。';
      render();
    }
  }

  function initShuffledOptions(form) {
    const map = {};
    (form.questions || []).forEach((q) => {
      const opts = [...(q.options || [])];
      if (form.shuffleOptions && opts.length > 1) {
        for (let i = opts.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [opts[i], opts[j]] = [opts[j], opts[i]];
        }
      }
      map[q.id] = opts;
    });
    state.fill.shuffledMap = map;
  }

  async function loadResultsPage(id, token) {
    state.results.loading = true;
    state.results.error = null;
    render();
    try {
      const res = await fetch('/api/results/' + encodeURIComponent(id) + '/' + encodeURIComponent(token));
      const data = await res.json();
      if (!res.ok) {
        state.results.loading = false;
        state.results.error = data.error || '無法存取結果頁面，請確認網址與密鑰是否正確。';
        render();
        return;
      }
      state.results.loading = false;
      state.results.data = data;
      render();
    } catch (_) {
      state.results.loading = false;
      state.results.error = '載入統計結果失敗，請稍後重試。';
      render();
    }
  }

  // ==========================================
  // RENDERING
  // ==========================================
  function render() {
    const app = document.getElementById('app');
    if (!app) return;

    const topRight = state.route === 'wizard'
      ? '<span class="status-pill">' + icon('shield', 'ic ic-sm') + '<span>全站免登入</span></span>'
      : '<button class="btn btn-secondary btn-sm" data-action="go-home">' + icon('plus', 'ic ic-sm') + '<span>建立表單</span></button>';

    let bodyHtml = '';
    if (state.route === 'wizard') bodyHtml = renderWizard();
    else if (state.route === 'fill') bodyHtml = renderFillPage();
    else if (state.route === 'results') bodyHtml = renderResultsPage();

    app.innerHTML =
      '<header class="topbar">' +
        '<div class="topbar-inner">' +
          '<a class="brand" data-action="go-home">' +
            '<span class="brand-mark">' + icon('logo', 'ic') + '</span>' +
            '<span>Wusper Questionnaire</span>' +
            '<span class="brand-sub">ques.wusper.com</span>' +
          '</a>' +
          '<div class="topbar-actions">' + topRight + '</div>' +
        '</div>' +
      '</header>' +
      '<main class="main-wrap">' + bodyHtml + '</main>' +
      '<footer class="footer">' +
        '<div class="footer-inner">' +
          '<span>Wusper Questionnaire · 現代黑白極簡免登入表單系統</span>' +
          '<a href="https://github.com/wusui1325-dotcom/wusper-Questionnaire" target="_blank" rel="noopener">' +
            icon('github', 'ic ic-sm') + '<span>GitHub 開源專案</span>' +
          '</a>' +
        '</div>' +
      '</footer>';
  }

  // ==========================================
  // WIZARD (4 STEPS)
  // ==========================================
  function renderWizard() {
    const w = state.wizard;
    const steps = [
      { n: 1, label: '表單類型', ic: 'layers' },
      { n: 2, label: '表單設定', ic: 'sliders' },
      { n: 3, label: '表單內容', ic: 'edit' },
      { n: 4, label: '發布', ic: 'rocket' }
    ];

    const stepperHtml = '<nav class="stepper" aria-label="建立精靈步驟">' +
      steps.map((s) => {
        const isActive = w.step === s.n;
        const isDone = w.step > s.n;
        const disabled = (s.n === 4 && !w.published) || (w.published && s.n < 4);
        return '<button class="step-btn ' + (isActive ? 'active' : '') + (isDone ? ' done' : '') + '"' +
          ' data-action="goto-step" data-step="' + s.n + '"' + (disabled ? ' disabled' : '') + '>' +
          '<span class="step-num">' + (isDone ? icon('check', 'ic ic-sm') : s.n) + '</span>' +
          icon(s.ic, 'ic ic-sm') +
          '<span class="step-label">' + s.label + '</span>' +
        '</button>';
      }).join('') +
    '</nav>';

    let stepBody = '';
    if (w.step === 1) stepBody = renderStep1();
    else if (w.step === 2) stepBody = renderStep2();
    else if (w.step === 3) stepBody = renderStep3();
    else if (w.step === 4) stepBody = renderStep4();

    return stepperHtml + stepBody;
  }

  function renderStep1() {
    const w = state.wizard;
    return '<section class="card">' +
      '<div class="section-head">' +
        '<div class="section-eyebrow">' + icon('sparkles', 'ic ic-sm') + '<span>STEP 01 / 04 · 選擇表單類型</span></div>' +
        '<h1 class="section-title">你想建立哪種表單？</h1>' +
        '<p class="section-desc">全站免登入，選擇最適合你的作答與批註模式，隨時可於後續步驟微調。</p>' +
      '</div>' +
      '<div class="type-grid">' +
        FORM_TYPES.map((t) => {
          const sel = w.type === t.id;
          return '<button type="button" class="type-card' + (sel ? ' selected' : '') + (t.fullSpan ? ' full-span' : '') + '" data-action="select-type" data-type="' + t.id + '">' +
            '<span class="type-icon-box">' + icon(t.icon, 'ic ic-lg') + '</span>' +
            '<div class="type-meta">' +
              '<div class="type-name"><span>' + esc(t.name) + '</span><span class="type-badge">' + esc(t.badge) + '</span></div>' +
              '<p class="type-desc">' + esc(t.desc) + '</p>' +
            '</div>' +
            '<span class="type-check">' + icon('check', 'ic ic-sm') + '</span>' +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="template-strip">' +
        '<div class="template-label">' + icon('sparkles', 'ic ic-sm') + '<span>或直接套用快捷範本</span></div>' +
        '<div class="template-list">' +
          QUICK_TEMPLATES.map((tpl, idx) =>
            '<button type="button" class="btn btn-secondary btn-sm" data-action="apply-template" data-idx="' + idx + '">' +
              icon(tpl.icon, 'ic ic-sm') + '<span>' + esc(tpl.name) + '</span>' +
            '</button>'
          ).join('') +
        '</div>' +
      '</div>' +
      '<div class="wizard-nav">' +
        '<span></span>' +
        '<button type="button" class="btn" data-action="next-step">' +
          '<span>下一步：表單設定</span>' + icon('arrowRight', 'ic') +
        '</button>' +
      '</div>' +
    '</section>';
  }

  function renderStep2() {
    const s = state.wizard.settings;
    return '<section class="card">' +
      '<div class="section-head">' +
        '<div class="section-eyebrow">' + icon('sliders', 'ic ic-sm') + '<span>STEP 02 / 04 · 表單設定</span></div>' +
        '<h1 class="section-title">設定公開度與填寫規則</h1>' +
        '<p class="section-desc">控制結果是否公開、單人 Cookie 填寫次數上限，以及專屬結果查看連結。</p>' +
      '</div>' +
      '<div class="setting-list">' +
        '<div class="setting-row">' +
          '<div class="setting-left">' +
            '<span class="setting-icon">' + icon('barChart', 'ic') + '</span>' +
            '<div><div class="setting-title">公開結果佔比</div><div class="setting-sub">填寫完成後，立即向填寫者展示各選項統計票數與百分比長條圖。</div></div>' +
          '</div>' +
          '<div class="setting-control">' +
            '<label class="switch"><input type="checkbox" data-setting="showPublicResults"' + (s.showPublicResults ? ' checked' : '') + '><span class="switch-track"></span></label>' +
          '</div>' +
        '</div>' +

        '<div class="setting-row">' +
          '<div class="setting-left">' +
            '<span class="setting-icon">' + icon('cookie', 'ic') + '</span>' +
            '<div><div class="setting-title">單人填寫次數限制</div><div class="setting-sub">每個表單皆使用獨立 Cookie 記錄次數；填寫 0 代表不限制次數。</div></div>' +
          '</div>' +
          '<div class="setting-control">' +
            '<input type="number" min="0" max="999" class="input input-num" data-setting="maxSubmissionsPerUser" value="' + esc(s.maxSubmissionsPerUser) + '">' +
            '<span style="font-size:13px;font-weight:600;color:var(--ink-2)">次</span>' +
          '</div>' +
        '</div>' +

        '<div class="setting-row">' +
          '<div class="setting-left">' +
            '<span class="setting-icon">' + icon('key', 'ic') + '</span>' +
            '<div><div class="setting-title">發布後獲得專屬結果查看網址</div><div class="setting-sub">產生一組含隨機密鑰的私密結果頁網址，隨時查看完整佔比、批註與匯出 CSV。</div></div>' +
          '</div>' +
          '<div class="setting-control">' +
            '<label class="switch"><input type="checkbox" data-setting="enableResultsLink"' + (s.enableResultsLink ? ' checked' : '') + '><span class="switch-track"></span></label>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="divider-label"><span>進階選填設定</span></div>' +

      '<div class="setting-list">' +
        '<div class="setting-row">' +
          '<div class="setting-left">' +
            '<span class="setting-icon">' + icon('clock', 'ic') + '</span>' +
            '<div><div class="setting-title">表單截止時間</div><div class="setting-sub">超過設定時間後自動停止收件（留空代表永久開放）。</div></div>' +
          '</div>' +
          '<div class="setting-control">' +
            '<input type="datetime-local" class="input" style="width:auto" data-setting="expiresAt" value="' + esc(s.expiresAt) + '">' +
          '</div>' +
        '</div>' +

        '<div class="setting-row">' +
          '<div class="setting-left">' +
            '<span class="setting-icon">' + icon('users', 'ic') + '</span>' +
            '<div><div class="setting-title">總回覆人數上限</div><div class="setting-sub">達到指定份數後自動關閉表單（留空代表無上限）。</div></div>' +
          '</div>' +
          '<div class="setting-control">' +
            '<input type="number" min="1" max="100000" placeholder="不限" class="input input-num" data-setting="maxTotalResponses" value="' + esc(s.maxTotalResponses) + '">' +
            '<span style="font-size:13px;font-weight:600;color:var(--ink-2)">份</span>' +
          '</div>' +
        '</div>' +

        '<div class="setting-row">' +
          '<div class="setting-left">' +
            '<span class="setting-icon">' + icon('user', 'ic') + '</span>' +
            '<div><div class="setting-title">收集填寫者暱稱</div><div class="setting-sub">關閉時為完全匿名填寫；開啟後將於表單頂部顯示選填暱稱欄。</div></div>' +
          '</div>' +
          '<div class="setting-control">' +
            '<label class="switch"><input type="checkbox" data-setting="collectNickname"' + (s.collectNickname ? ' checked' : '') + '><span class="switch-track"></span></label>' +
          '</div>' +
        '</div>' +

        '<div class="setting-row">' +
          '<div class="setting-left">' +
            '<span class="setting-icon">' + icon('shuffle', 'ic') + '</span>' +
            '<div><div class="setting-title">選項隨機排序</div><div class="setting-sub">每位填寫者看到的選項順序將隨機排列，避免選項位置偏差。</div></div>' +
          '</div>' +
          '<div class="setting-control">' +
            '<label class="switch"><input type="checkbox" data-setting="shuffleOptions"' + (s.shuffleOptions ? ' checked' : '') + '><span class="switch-track"></span></label>' +
          '</div>' +
        '</div>' +

        '<div class="setting-row">' +
          '<div class="setting-left">' +
            '<span class="setting-icon">' + icon('lock', 'ic') + '</span>' +
            '<div><div class="setting-title">表單訪問密碼（選填）</div><div class="setting-sub">設定後需輸入正確密碼才能進入填寫，無需註冊帳號。</div></div>' +
          '</div>' +
          '<div class="setting-control">' +
            '<input type="text" placeholder="留空免密碼" class="input" style="width:170px" data-setting="accessPassword" value="' + esc(s.accessPassword) + '">' +
          '</div>' +
        '</div>' +

        '<div class="setting-row" style="flex-direction:column;align-items:stretch">' +
          '<div class="setting-left">' +
            '<span class="setting-icon">' + icon('heart', 'ic') + '</span>' +
            '<div><div class="setting-title">自訂完成頁感謝語（選填）</div><div class="setting-sub">填寫者送出後顯示於完成畫面的自訂訊息。</div></div>' +
          '</div>' +
          '<input type="text" placeholder="例如：感謝你的回饋，我們已收到！" class="input" data-setting="thankYouMessage" value="' + esc(s.thankYouMessage) + '">' +
        '</div>' +
      '</div>' +

      '<div class="wizard-nav">' +
        '<button type="button" class="btn btn-secondary" data-action="prev-step">' + icon('arrowLeft', 'ic') + '<span>上一步</span></button>' +
        '<button type="button" class="btn" data-action="next-step"><span>下一步：表單內容</span>' + icon('arrowRight', 'ic') + '</button>' +
      '</div>' +
    '</section>';
  }

  function renderStep3() {
    const w = state.wizard;
    if (w.previewMode) {
      return renderWizardPreview();
    }

    const qCards = w.questions.map((q, qi) => {
      const hasOptions = q.type !== 'input';
      const isPoll = q.type === 'poll';
      const isMulti = q.type === 'multiple';
      const isInput = q.type === 'input';

      return '<div class="q-card" data-qidx="' + qi + '">' +
        '<div class="q-head">' +
          '<span class="q-badge">' + icon(q.type, 'ic ic-sm') + '<span>第 ' + (qi + 1) + ' 題 · ' + esc(TYPE_LABELS[q.type]) + '</span></span>' +
          '<div class="q-tools">' +
            (w.type === 'composite' ? (
              '<button type="button" class="btn btn-ghost btn-icon" title="上移" data-action="move-q" data-qi="' + qi + '" data-dir="-1"' + (qi === 0 ? ' disabled' : '') + '>' + icon('arrowUp', 'ic ic-sm') + '</button>' +
              '<button type="button" class="btn btn-ghost btn-icon" title="下移" data-action="move-q" data-qi="' + qi + '" data-dir="1"' + (qi === w.questions.length - 1 ? ' disabled' : '') + '>' + icon('arrowDown', 'ic ic-sm') + '</button>' +
              '<button type="button" class="btn btn-ghost btn-icon" title="複製題目" data-action="dup-q" data-qi="' + qi + '">' + icon('clone', 'ic ic-sm') + '</button>' +
              '<button type="button" class="btn btn-ghost btn-icon" title="刪除題目" data-action="del-q" data-qi="' + qi + '"' + (w.questions.length <= 1 ? ' disabled' : '') + '>' + icon('trash', 'ic ic-sm') + '</button>'
            ) : '') +
          '</div>' +
        '</div>' +

        '<div class="field">' +
          '<label class="field-label">' + icon('fileText', 'ic ic-sm') + '<span>題目內容</span></label>' +
          '<input type="text" class="input" placeholder="請輸入題目標題，例如：你最偏好哪個方案？" data-qfield="title" data-qi="' + qi + '" value="' + esc(q.title) + '">' +
        '</div>' +

        (hasOptions ? (
          '<div class="field">' +
            '<label class="field-label">' + icon(isMulti ? 'multiple' : 'single', 'ic ic-sm') + '<span>選項清單</span></label>' +
            '<div class="opt-list">' +
              q.options.map((opt, oi) =>
                '<div class="opt-row">' +
                  '<span class="opt-prefix">' + icon(isMulti ? 'square' : 'dot', 'ic ic-sm') + '</span>' +
                  '<input type="text" class="input" placeholder="選項 ' + (oi + 1) + '" data-opt-qi="' + qi + '" data-opt-oi="' + oi + '" value="' + esc(opt.label) + '">' +
                  '<button type="button" class="btn btn-ghost btn-icon" title="上移選項" data-action="move-opt" data-qi="' + qi + '" data-oi="' + oi + '" data-dir="-1"' + (oi === 0 ? ' disabled' : '') + '>' + icon('arrowUp', 'ic ic-sm') + '</button>' +
                  '<button type="button" class="btn btn-ghost btn-icon" title="刪除選項" data-action="del-opt" data-qi="' + qi + '" data-oi="' + oi + '"' + (q.options.length <= 2 ? ' disabled' : '') + '>' + icon('trash', 'ic ic-sm') + '</button>' +
                '</div>'
              ).join('') +
            '</div>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="add-opt" data-qi="' + qi + '">' + icon('plus', 'ic ic-sm') + '<span>新增選項</span></button>' +
          '</div>'
        ) : (
          '<div class="field" style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
            '<div>' +
              '<label class="field-label">' + icon('input', 'ic ic-sm') + '<span>輸入格式</span></label>' +
              '<select class="select" data-qfield="inputType" data-qi="' + qi + '">' +
                '<option value="text"' + (q.inputType === 'text' ? ' selected' : '') + '>單行短文字</option>' +
                '<option value="textarea"' + (q.inputType === 'textarea' ? ' selected' : '') + '>多行長文字</option>' +
                '<option value="number"' + (q.inputType === 'number' ? ' selected' : '') + '>數字</option>' +
                '<option value="email"' + (q.inputType === 'email' ? ' selected' : '') + '>電子郵件</option>' +
              '</select>' +
            '</div>' +
            '<div>' +
              '<label class="field-label">' + icon('hash', 'ic ic-sm') + '<span>最大字數</span></label>' +
              '<input type="number" min="10" max="5000" class="input" data-qfield="maxLength" data-qi="' + qi + '" value="' + esc(q.maxLength || 500) + '">' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label class="field-label">' + icon('edit', 'ic ic-sm') + '<span>輸入框提示文字</span></label>' +
            '<input type="text" class="input" data-qfield="inputPlaceholder" data-qi="' + qi + '" value="' + esc(q.inputPlaceholder || '') + '">' +
          '</div>'
        )) +

        (isMulti ? (
          '<div class="field" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px">' +
            '<label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600">' +
              icon('hash', 'ic ic-sm') + '<span>最少選</span>' +
              '<input type="number" min="1" max="' + q.options.length + '" class="input" style="width:74px;padding:6px 8px;text-align:center" data-qfield="minSelect" data-qi="' + qi + '" value="' + esc(q.minSelect || 1) + '">' +
              '<span>項</span>' +
            '</label>' +
            '<label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600">' +
              icon('hash', 'ic ic-sm') + '<span>最多選</span>' +
              '<input type="number" min="0" max="' + q.options.length + '" class="input" style="width:74px;padding:6px 8px;text-align:center" data-qfield="maxSelect" data-qi="' + qi + '" value="' + esc(q.maxSelect || 0) + '">' +
              '<span>項（0 為不限）</span>' +
            '</label>' +
          '</div>'
        ) : '') +

        (q.allowNote && !isPoll ? (
          '<div class="field" style="margin-top:12px;padding:12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border)">' +
            '<label class="field-label">' + icon('message', 'ic ic-sm') + '<span>批註欄提示文字</span></label>' +
            '<input type="text" class="input" data-qfield="notePlaceholder" data-qi="' + qi + '" value="' + esc(q.notePlaceholder || '') + '">' +
          '</div>'
        ) : '') +

        '<div class="q-footer-bar">' +
          '<button type="button" class="pill-toggle' + (q.required ? ' active' : '') + '" data-action="toggle-qbool" data-qi="' + qi + '" data-field="required">' +
            icon('checkCircle', 'ic ic-sm') + '<span>' + (q.required ? '必填題' : '選填題') + '</span>' +
          '</button>' +
          (hasOptions ? (
            '<button type="button" class="pill-toggle' + (q.allowOther ? ' active' : '') + '" data-action="toggle-qbool" data-qi="' + qi + '" data-field="allowOther">' +
              icon('plus', 'ic ic-sm') + '<span>附加「其他」自填項</span>' +
            '</button>'
          ) : '') +
          (isPoll ? (
            '<span class="status-pill">' + icon('eyeOff', 'ic ic-sm') + '<span>純投票不附批註</span></span>'
          ) : (
            '<button type="button" class="pill-toggle' + (q.allowNote ? ' active' : '') + '" data-action="toggle-qbool" data-qi="' + qi + '" data-field="allowNote">' +
              icon('message', 'ic ic-sm') + '<span>' + (q.allowNote ? '已開啟批註欄' : '開啟批註欄') + '</span>' +
            '</button>' +
            (q.allowNote ? (
              '<button type="button" class="pill-toggle' + (q.noteRequired ? ' active' : '') + '" data-action="toggle-qbool" data-qi="' + qi + '" data-field="noteRequired">' +
                icon('alert', 'ic ic-sm') + '<span>' + (q.noteRequired ? '批註必填' : '批註選填') + '</span>' +
              '</button>'
            ) : '')
          )) +
        '</div>' +
      '</div>';
    }).join('');

    const compositeAddBar = w.type === 'composite'
      ? '<div class="add-q-bar">' +
          '<span style="font-size:12.5px;font-weight:600;color:var(--ink-3);width:100%;text-align:center;margin-bottom:4px">新增題目至複合表單</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="add-q" data-qtype="poll">' + icon('poll', 'ic ic-sm') + '<span>+ 投票</span></button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="add-q" data-qtype="single">' + icon('single', 'ic ic-sm') + '<span>+ 單選（批註）</span></button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="add-q" data-qtype="multiple">' + icon('multiple', 'ic ic-sm') + '<span>+ 多選</span></button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="add-q" data-qtype="input">' + icon('input', 'ic ic-sm') + '<span>+ 文字輸入</span></button>' +
        '</div>'
      : '<div style="text-align:center;margin-top:8px">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="upgrade-composite">' + icon('composite', 'ic ic-sm') + '<span>想加入更多題目？一鍵升級為複合表單</span></button>' +
        '</div>';

    return '<section class="card">' +
      '<div class="section-head" style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
        '<div>' +
          '<div class="section-eyebrow">' + icon('edit', 'ic ic-sm') + '<span>STEP 03 / 04 · 表單內容</span></div>' +
          '<h1 class="section-title">編輯表單標題與題目</h1>' +
          '<p class="section-desc">完善標題、說明與各題選項，完成後即可一鍵發布取得專屬網址。</p>' +
        '</div>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-preview">' + icon('eye', 'ic ic-sm') + '<span>即時預覽</span></button>' +
      '</div>' +

      '<div class="field">' +
        '<label class="field-label">' + icon('fileText', 'ic ic-sm') + '<span>表單標題（必填）</span></label>' +
        '<input type="text" class="input input-lg" placeholder="輸入醒目的表單標題..." data-wfield="title" value="' + esc(w.title) + '">' +
      '</div>' +
      '<div class="field" style="margin-bottom:22px">' +
        '<label class="field-label">' + icon('message', 'ic ic-sm') + '<span>表單簡介／說明（選填）</span></label>' +
        '<textarea class="textarea" placeholder="補充背景說明、投票規則或注意事項..." data-wfield="description">' + esc(w.description) + '</textarea>' +
      '</div>' +

      qCards +
      compositeAddBar +

      '<div class="wizard-nav">' +
        '<button type="button" class="btn btn-secondary" data-action="prev-step">' + icon('arrowLeft', 'ic') + '<span>上一步</span></button>' +
        '<button type="button" class="btn" data-action="publish-form"' + (w.publishing ? ' disabled' : '') + '>' +
          icon('rocket', 'ic') + '<span>' + (w.publishing ? '正在發布...' : '立即發布表單') + '</span>' +
        '</button>' +
      '</div>' +
    '</section>';
  }

  function renderWizardPreview() {
    const w = state.wizard;
    return '<section class="card">' +
      '<div class="banner">' +
        icon('eye', 'ic') +
        '<div style="flex:1"><strong>預覽模式</strong>：以下為填寫者實際看到的黑白平面流線體畫面。</div>' +
        '<button type="button" class="btn btn-sm" data-action="toggle-preview">' + icon('edit', 'ic ic-sm') + '<span>返回編輯</span></button>' +
      '</div>' +
      '<div class="section-head">' +
        '<div class="section-eyebrow">' + icon(w.type, 'ic ic-sm') + '<span>' + esc(TYPE_LABELS[w.type]) + '</span></div>' +
        '<h1 class="section-title">' + esc(w.title || '（未填寫表單標題）') + '</h1>' +
        (w.description ? '<p class="section-desc" style="white-space:pre-wrap">' + esc(w.description) + '</p>' : '') +
      '</div>' +
      w.questions.map((q, idx) =>
        '<div class="q-card">' +
          '<div class="q-head"><span class="q-badge">' + icon(q.type, 'ic ic-sm') + '<span>Q' + (idx + 1) + (q.required ? ' · 必填' : ' · 選填') + '</span></span></div>' +
          '<div style="font-size:16px;font-weight:700;margin-bottom:12px">' + esc(q.title || '（未填寫題目）') + '</div>' +
          (q.type === 'input'
            ? '<textarea class="textarea" disabled placeholder="' + esc(q.inputPlaceholder || '請輸入回答...') + '"></textarea>'
            : '<div class="opt-list">' + q.options.map((o) =>
                '<div class="fill-opt' + (q.type === 'multiple' ? ' is-multi' : '') + '" style="pointer-events:none">' +
                  '<span class="fill-opt-indicator"></span><span>' + esc(o.label || '選項') + '</span>' +
                '</div>'
              ).join('') + '</div>') +
          (q.allowNote && q.type !== 'poll' ? '<div style="margin-top:10px"><input class="input" disabled placeholder="' + esc(q.notePlaceholder || '批註欄') + '"></div>' : '') +
        '</div>'
      ).join('') +
      '<div class="wizard-nav">' +
        '<button type="button" class="btn btn-secondary" data-action="toggle-preview">' + icon('arrowLeft', 'ic') + '<span>返回繼續編輯</span></button>' +
        '<button type="button" class="btn" data-action="publish-form"' + (w.publishing ? ' disabled' : '') + '>' + icon('rocket', 'ic') + '<span>確認並發布</span></button>' +
      '</div>' +
    '</section>';
  }

  function renderStep4() {
    const p = state.wizard.published;
    if (!p) return '';
    const origin = window.location.origin;
    const formUrl = origin + '/f/' + p.id;
    const resultsUrl = p.resultsToken ? (origin + '/r/' + p.id + '/' + p.resultsToken) : null;

    return '<section class="card">' +
      '<div class="section-head" style="text-align:center">' +
        '<div style="width:56px;height:56px;border-radius:18px;background:var(--invert-bg);color:var(--invert-ink);display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px">' +
          icon('checkCircle', 'ic ic-xl') +
        '</div>' +
        '<h1 class="section-title">表單已成功發布</h1>' +
        '<p class="section-desc">立即複製以下網址分享給參與者，對方無需登入即可直接填寫。</p>' +
      '</div>' +

      '<div class="publish-block">' +
        '<div class="field-label">' + icon('link', 'ic ic-sm') + '<span>表單填寫網址</span></div>' +
        '<div class="url-box">' +
          '<span class="url-text">' + esc(formUrl) + '</span>' +
          '<div style="display:flex;gap:6px">' +
            '<button type="button" class="btn btn-sm" data-action="copy-url" data-url="' + esc(formUrl) + '">' + icon('copy', 'ic ic-sm') + '<span>複製網址</span></button>' +
            '<a class="btn btn-secondary btn-sm" href="' + esc(formUrl) + '" target="_blank" rel="noopener">' + icon('externalLink', 'ic ic-sm') + '<span>前往填寫</span></a>' +
          '</div>' +
        '</div>' +
      '</div>' +

      (resultsUrl ? (
        '<div class="publish-block" style="border-color:var(--border-strong)">' +
          '<div class="field-label">' + icon('barChart', 'ic ic-sm') + '<span>專屬結果與佔比查看網址（請妥善保存）</span></div>' +
          '<p class="field-hint" style="margin-top:0;margin-bottom:8px">因全站免登入，此網址包含專屬存取密鑰，可隨時查看完整統計佔比、所有批註並匯出資料。</p>' +
          '<div class="url-box">' +
            '<span class="url-text">' + esc(resultsUrl) + '</span>' +
            '<div style="display:flex;gap:6px">' +
              '<button type="button" class="btn btn-sm" data-action="copy-url" data-url="' + esc(resultsUrl) + '">' + icon('copy', 'ic ic-sm') + '<span>複製結果網址</span></button>' +
              '<a class="btn btn-secondary btn-sm" href="' + esc(resultsUrl) + '" target="_blank" rel="noopener">' + icon('barChart', 'ic ic-sm') + '<span>查看結果</span></a>' +
            '</div>' +
          '</div>' +
        '</div>'
      ) : '') +

      '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px 0">' +
        '<span class="status-pill">' + icon(state.wizard.type, 'ic ic-sm') + '<span>' + esc(TYPE_LABELS[state.wizard.type]) + '</span></span>' +
        '<span class="status-pill">' + icon('cookie', 'ic ic-sm') + '<span>單人限填 ' + (Number(state.wizard.settings.maxSubmissionsPerUser) === 0 ? '不限次' : state.wizard.settings.maxSubmissionsPerUser + ' 次') + '</span></span>' +
        '<span class="status-pill">' + icon(state.wizard.settings.showPublicResults ? 'eye' : 'eyeOff', 'ic ic-sm') + '<span>' + (state.wizard.settings.showPublicResults ? '公開結果佔比' : '不公開結果') + '</span></span>' +
      '</div>' +

      '<div class="wizard-nav" style="justify-content:center">' +
        '<button type="button" class="btn btn-secondary" data-action="reset-wizard">' + icon('plus', 'ic') + '<span>建立另一份表單</span></button>' +
      '</div>' +
    '</section>';
  }

  // ==========================================
  // FORM FILL PAGE (/f/:id)
  // ==========================================
  function renderFillPage() {
    const fState = state.fill;
    if (fState.loading) {
      return '<section class="card"><div class="spinner"></div><p style="text-align:center;color:var(--ink-3);font-size:14px">正在載入表單...</p></section>';
    }
    if (fState.error || !fState.form) {
      return '<section class="card" style="text-align:center">' +
        '<div style="margin-bottom:12px">' + icon('alert', 'ic ic-xl') + '</div>' +
        '<h1 class="section-title">' + esc(fState.error || '找不到表單') + '</h1>' +
        '<p class="section-desc" style="margin-bottom:20px">請確認網址是否完整，或直接建立屬於你的新表單。</p>' +
        '<button type="button" class="btn" data-action="go-home">' + icon('sparkles', 'ic') + '<span>建立我的版本</span></button>' +
      '</section>';
    }

    const form = fState.form;
    const usedCount = getLocalSubCount(form.id, form.cookieCount);
    const maxPerUser = Number(form.maxSubmissionsPerUser);
    const reachedUserLimit = maxPerUser > 0 && usedCount >= maxPerUser;

    // Password gate
    if (form.requiresPassword && !fState.unlocked) {
      return '<section class="card" style="max-width:460px;margin:20px auto">' +
        '<div class="section-head" style="text-align:center">' +
          '<div style="width:48px;height:48px;border-radius:15px;background:var(--surface-2);display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px">' + icon('lock', 'ic ic-lg') + '</div>' +
          '<h1 class="section-title">' + esc(form.title) + '</h1>' +
          '<p class="section-desc">此表單已啟用訪問密碼保護，請輸入密碼以進入填寫。</p>' +
        '</div>' +
        '<div class="field">' +
          '<input type="password" class="input" id="pwd-input" placeholder="請輸入訪問密碼..." value="' + esc(fState.passwordInput) + '">' +
          (fState.passwordError ? '<p class="field-hint" style="color:var(--ink);font-weight:600">' + esc(fState.passwordError) + '</p>' : '') +
        '</div>' +
        '<button type="button" class="btn btn-block" data-action="verify-password">' + icon('unlock', 'ic') + '<span>驗證並進入</span></button>' +
      '</section>';
    }

    // Completed view OR User reached cookie limit OR Form closed/expired/full
    const isClosedOrEnded = form.status !== 'open';
    if (fState.submitted || reachedUserLimit || isClosedOrEnded) {
      let heading = '感謝你的填寫！';
      let sub = form.thankYouMessage || '你的回覆已安全記錄。';
      let badgeIcon = 'checkCircle';

      if (!fState.submitted && isClosedOrEnded) {
        badgeIcon = 'alert';
        if (form.status === 'expired') { heading = '此表單已超過截止時間'; sub = '目前不再接受新的回覆。'; }
        else if (form.status === 'full') { heading = '此表單已達總回覆上限'; sub = '感謝關注，目前已收集滿額回覆。'; }
        else { heading = '此表單目前已關閉'; sub = '建立者已暫停此表單收件。'; }
      } else if (!fState.submitted && reachedUserLimit) {
        badgeIcon = 'cookie';
        heading = '你已填寫過此表單';
        sub = '此表單限制每人填寫 ' + maxPerUser + ' 次（目前已完成 ' + usedCount + ' / ' + maxPerUser + ' 次）。';
      }

      const canSubmitAgain = !isClosedOrEnded && (maxPerUser === 0 || usedCount < maxPerUser);

      return '<section class="card">' +
        '<div class="section-head" style="text-align:center">' +
          '<div style="width:54px;height:54px;border-radius:18px;background:var(--invert-bg);color:var(--invert-ink);display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px">' +
            icon(badgeIcon, 'ic ic-xl') +
          '</div>' +
          '<h1 class="section-title">' + esc(heading) + '</h1>' +
          '<p class="section-desc">' + esc(sub) + '</p>' +
        '</div>' +

        (form.showPublicResults && fState.publicResults ? renderResultsBreakdown(form, fState.publicResults, true) : '') +

        '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:24px;padding-top:20px;border-top:1px solid var(--border)">' +
          (canSubmitAgain ? '<button type="button" class="btn btn-secondary" data-action="fill-again">' + icon('refresh', 'ic') + '<span>再次填寫' + (maxPerUser > 0 ? '（剩餘 ' + (maxPerUser - usedCount) + ' 次）' : '') + '</span></button>' : '') +
          '<button type="button" class="btn" data-action="go-home">' + icon('sparkles', 'ic') + '<span>建立我的版本</span></button>' +
          '<button type="button" class="btn btn-secondary" data-action="clone-this" data-id="' + esc(form.id) + '">' + icon('clone', 'ic') + '<span>以此為範本修改</span></button>' +
        '</div>' +
      '</section>';
    }

    // Active Fill Form
    const questionsHtml = (form.questions || []).map((q, qi) => {
      const ans = fState.answers[q.id] || { selected: [], otherText: '', text: '', note: '' };
      const opts = fState.shuffledMap[q.id] || q.options || [];
      const isMulti = q.type === 'multiple';
      const isInput = q.type === 'input';

      return '<div class="q-card">' +
        '<div class="q-head">' +
          '<span class="q-badge">' + icon(q.type, 'ic ic-sm') + '<span>Q' + (qi + 1) + ' · ' + (q.required ? '必填' : '選填') + '</span></span>' +
          (isMulti && (q.minSelect > 1 || q.maxSelect > 0)
            ? '<span class="status-pill">' + icon('hash', 'ic ic-sm') + '<span>' +
                (q.minSelect > 1 ? '最少選 ' + q.minSelect + ' 項' : '') +
                (q.minSelect > 1 && q.maxSelect > 0 ? ' · ' : '') +
                (q.maxSelect > 0 ? '最多選 ' + q.maxSelect + ' 項' : '') +
              '</span></span>'
            : '') +
        '</div>' +
        '<div style="font-size:17px;font-weight:700;margin-bottom:14px;line-height:1.4">' + esc(q.title) + '</div>' +

        (isInput ? (
          q.inputType === 'textarea'
            ? '<textarea class="textarea" maxlength="' + esc(q.maxLength || 500) + '" placeholder="' + esc(q.inputPlaceholder || '請輸入你的回答...') + '" data-ans-text="' + esc(q.id) + '">' + esc(ans.text || '') + '</textarea>'
            : '<input type="' + esc(q.inputType || 'text') + '" class="input" maxlength="' + esc(q.maxLength || 500) + '" placeholder="' + esc(q.inputPlaceholder || '請輸入你的回答...') + '" data-ans-text="' + esc(q.id) + '" value="' + esc(ans.text || '') + '">'
        ) : (
          '<div class="opt-list">' +
            opts.map((o) => {
              const sel = (ans.selected || []).includes(o.id);
              return '<button type="button" class="fill-opt' + (isMulti ? ' is-multi' : '') + (sel ? ' selected' : '') + '" data-action="pick-opt" data-qid="' + esc(q.id) + '" data-oid="' + esc(o.id) + '" data-multi="' + (isMulti ? '1' : '0') + '">' +
                '<span class="fill-opt-indicator">' + (sel ? icon('check', 'ic ic-sm') : '') + '</span>' +
                '<span>' + esc(o.label) + '</span>' +
              '</button>';
            }).join('') +
            (q.allowOther ? (
              '<button type="button" class="fill-opt' + (isMulti ? ' is-multi' : '') + ((ans.selected || []).includes('__other__') ? ' selected' : '') + '" data-action="pick-opt" data-qid="' + esc(q.id) + '" data-oid="__other__" data-multi="' + (isMulti ? '1' : '0') + '">' +
                '<span class="fill-opt-indicator">' + ((ans.selected || []).includes('__other__') ? icon('check', 'ic ic-sm') : '') + '</span>' +
                '<span>其他（請說明）</span>' +
              '</button>' +
              ((ans.selected || []).includes('__other__')
                ? '<input type="text" class="input" placeholder="請輸入其他選項內容..." data-ans-other="' + esc(q.id) + '" value="' + esc(ans.otherText || '') + '">'
                : '')
            ) : '') +
          '</div>'
        )) +

        (q.allowNote && q.type !== 'poll' ? (
          '<div class="field" style="margin-top:12px">' +
            '<label class="field-label">' + icon('message', 'ic ic-sm') + '<span>批註' + (q.noteRequired ? '（必填）' : '（選填）') + '</span></label>' +
            '<textarea class="textarea" style="min-height:68px" placeholder="' + esc(q.notePlaceholder || '補充說明或理由...') + '" data-ans-note="' + esc(q.id) + '">' + esc(ans.note || '') + '</textarea>' +
          '</div>'
        ) : '') +
      '</div>';
    }).join('');

    return '<section class="card">' +
      '<div class="section-head">' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          '<span class="status-pill dark">' + icon(form.type, 'ic ic-sm') + '<span>' + esc(TYPE_LABELS[form.type]) + '</span></span>' +
          '<span class="status-pill">' + icon('users', 'ic ic-sm') + '<span>已有 ' + form.responseCount + ' 份回覆</span></span>' +
          (maxPerUser > 0 ? '<span class="status-pill">' + icon('cookie', 'ic ic-sm') + '<span>可填 ' + (maxPerUser - usedCount) + ' / ' + maxPerUser + ' 次</span></span>' : '') +
          (form.expiresAt ? '<span class="status-pill">' + icon('clock', 'ic ic-sm') + '<span>截止：' + esc(formatDateTime(form.expiresAt)) + '</span></span>' : '') +
        '</div>' +
        '<h1 class="section-title">' + esc(form.title) + '</h1>' +
        (form.description ? '<p class="section-desc" style="white-space:pre-wrap">' + esc(form.description) + '</p>' : '') +
      '</div>' +

      (form.collectNickname ? (
        '<div class="field" style="margin-bottom:18px">' +
          '<label class="field-label">' + icon('user', 'ic ic-sm') + '<span>你的暱稱（選填）</span></label>' +
          '<input type="text" class="input" maxlength="60" placeholder="留空將以匿名顯示..." id="fill-nickname" value="' + esc(fState.nickname) + '">' +
        '</div>'
      ) : '') +

      questionsHtml +

      '<div class="wizard-nav">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="go-home">' + icon('sparkles', 'ic ic-sm') + '<span>建立我的版本</span></button>' +
        '<button type="button" class="btn" data-action="submit-fill"' + (fState.submitting ? ' disabled' : '') + '>' +
          icon('send', 'ic') + '<span>' + (fState.submitting ? '正在提交...' : '送出表單') + '</span>' +
        '</button>' +
      '</div>' +
    '</section>';
  }

  // ==========================================
  // SHARED RESULTS BREAKDOWN COMPONENT
  // ==========================================
  function renderResultsBreakdown(form, stats, isPublicCompact = false) {
    const total = stats.totalResponses || 0;
    const blocks = (form.questions || []).map((q, qi) => {
      const qStat = (stats.questions || {})[q.id] || { counts: {}, totalAnswered: 0, texts: [], notes: [] };
      const denom = qStat.totalAnswered || total || 0;

      if (q.type === 'input') {
        const textList = (qStat.texts || []).slice(0, isPublicCompact ? 8 : 200);
        return '<div class="q-card">' +
          '<div class="q-head">' +
            '<span class="q-badge">' + icon('input', 'ic ic-sm') + '<span>Q' + (qi + 1) + ' · 文字回覆（' + (qStat.texts || []).length + ' 則）</span></span>' +
          '</div>' +
          '<div style="font-size:15.5px;font-weight:700;margin-bottom:12px">' + esc(q.title) + '</div>' +
          (textList.length === 0
            ? '<p class="field-hint">尚無文字回覆。</p>'
            : textList.map((item) =>
                '<div class="note-chip">' + esc(item.text) +
                  (item.note ? '<div style="margin-top:6px;font-size:12px;color:var(--ink-3)">批註：' + esc(item.note) + '</div>' : '') +
                '</div>'
              ).join('')) +
        '</div>';
      }

      const opts = [...(q.options || [])];
      if (q.allowOther) opts.push({ id: '__other__', label: '其他' });
      const counts = qStat.counts || {};
      const maxVal = Math.max(0, ...opts.map((o) => counts[o.id] || 0));

      return '<div class="q-card">' +
        '<div class="q-head">' +
          '<span class="q-badge">' + icon(q.type, 'ic ic-sm') + '<span>Q' + (qi + 1) + ' · ' + esc(TYPE_LABELS[q.type]) + '</span></span>' +
          '<span class="status-pill">' + icon('users', 'ic ic-sm') + '<span>' + denom + ' 人作答</span></span>' +
        '</div>' +
        '<div style="font-size:15.5px;font-weight:700;margin-bottom:14px">' + esc(q.title) + '</div>' +
        opts.map((o) => {
          const c = counts[o.id] || 0;
          const pct = denom > 0 ? ((c / denom) * 100) : 0;
          const isTop = maxVal > 0 && c === maxVal;
          return '<div class="res-item">' +
            '<div class="res-row-top">' +
              '<span class="res-label">' + (isTop ? icon('checkCircle', 'ic ic-sm') : icon('dot', 'ic ic-sm')) + '<span>' + esc(o.label) + '</span></span>' +
              '<span class="res-stat">' + c + ' 票 · ' + pct.toFixed(1) + '%</span>' +
            '</div>' +
            '<div class="res-track"><div class="res-fill' + (isTop ? '' : ' muted') + '" style="width:' + pct.toFixed(1) + '%"></div></div>' +
          '</div>';
        }).join('') +
        (!isPublicCompact && qStat.notes && qStat.notes.length > 0 ? (
          '<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border)">' +
            '<div class="field-label">' + icon('message', 'ic ic-sm') + '<span>相關批註（' + qStat.notes.length + ' 則）</span></div>' +
            qStat.notes.map((n) => '<div class="note-chip">' + esc(n.note) + '</div>').join('') +
          '</div>'
        ) : '') +
      '</div>';
    }).join('');

    return '<div style="margin-top:18px">' +
      '<div class="divider-label"><span>即時結果統計（總計 ' + total + ' 份回覆）</span></div>' +
      blocks +
    '</div>';
  }

  // ==========================================
  // DEDICATED RESULTS PAGE (/r/:id/:token)
  // ==========================================
  function renderResultsPage() {
    const r = state.results;
    if (r.loading) {
      return '<section class="card"><div class="spinner"></div><p style="text-align:center;color:var(--ink-3);font-size:14px">正在載入統計結果...</p></section>';
    }
    if (r.error || !r.data) {
      return '<section class="card" style="text-align:center">' +
        '<div style="margin-bottom:12px">' + icon('lock', 'ic ic-xl') + '</div>' +
        '<h1 class="section-title">' + esc(r.error || '無法存取結果頁') + '</h1>' +
        '<p class="section-desc" style="margin-bottom:20px">請確認你使用的結果查看網址與密鑰是否正確。</p>' +
        '<button type="button" class="btn" data-action="go-home">' + icon('sparkles', 'ic') + '<span>建立我的版本</span></button>' +
      '</section>';
    }

    const { form, stats, responses } = r.data;
    const formUrl = window.location.origin + '/f/' + form.id;
    const qMap = {};
    const optMap = {};
    (form.questions || []).forEach((q) => {
      qMap[q.id] = q;
      (q.options || []).forEach((o) => { optMap[o.id] = o.label; });
    });

    const kw = (r.search || '').trim().toLowerCase();
    const filteredResponses = (responses || []).filter((resp) => {
      if (!kw) return true;
      return JSON.stringify(resp).toLowerCase().includes(kw);
    });

    return '<section class="card">' +
      '<div class="section-head" style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap">' +
        '<div>' +
          '<div class="section-eyebrow">' + icon('barChart', 'ic ic-sm') + '<span>專屬結果分析儀表板</span></div>' +
          '<h1 class="section-title">' + esc(form.title) + '</h1>' +
          '<p class="section-desc">建立於 ' + esc(formatDateTime(form.createdAt)) + (form.expiresAt ? ' · 截止於 ' + esc(formatDateTime(form.expiresAt)) : '') + '</p>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
          '<span class="status-pill' + (form.status === 'open' ? ' dark' : '') + '">' + icon(form.status === 'open' ? 'checkCircle' : 'power', 'ic ic-sm') + '<span>' + (form.status === 'open' ? '收件中' : '已關閉') + '</span></span>' +
        '</div>' +
      '</div>' +

      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="refresh-results">' + icon('refresh', 'ic ic-sm') + '<span>重新整理</span></button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="copy-url" data-url="' + esc(formUrl) + '">' + icon('copy', 'ic ic-sm') + '<span>複製填寫網址</span></button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="export-csv">' + icon('download', 'ic ic-sm') + '<span>匯出 CSV</span></button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="export-json">' + icon('fileText', 'ic ic-sm') + '<span>匯出 JSON</span></button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-form-status"' + (r.toggling ? ' disabled' : '') + '>' + icon('power', 'ic ic-sm') + '<span>' + (form.isClosed ? '重新開放表單' : '手動關閉表單') + '</span></button>' +
      '</div>' +

      '<div class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-label">' + icon('users', 'ic ic-sm') + '<span>總回覆份數</span></div><div class="kpi-val">' + (stats.totalResponses || 0) + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">' + icon('layers', 'ic ic-sm') + '<span>題目數量</span></div><div class="kpi-val">' + (form.questions || []).length + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">' + icon('cookie', 'ic ic-sm') + '<span>單人填寫上限</span></div><div class="kpi-val">' + (Number(form.maxSubmissionsPerUser) === 0 ? '∞' : form.maxSubmissionsPerUser + ' 次') + '</div></div>' +
      '</div>' +

      renderResultsBreakdown(form, stats, false) +

      '<div class="divider-label"><span>逐筆回覆明細（' + filteredResponses.length + ' 筆）</span></div>' +
      '<div class="field" style="position:relative">' +
        '<input type="text" class="input" id="results-search" placeholder="搜尋回覆內容、批註或暱稱..." value="' + esc(r.search) + '">' +
      '</div>' +

      (filteredResponses.length === 0
        ? '<p class="field-hint" style="text-align:center;padding:24px 0">目前尚無符合條件的回覆記錄。</p>'
        : filteredResponses.map((resp, idx) => {
            const ansHtml = (form.questions || []).map((q, qi) => {
              const a = (resp.answers || {})[q.id];
              if (!a) return '';
              let valStr = '';
              if (q.type === 'input') {
                valStr = a.text || '（未填）';
              } else {
                const labels = (a.selected || []).map((oid) => oid === '__other__' ? ('其他：' + (a.otherText || '')) : (optMap[oid] || oid));
                valStr = labels.join('、') || '（未選）';
              }
              return '<div style="margin-top:6px;font-size:13.5px">' +
                '<strong>Q' + (qi + 1) + '：</strong><span>' + esc(valStr) + '</span>' +
                (a.note ? '<div class="note-chip">' + esc(a.note) + '</div>' : '') +
              '</div>';
            }).join('');

            return '<div class="resp-card">' +
              '<div class="resp-meta">' +
                '<span>' + icon('user', 'ic ic-sm') + ' #' + (filteredResponses.length - idx) + ' · ' + esc(resp.nickname || '匿名填寫者') + '</span>' +
                '<span>' + icon('clock', 'ic ic-sm') + ' ' + esc(formatDateTime(resp.createdAt)) + '</span>' +
              '</div>' +
              ansHtml +
            '</div>';
          }).join('')) +

      '<div style="display:flex;justify-content:center;gap:10px;margin-top:24px;padding-top:18px;border-top:1px solid var(--border)">' +
        '<button type="button" class="btn" data-action="go-home">' + icon('sparkles', 'ic') + '<span>建立我的版本</span></button>' +
      '</div>' +
    '</section>';
  }

  // ==========================================
  // ACTIONS & EVENT DELEGATION
  // ==========================================
  async function publishForm() {
    const w = state.wizard;
    if (!w.title.trim()) {
      showToast('請先輸入表單標題', 'alert');
      return;
    }
    for (let i = 0; i < w.questions.length; i++) {
      const q = w.questions[i];
      if (!q.title.trim()) {
        showToast('請填寫第 ' + (i + 1) + ' 題的題目內容', 'alert');
        return;
      }
      if (q.type !== 'input') {
        const validOpts = q.options.filter((o) => o.label.trim());
        if (validOpts.length < 2) {
          showToast('第 ' + (i + 1) + ' 題至少需要 2 個有效選項', 'alert');
          return;
        }
      }
    }

    w.publishing = true;
    render();

    const cleanedQuestions = w.questions.map((q) => ({
      ...q,
      title: q.title.trim(),
      options: q.type === 'input' ? [] : q.options.filter((o) => o.label.trim()).map((o) => ({ id: o.id, label: o.label.trim() })),
      allowNote: q.type === 'poll' ? false : Boolean(q.allowNote)
    }));

    try {
      const res = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: w.type,
          title: w.title.trim(),
          description: w.description.trim(),
          questions: cleanedQuestions,
          settings: {
            ...w.settings,
            maxSubmissionsPerUser: Math.max(0, parseInt(w.settings.maxSubmissionsPerUser, 10) || 0),
            maxTotalResponses: w.settings.maxTotalResponses ? Math.max(1, parseInt(w.settings.maxTotalResponses, 10)) : null
          }
        })
      });
      const data = await res.json();
      w.publishing = false;
      if (!res.ok) {
        showToast(data.error || '發布失敗，請重試', 'alert');
        render();
        return;
      }
      w.published = data;
      w.step = 4;
      w.previewMode = false;
      showToast('表單發布成功！', 'rocket');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (_) {
      w.publishing = false;
      showToast('網路連線失敗，請稍後重試', 'alert');
      render();
    }
  }

  async function submitFill() {
    const fState = state.fill;
    const form = fState.form;
    if (!form) return;

    for (let i = 0; i < form.questions.length; i++) {
      const q = form.questions[i];
      const a = fState.answers[q.id] || { selected: [], otherText: '', text: '', note: '' };
      if (q.type === 'input') {
        if (q.required && !(a.text || '').trim()) {
          showToast('請填寫第 ' + (i + 1) + ' 題（必填）', 'alert');
          return;
        }
      } else {
        const selCount = (a.selected || []).length;
        if (q.required && selCount === 0) {
          showToast('請選擇第 ' + (i + 1) + ' 題的選項', 'alert');
          return;
        }
        if (q.type === 'multiple' && selCount > 0) {
          if (q.minSelect && selCount < q.minSelect) {
            showToast('第 ' + (i + 1) + ' 題至少需選擇 ' + q.minSelect + ' 項', 'alert');
            return;
          }
          if (q.maxSelect && q.maxSelect > 0 && selCount > q.maxSelect) {
            showToast('第 ' + (i + 1) + ' 題最多只能選擇 ' + q.maxSelect + ' 項', 'alert');
            return;
          }
        }
        if ((a.selected || []).includes('__other__') && !(a.otherText || '').trim()) {
          showToast('請填寫第 ' + (i + 1) + ' 題的「其他」說明', 'alert');
          return;
        }
      }
      if (q.allowNote && q.type !== 'poll' && q.noteRequired && !(a.note || '').trim()) {
        showToast('第 ' + (i + 1) + ' 題的批註為必填', 'alert');
        return;
      }
    }

    fState.submitting = true;
    render();

    try {
      const res = await fetch('/api/forms/' + encodeURIComponent(form.id) + '/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: fState.nickname.trim(),
          answers: fState.answers,
          password: fState.passwordInput || ''
        })
      });
      const data = await res.json();
      fState.submitting = false;
      if (!res.ok) {
        showToast(data.error || '送出失敗', 'alert');
        if (data.cookieCount != null) {
          form.cookieCount = data.cookieCount;
          setFormCookieCount(form.id, data.cookieCount);
        }
        render();
        return;
      }
      const newCount = data.cookieCount != null ? data.cookieCount : (getLocalSubCount(form.id, form.cookieCount) + 1);
      form.cookieCount = newCount;
      form.responseCount = (form.responseCount || 0) + 1;
      setFormCookieCount(form.id, newCount);
      fState.submitted = true;
      if (data.publicResults) {
        fState.publicResults = data.publicResults;
      }
      showToast('已成功送出！', 'checkCircle');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (_) {
      fState.submitting = false;
      showToast('網路錯誤，請稍後重試', 'alert');
      render();
    }
  }

  function exportCSV() {
    const d = state.results.data;
    if (!d) return;
    const { form, responses } = d;
    const optMap = {};
    (form.questions || []).forEach((q) => (q.options || []).forEach((o) => { optMap[o.id] = o.label; }));

    const headers = ['回覆時間', '暱稱'];
    (form.questions || []).forEach((q, i) => {
      headers.push('Q' + (i + 1) + ': ' + q.title);
      if (q.allowNote && q.type !== 'poll') headers.push('Q' + (i + 1) + ' 批註');
    });

    const csvEsc = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = [headers.map(csvEsc).join(',')];

    (responses || []).forEach((resp) => {
      const cols = [resp.createdAt, resp.nickname || '匿名'];
      (form.questions || []).forEach((q) => {
        const a = (resp.answers || {})[q.id] || {};
        if (q.type === 'input') {
          cols.push(a.text || '');
        } else {
          const labels = (a.selected || []).map((oid) => oid === '__other__' ? ('其他：' + (a.otherText || '')) : (optMap[oid] || oid));
          cols.push(labels.join(' | '));
        }
        if (q.allowNote && q.type !== 'poll') cols.push(a.note || '');
      });
      rows.push(cols.map(csvEsc).join(','));
    });

    const blob = new Blob(['\\uFEFF' + rows.join('\\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wusper-questionnaire-' + form.id + '.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('已下載 CSV 檔案', 'download');
  }

  function exportJSON() {
    const d = state.results.data;
    if (!d) return;
    const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wusper-questionnaire-' + d.form.id + '.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('已下載 JSON 檔案', 'download');
  }

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const w = state.wizard;

    if (action === 'go-home') {
      e.preventDefault();
      state.wizard = createInitialWizardState();
      navigate('/');
      return;
    }

    if (action === 'clone-this') {
      navigate('/?clone=' + encodeURIComponent(btn.dataset.id));
      return;
    }

    if (action === 'reset-wizard') {
      state.wizard = createInitialWizardState();
      render();
      return;
    }

    if (action === 'select-type') {
      const nextType = btn.dataset.type;
      if (w.type !== nextType) {
        w.type = nextType;
        if (nextType === 'composite') {
          if (w.questions.length === 0) w.questions = [makeQuestion('poll')];
        } else {
          w.questions = [makeQuestion(nextType, w.questions[0] ? w.questions[0].title : '')];
        }
      }
      render();
      return;
    }

    if (action === 'apply-template') {
      const tpl = QUICK_TEMPLATES[Number(btn.dataset.idx)];
      if (tpl) {
        const built = tpl.build();
        w.type = built.type;
        w.title = built.title;
        w.description = built.description;
        w.settings = built.settings;
        w.questions = built.questions;
        w.step = 3;
        showToast('已套用「' + tpl.name + '」範本', 'sparkles');
        render();
      }
      return;
    }

    if (action === 'goto-step') {
      const s = Number(btn.dataset.step);
      if (s >= 1 && s <= 3 && !w.published) {
        w.step = s;
        w.previewMode = false;
        render();
      }
      return;
    }

    if (action === 'next-step') {
      if (w.step < 3) {
        w.step += 1;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (action === 'prev-step') {
      if (w.step > 1) {
        w.step -= 1;
        w.previewMode = false;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (action === 'toggle-preview') {
      w.previewMode = !w.previewMode;
      render();
      return;
    }

    if (action === 'add-opt') {
      const qi = Number(btn.dataset.qi);
      w.questions[qi].options.push({ id: uid('opt'), label: '' });
      render();
      return;
    }

    if (action === 'del-opt') {
      const qi = Number(btn.dataset.qi);
      const oi = Number(btn.dataset.oi);
      if (w.questions[qi].options.length > 2) {
        w.questions[qi].options.splice(oi, 1);
        render();
      }
      return;
    }

    if (action === 'move-opt') {
      const qi = Number(btn.dataset.qi);
      const oi = Number(btn.dataset.oi);
      const dir = Number(btn.dataset.dir);
      const opts = w.questions[qi].options;
      const ni = oi + dir;
      if (ni >= 0 && ni < opts.length) {
        [opts[oi], opts[ni]] = [opts[ni], opts[oi]];
        render();
      }
      return;
    }

    if (action === 'toggle-qbool') {
      const qi = Number(btn.dataset.qi);
      const field = btn.dataset.field;
      w.questions[qi][field] = !w.questions[qi][field];
      render();
      return;
    }

    if (action === 'add-q') {
      w.questions.push(makeQuestion(btn.dataset.qtype));
      render();
      return;
    }

    if (action === 'upgrade-composite') {
      w.type = 'composite';
      w.questions.push(makeQuestion('single'));
      showToast('已升級為複合表單模式', 'composite');
      render();
      return;
    }

    if (action === 'move-q') {
      const qi = Number(btn.dataset.qi);
      const dir = Number(btn.dataset.dir);
      const ni = qi + dir;
      if (ni >= 0 && ni < w.questions.length) {
        [w.questions[qi], w.questions[ni]] = [w.questions[ni], w.questions[qi]];
        render();
      }
      return;
    }

    if (action === 'dup-q') {
      const qi = Number(btn.dataset.qi);
      const orig = w.questions[qi];
      const copy = {
        ...orig,
        id: uid('q'),
        options: (orig.options || []).map((o) => ({ id: uid('opt'), label: o.label }))
      };
      w.questions.splice(qi + 1, 0, copy);
      render();
      return;
    }

    if (action === 'del-q') {
      const qi = Number(btn.dataset.qi);
      if (w.questions.length > 1) {
        w.questions.splice(qi, 1);
        render();
      }
      return;
    }

    if (action === 'publish-form') {
      publishForm();
      return;
    }

    if (action === 'copy-url') {
      copyText(btn.dataset.url, '網址已複製！');
      return;
    }

    // Fill actions
    if (action === 'verify-password') {
      const fState = state.fill;
      try {
        const res = await fetch('/api/forms/' + encodeURIComponent(fState.form.id) + '/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: fState.passwordInput })
        });
        if (res.ok) {
          fState.unlocked = true;
          fState.passwordError = '';
          showToast('密碼驗證成功', 'unlock');
        } else {
          fState.passwordError = '密碼錯誤，請重新輸入。';
        }
      } catch (_) {
        fState.passwordError = '驗證時發生錯誤，請重試。';
      }
      render();
      return;
    }

    if (action === 'pick-opt') {
      const qid = btn.dataset.qid;
      const oid = btn.dataset.oid;
      const isMulti = btn.dataset.multi === '1';
      if (!state.fill.answers[qid]) {
        state.fill.answers[qid] = { selected: [], otherText: '', text: '', note: '' };
      }
      const sel = state.fill.answers[qid].selected || [];
      if (isMulti) {
        const idx = sel.indexOf(oid);
        if (idx >= 0) sel.splice(idx, 1);
        else sel.push(oid);
      } else {
        state.fill.answers[qid].selected = [oid];
      }
      render();
      return;
    }

    if (action === 'submit-fill') {
      submitFill();
      return;
    }

    if (action === 'fill-again') {
      state.fill.submitted = false;
      state.fill.answers = {};
      render();
      return;
    }

    // Results actions
    if (action === 'refresh-results') {
      loadResultsPage(state.formId, state.resultsToken);
      showToast('已重新載入最新數據', 'refresh');
      return;
    }

    if (action === 'export-csv') {
      exportCSV();
      return;
    }

    if (action === 'export-json') {
      exportJSON();
      return;
    }

    if (action === 'toggle-form-status') {
      state.results.toggling = true;
      render();
      try {
        const res = await fetch('/api/results/' + encodeURIComponent(state.formId) + '/' + encodeURIComponent(state.resultsToken) + '/toggle-status', {
          method: 'POST'
        });
        if (res.ok) {
          await loadResultsPage(state.formId, state.resultsToken);
          showToast('表單狀態已更新', 'power');
        }
      } catch (_) {}
      state.results.toggling = false;
      render();
      return;
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    const w = state.wizard;

    if (el.dataset.setting) {
      const key = el.dataset.setting;
      w.settings[key] = el.type === 'checkbox' ? el.checked : el.value;
      return;
    }
    if (el.dataset.wfield) {
      w[el.dataset.wfield] = el.value;
      return;
    }
    if (el.dataset.qfield) {
      const qi = Number(el.dataset.qi);
      const field = el.dataset.qfield;
      w.questions[qi][field] = (el.type === 'number') ? Number(el.value) : el.value;
      return;
    }
    if (el.dataset.optQi != null) {
      const qi = Number(el.dataset.optQi);
      const oi = Number(el.dataset.optOi);
      w.questions[qi].options[oi].label = el.value;
      return;
    }
    if (el.id === 'pwd-input') {
      state.fill.passwordInput = el.value;
      return;
    }
    if (el.id === 'fill-nickname') {
      state.fill.nickname = el.value;
      return;
    }
    if (el.dataset.ansText) {
      const qid = el.dataset.ansText;
      if (!state.fill.answers[qid]) state.fill.answers[qid] = { selected: [], otherText: '', text: '', note: '' };
      state.fill.answers[qid].text = el.value;
      return;
    }
    if (el.dataset.ansNote) {
      const qid = el.dataset.ansNote;
      if (!state.fill.answers[qid]) state.fill.answers[qid] = { selected: [], otherText: '', text: '', note: '' };
      state.fill.answers[qid].note = el.value;
      return;
    }
    if (el.dataset.ansOther) {
      const qid = el.dataset.ansOther;
      if (!state.fill.answers[qid]) state.fill.answers[qid] = { selected: [], otherText: '', text: '', note: '' };
      state.fill.answers[qid].otherText = el.value;
      return;
    }
    if (el.id === 'results-search') {
      state.results.search = el.value;
      const pos = el.selectionStart;
      render();
      const nextEl = document.getElementById('results-search');
      if (nextEl) { nextEl.focus(); nextEl.setSelectionRange(pos, pos); }
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.setting && el.type === 'checkbox') {
      state.wizard.settings[el.dataset.setting] = el.checked;
    }
    if (el.dataset.qfield === 'inputType') {
      state.wizard.questions[Number(el.dataset.qi)].inputType = el.value;
    }
  });

  window.addEventListener('popstate', parseRoute);
  parseRoute();
})();
`;
