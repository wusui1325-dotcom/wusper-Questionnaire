// Modern Monochrome Flat Streamlined UI Stylesheet
export const STYLES_CSS = `
:root {
  --bg: #FAFAFA;
  --surface: #FFFFFF;
  --surface-2: #F4F4F5;
  --surface-hover: #EBEBEF;
  --ink: #09090B;
  --ink-2: #3F3F46;
  --ink-3: #71717A;
  --border: #E4E4E7;
  --border-strong: #18181B;
  --invert-bg: #09090B;
  --invert-ink: #FFFFFF;
  --radius-xl: 24px;
  --radius-lg: 18px;
  --radius-md: 13px;
  --radius-pill: 9999px;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  scroll-behavior: smooth;
}

body {
  font-family: 'Inter', 'Noto Sans TC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background-color: var(--bg);
  color: var(--ink);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  line-height: 1.55;
}

/* Icons */
.ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.ic svg {
  width: 100%;
  height: 100%;
  display: block;
}
.ic-sm { width: 15px; height: 15px; }
.ic-lg { width: 22px; height: 22px; }
.ic-xl { width: 28px; height: 28px; }

/* Header */
.topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(250, 250, 250, 0.88);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
}
.topbar-inner {
  max-width: 820px;
  margin: 0 auto;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--ink);
  font-weight: 700;
  font-size: 15px;
  letter-spacing: -0.02em;
  cursor: pointer;
}
.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: var(--invert-bg);
  color: var(--invert-ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.25s var(--ease);
}
.brand:hover .brand-mark {
  transform: scale(1.05);
}
.brand-sub {
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-3);
  border: 1px solid var(--border);
  padding: 2px 9px;
  border-radius: var(--radius-pill);
  background: var(--surface);
}
.topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Main Container */
.main-wrap {
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  padding: 28px 20px 64px;
  flex: 1;
}

/* Streamlined Stepper */
.stepper {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  padding: 6px;
}
.step-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 12px;
  border: none;
  background: transparent;
  color: var(--ink-3);
  border-radius: var(--radius-pill);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s var(--ease);
  white-space: nowrap;
}
.step-btn:hover:not(:disabled) {
  color: var(--ink);
  background: var(--surface-2);
}
.step-btn.active {
  background: var(--invert-bg);
  color: var(--invert-ink);
}
.step-btn.done {
  color: var(--ink);
}
.step-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.step-num {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1.5px solid currentColor;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.step-btn.active .step-num {
  background: var(--invert-ink);
  color: var(--invert-bg);
  border-color: var(--invert-ink);
}

/* Surface Cards */
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 28px;
  margin-bottom: 16px;
  animation: fadeSlideUp 0.3s var(--ease);
}
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.section-head {
  margin-bottom: 22px;
}
.section-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 6px;
}
.section-title {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.25;
  color: var(--ink);
}
.section-desc {
  font-size: 14px;
  color: var(--ink-3);
  margin-top: 6px;
}

/* Type Selector Grid */
.type-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.type-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  gap: 12px;
  padding: 20px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--ink);
  cursor: pointer;
  font-family: inherit;
  transition: all 0.22s var(--ease);
}
.type-card:hover {
  border-color: var(--ink-2);
  transform: translateY(-2px);
}
.type-card.selected {
  border-color: var(--invert-bg);
  background: var(--invert-bg);
  color: var(--invert-ink);
}
.type-card.full-span {
  grid-column: 1 / -1;
  flex-direction: row;
  align-items: center;
}
.type-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: var(--surface-2);
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.22s var(--ease);
}
.type-card.selected .type-icon-box {
  background: rgba(255, 255, 255, 0.14);
  color: var(--invert-ink);
}
.type-meta {
  flex: 1;
}
.type-name {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.type-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border);
  color: var(--ink-2);
  background: var(--surface-2);
}
.type-card.selected .type-badge {
  border-color: rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.12);
  color: var(--invert-ink);
}
.type-desc {
  font-size: 13px;
  color: var(--ink-3);
  margin-top: 4px;
  line-height: 1.45;
}
.type-card.selected .type-desc {
  color: rgba(255, 255, 255, 0.72);
}
.type-check {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1.5px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: transparent;
  transition: all 0.2s var(--ease);
}
.type-card.selected .type-check {
  background: var(--invert-ink);
  border-color: var(--invert-ink);
  color: var(--invert-bg);
}

/* Quick Templates Strip */
.template-strip {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}
.template-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}
.template-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 11px 20px;
  border-radius: var(--radius-pill);
  border: 1.5px solid var(--border-strong);
  background: var(--invert-bg);
  color: var(--invert-ink);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.2s var(--ease);
  white-space: nowrap;
}
.btn:hover:not(:disabled) {
  opacity: 0.88;
  transform: translateY(-1px);
}
.btn:active:not(:disabled) {
  transform: translateY(0);
}
.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.btn-secondary {
  background: var(--surface);
  color: var(--ink);
  border-color: var(--border);
}
.btn-secondary:hover:not(:disabled) {
  border-color: var(--ink);
  background: var(--surface-2);
  opacity: 1;
}
.btn-ghost {
  background: transparent;
  color: var(--ink-2);
  border-color: transparent;
  padding: 8px 12px;
}
.btn-ghost:hover:not(:disabled) {
  background: var(--surface-2);
  color: var(--ink);
  opacity: 1;
  transform: none;
}
.btn-sm {
  padding: 7px 13px;
  font-size: 12.5px;
}
.btn-icon {
  padding: 8px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
}
.btn-block {
  width: 100%;
}

/* Form Controls */
.field {
  margin-bottom: 16px;
}
.field:last-child {
  margin-bottom: 0;
}
.field-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 7px;
}
.field-hint {
  font-size: 12px;
  color: var(--ink-3);
  margin-top: 5px;
}
.input, .textarea, .select {
  width: 100%;
  padding: 11px 14px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--ink);
  font-family: inherit;
  font-size: 14px;
  transition: border-color 0.2s var(--ease), background-color 0.2s var(--ease);
  outline: none;
}
.input:focus, .textarea:focus, .select:focus {
  border-color: var(--ink);
}
.textarea {
  min-height: 88px;
  resize: vertical;
  line-height: 1.5;
}
.input-lg {
  font-size: 18px;
  font-weight: 600;
  padding: 13px 16px;
}
.input-num {
  width: 110px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

/* Setting Rows */
.setting-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  background: var(--surface);
  transition: border-color 0.2s var(--ease);
}
.setting-row:hover {
  border-color: #C4C4CC;
}
.setting-left {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  flex: 1;
}
.setting-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: var(--surface-2);
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}
.setting-title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--ink);
}
.setting-sub {
  font-size: 12.5px;
  color: var(--ink-3);
  margin-top: 2px;
}
.setting-control {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* Monochrome Switch */
.switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 28px;
  flex-shrink: 0;
}
.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}
.switch-track {
  position: absolute;
  inset: 0;
  background: var(--surface-2);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-pill);
  cursor: pointer;
  transition: all 0.22s var(--ease);
}
.switch-track::before {
  content: '';
  position: absolute;
  width: 20px;
  height: 20px;
  left: 3px;
  top: 2.5px;
  background: var(--ink-3);
  border-radius: 50%;
  transition: all 0.22s var(--ease);
}
.switch input:checked + .switch-track {
  background: var(--invert-bg);
  border-color: var(--invert-bg);
}
.switch input:checked + .switch-track::before {
  transform: translateX(19px);
  background: var(--invert-ink);
}

/* Accordion / Advanced Settings */
.divider-label {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 22px 0 12px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.divider-label::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}

/* Question Builder Card */
.q-card {
  border: 1.5px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 20px;
  background: var(--surface);
  margin-bottom: 14px;
  transition: border-color 0.2s var(--ease);
}
.q-card:focus-within {
  border-color: var(--ink);
}
.q-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.q-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: var(--radius-pill);
  background: var(--invert-bg);
  color: var(--invert-ink);
  font-size: 12px;
  font-weight: 600;
}
.q-tools {
  display: flex;
  align-items: center;
  gap: 4px;
}
.opt-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 12px 0;
}
.opt-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.opt-prefix {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--ink-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.q-footer-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}
.pill-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink-2);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s var(--ease);
}
.pill-toggle:hover {
  border-color: var(--ink);
  color: var(--ink);
}
.pill-toggle.active {
  background: var(--invert-bg);
  color: var(--invert-ink);
  border-color: var(--invert-bg);
}

/* Add Question Bar (Composite) */
.add-q-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px;
  border: 1.5px dashed var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface-2);
  align-items: center;
  justify-content: center;
}

/* Navigation Footer */
.wizard-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 22px;
}

/* Publish Result Box */
.url-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px 10px 16px;
  border-radius: var(--radius-pill);
  border: 1.5px solid var(--border-strong);
  background: var(--surface-2);
  margin-top: 8px;
}
.url-text {
  flex: 1;
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  font-size: 13.5px;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.publish-block {
  padding: 20px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  background: var(--surface);
  margin-bottom: 14px;
}
.qr-wrap {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}
.qr-canvas {
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 10px;
  background: #FFFFFF;
}

/* Fill Form Options */
.fill-opt {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 14px 16px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--ink);
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: all 0.18s var(--ease);
}
.fill-opt:hover {
  border-color: var(--ink);
  background: var(--surface-2);
}
.fill-opt.selected {
  border-color: var(--invert-bg);
  background: var(--invert-bg);
  color: var(--invert-ink);
  font-weight: 600;
}
.fill-opt-indicator {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1.5px solid currentColor;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.fill-opt.is-multi .fill-opt-indicator {
  border-radius: 6px;
}
.fill-opt.selected .fill-opt-indicator {
  background: var(--invert-ink);
  color: var(--invert-bg);
  border-color: var(--invert-ink);
}

/* Result Bars */
.res-item {
  margin-bottom: 14px;
}
.res-item:last-child {
  margin-bottom: 0;
}
.res-row-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
  font-size: 14px;
}
.res-label {
  font-weight: 600;
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.res-stat {
  font-size: 13px;
  color: var(--ink-2);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  white-space: nowrap;
}
.res-track {
  width: 100%;
  height: 12px;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
  overflow: hidden;
  border: 1px solid var(--border);
}
.res-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  background: var(--invert-bg);
  transition: width 0.6s var(--ease);
}
.res-fill.muted {
  background: #A1A1AA;
}

/* KPI Grid */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 18px;
}
.kpi-card {
  padding: 16px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  background: var(--surface-2);
}
.kpi-label {
  font-size: 12px;
  color: var(--ink-3);
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 600;
}
.kpi-val {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-top: 6px;
  font-variant-numeric: tabular-nums;
}

/* Response Cards */
.resp-card {
  padding: 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  margin-bottom: 10px;
}
.resp-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--ink-3);
  margin-bottom: 8px;
}
.note-chip {
  margin-top: 8px;
  padding: 10px 13px;
  border-radius: 10px;
  background: var(--surface-2);
  border-left: 3px solid var(--ink);
  font-size: 13.5px;
  color: var(--ink-2);
  white-space: pre-wrap;
  word-break: break-word;
}

/* Status Pill */
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 600;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink);
}
.status-pill.dark {
  background: var(--invert-bg);
  color: var(--invert-ink);
  border-color: var(--invert-bg);
}

/* Alert Banner */
.banner {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background: var(--surface-2);
  font-size: 13.5px;
  color: var(--ink);
  margin-bottom: 16px;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%) translateY(20px);
  background: var(--invert-bg);
  color: var(--invert-ink);
  padding: 11px 18px;
  border-radius: var(--radius-pill);
  font-size: 13.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  opacity: 0;
  pointer-events: none;
  transition: all 0.25s var(--ease);
  z-index: 200;
}
.toast.show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

/* Footer */
.footer {
  border-top: 1px solid var(--border);
  padding: 18px 20px;
  text-align: center;
  font-size: 12.5px;
  color: var(--ink-3);
}
.footer-inner {
  max-width: 820px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}
.footer a {
  color: var(--ink-2);
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 600;
}
.footer a:hover {
  color: var(--ink);
}

/* Spinner */
.spinner {
  width: 24px;
  height: 24px;
  border: 2.5px solid var(--border);
  border-top-color: var(--ink);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  margin: 40px auto;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 640px) {
  .main-wrap { padding: 18px 14px 48px; }
  .card { padding: 20px 16px; border-radius: 20px; }
  .type-grid { grid-template-columns: 1fr; }
  .type-card.full-span { flex-direction: column; align-items: flex-start; }
  .stepper { gap: 4px; padding: 5px; }
  .step-btn { padding: 8px 6px; font-size: 11.5px; gap: 4px; }
  .step-label { display: none; }
  .step-btn.active .step-label { display: inline; }
  .kpi-grid { grid-template-columns: 1fr; }
  .setting-row { flex-direction: column; align-items: flex-start; }
  .setting-control { width: 100%; justify-content: flex-end; }
  .url-box { flex-direction: column; border-radius: 16px; padding: 12px; align-items: stretch; }
}
`;
