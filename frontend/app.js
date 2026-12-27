const STORAGE_KEYS = {
  DATA_URL: 'settleflow_data_api_url',
  RUN_URL: 'settleflow_run_pipeline_url',
};

let state = {
  invoices: [],
  auditLogs: [],
  activeTab: 'invoices',
  searchQuery: '',
  statusFilter: 'ALL',
};

const els = {
  connectionBadge: document.getElementById('connectionBadge'),
  openSettingsBtn: document.getElementById('openSettingsBtn'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  cancelSettingsBtn: document.getElementById('cancelSettingsBtn'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  settingsModal: document.getElementById('settingsModal'),
  dataUrlInput: document.getElementById('dataUrlInput'),
  runUrlInput: document.getElementById('runUrlInput'),
  refreshBtn: document.getElementById('refreshBtn'),
  runPipelineBtn: document.getElementById('runPipelineBtn'),
  runSpinner: document.getElementById('runSpinner'),
  runBtnText: document.getElementById('runBtnText'),
  statusBanner: document.getElementById('statusBanner'),
  statusBannerText: document.getElementById('statusBannerText'),
  closeBannerBtn: document.getElementById('closeBannerBtn'),
  kpiTotalBalance: document.getElementById('kpiTotalBalance'),
  kpiTotalCount: document.getElementById('kpiTotalCount'),
  kpiDraftCount: document.getElementById('kpiDraftCount'),
  kpiHoldCount: document.getElementById('kpiHoldCount'),
  kpiSkipCount: document.getElementById('kpiSkipCount'),
  tabInvoices: document.getElementById('tabInvoices'),
  tabAudit: document.getElementById('tabAudit'),
  invoicesTabCount: document.getElementById('invoicesTabCount'),
  auditTabCount: document.getElementById('auditTabCount'),
  invoicesView: document.getElementById('invoicesView'),
  auditView: document.getElementById('auditView'),
  invoicesTableBody: document.getElementById('invoicesTableBody'),
  auditTableBody: document.getElementById('auditTableBody'),
  searchInput: document.getElementById('searchInput'),
  filterSelect: document.getElementById('filterSelect'),
  lastSyncedText: document.getElementById('lastSyncedText'),
};

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pick(obj, keys, fallback = '—') {
  if (!obj) return fallback;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
      return obj[k];
    }
  }
  return fallback;
}

function parseINR(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  const cleaned = String(val ?? '0').replace(/[^0-9.-]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

function formatINR(num) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num || 0);
}

function getInvoiceBalance(inv) {
  if (inv.Balance_INR !== undefined && String(inv.Balance_INR).trim() !== '') {
    return parseINR(inv.Balance_INR);
  }
  const amount = parseINR(pick(inv, ['Amount_INR', 'amount_inr', 'Amount'], 0));
  const paid = parseINR(pick(inv, ['Paid_Amount_INR', 'paid_amount_inr', 'Paid_Amount'], 0));
  return Math.max(0, amount - paid);
}

function getDisplayStatus(inv) {
  const paymentStatus = String(pick(inv, ['Payment_Status', 'payment_status'], '')).trim();
  const workflowStatus = String(
    pick(inv, ['Workflow_Status', 'workflow_status', 'Last_Decision', 'Decision', 'Status'], '')
  ).trim();

  if (paymentStatus.toLowerCase() === 'paid') return 'Paid';
  return workflowStatus || 'Open';
}

function normalizeStatusCategory(raw) {
  const s = String(raw || '').toUpperCase();
  if (s.includes('PAID')) return 'PAID';
  if (s.includes('HOLD') || s.includes('ESCALAT') || s.includes('DISPUT')) return 'HOLD';
  if (s.includes('DRAFT')) return 'DRAFT';
  if (s.includes('SKIP') || s.includes('COOLDOWN')) return 'SKIP';
  return 'OTHER';
}

function getBadgeHTML(label) {
  const cat = normalizeStatusCategory(label);
  const styles = {
    DRAFT: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    HOLD: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    SKIP: 'bg-slate-700/60 text-slate-300 border-slate-600',
    PAID: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    OTHER: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  };
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[cat]}">${esc(label)}</span>`;
}

function showBanner(message, type = 'info') {
  const styles = {
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200',
    error: 'bg-rose-500/10 border-rose-500/30 text-rose-200',
    info: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-200',
  };
  els.statusBanner.className = `rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-4 ${styles[type] || styles.info}`;
  els.statusBannerText.innerHTML = message;
  els.statusBanner.classList.remove('hidden');
}

function setConnectionStatus(connected, text) {
  const dotColor = connected ? 'bg-emerald-400' : 'bg-amber-400';
  els.connectionBadge.innerHTML = `<span class="w-2 h-2 rounded-full ${dotColor}"></span>${esc(text)}`;
}

function getConfig() {
  return {
    dataUrl: (localStorage.getItem(STORAGE_KEYS.DATA_URL) || '').trim(),
    runUrl: (localStorage.getItem(STORAGE_KEYS.RUN_URL) || '').trim(),
  };
}

function openSettings() {
  const { dataUrl, runUrl } = getConfig();
  els.dataUrlInput.value = dataUrl;
  els.runUrlInput.value = runUrl;
  els.settingsModal.classList.remove('hidden');
}

function closeSettings() {
  els.settingsModal.classList.add('hidden');
}

function updateKPIs() {
  let totalBalance = 0;
  let draftCount = 0;
  let holdCount = 0;
  let skipCount = 0;

  for (const inv of state.invoices) {
    const bal = getInvoiceBalance(inv);
    const statusText = getDisplayStatus(inv);
    const cat = normalizeStatusCategory(statusText);

    totalBalance += bal;
    if (cat === 'DRAFT') draftCount++;
    else if (cat === 'HOLD') holdCount++;
    else if (cat === 'SKIP' || cat === 'PAID') skipCount++;
  }

  els.kpiTotalBalance.textContent = formatINR(totalBalance);
  els.kpiTotalCount.textContent = `${state.invoices.length} invoices tracked`;
  els.kpiDraftCount.textContent = draftCount;
  els.kpiHoldCount.textContent = holdCount;
  els.kpiSkipCount.textContent = skipCount;
  els.invoicesTabCount.textContent = state.invoices.length;
  els.auditTabCount.textContent = state.auditLogs.length;
}

function renderInvoices() {
  const q = state.searchQuery.toLowerCase();
  const f = state.statusFilter;

  const filtered = state.invoices.filter((inv) => {
    const id = String(pick(inv, ['Invoice_ID', 'invoice_id', 'ID'], '')).toLowerCase();
    const client = String(pick(inv, ['Client_Name', 'client_name', 'Client'], '')).toLowerCase();
    const statusText = getDisplayStatus(inv);
    const cat = normalizeStatusCategory(statusText);

    const matchesSearch = !q || id.includes(q) || client.includes(q);
    const matchesFilter = f === 'ALL' || cat === f;
    return matchesSearch && matchesFilter;
  });

  if (filtered.length === 0) {
    els.invoicesTableBody.innerHTML = `<tr><td colspan="7" class="py-10 text-center text-slate-400 text-sm">No matching invoices found.</td></tr>`;
    return;
  }

  els.invoicesTableBody.innerHTML = filtered
    .map((inv) => {
      const id = pick(inv, ['Invoice_ID', 'invoice_id', 'ID']);
      const client = pick(inv, ['Client_Name', 'client_name', 'Client']);
      const email = pick(inv, ['Client_Email', 'client_email', 'Email'], '');
      const amount = parseINR(pick(inv, ['Amount_INR', 'amount_inr', 'Amount'], 0));
      const paid = parseINR(pick(inv, ['Paid_Amount_INR', 'paid_amount_inr', 'Paid_Amount'], 0));
      const balance = getInvoiceBalance(inv);
      const dueDate = pick(inv, ['Due_Date', 'due_date', 'DueDate']);
      const status = getDisplayStatus(inv);
      const reminders = pick(inv, ['Followup_Count', 'followup_count', 'Reminder_Count', 'Reminders'], '0');
      const notes = pick(inv, ['Action_Reason', 'action_reason', 'Last_Action', 'Notes'], '—');

      const partialNote =
        paid > 0 && balance > 0
          ? `<div class="text-[11px] text-amber-400/90">Paid ${formatINR(paid)} of ${formatINR(amount)}</div>`
          : paid > 0 && balance === 0
          ? `<div class="text-[11px] text-emerald-400/80">Settled (${formatINR(amount)})</div>`
          : '';

      return `
        <tr class="hover:bg-slate-800/40 transition">
          <td class="py-3.5 px-4 font-mono text-xs font-semibold text-indigo-300">${esc(id)}</td>
          <td class="py-3.5 px-4">
            <div class="font-medium text-slate-100">${esc(client)}</div>
            ${email ? `<div class="text-xs text-slate-400">${esc(email)}</div>` : ''}
          </td>
          <td class="py-3.5 px-4">
            <div class="font-semibold text-slate-100">${formatINR(balance)}</div>
            ${partialNote}
          </td>
          <td class="py-3.5 px-4 text-xs text-slate-300">${esc(dueDate)}</td>
          <td class="py-3.5 px-4">${getBadgeHTML(status)}</td>
          <td class="py-3.5 px-4 text-xs text-slate-300">${esc(reminders)}</td>
          <td class="py-3.5 px-4 text-xs text-slate-400 max-w-xs truncate" title="${esc(notes)}">${esc(notes)}</td>
        </tr>
      `;
    })
    .join('');
}

function renderAuditLogs() {
  const q = state.searchQuery.toLowerCase();
  const f = state.statusFilter;

  const filtered = state.auditLogs.filter((log) => {
    const id = String(pick(log, ['Invoice_ID', 'invoice_id'], '')).toLowerCase();
    const client = String(pick(log, ['Client_Name', 'client_name'], '')).toLowerCase();
    const decision = pick(log, ['Decision', 'decision', 'Workflow_Status'], '');
    const cat = normalizeStatusCategory(decision);

    const matchesSearch = !q || id.includes(q) || client.includes(q);
    const matchesFilter = f === 'ALL' || cat === f;
    return matchesSearch && matchesFilter;
  });

  if (filtered.length === 0) {
    els.auditTableBody.innerHTML = `<tr><td colspan="8" class="py-10 text-center text-slate-400 text-sm">No audit logs found.</td></tr>`;
    return;
  }

  els.auditTableBody.innerHTML = filtered
    .map((log) => {
      const rawTs = pick(log, ['Timestamp', 'timestamp'], '—');
      let ts = rawTs;
      if (rawTs && rawTs !== '—') {
        const d = new Date(rawTs);
        if (!isNaN(d.getTime())) ts = d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
      }
      const id = pick(log, ['Invoice_ID', 'invoice_id']);
      const client = pick(log, ['Client_Name', 'client_name']);
      const decision = pick(log, ['Decision', 'decision', 'Workflow_Status'], 'SKIP');
      const balance = parseINR(pick(log, ['Balance_INR', 'balance_inr', 'Amount_INR'], 0));
      const overdue = pick(log, ['Overdue_Days', 'overdue_days'], '0');
      const reason = pick(log, ['Action_Reason', 'action_reason'], '—');
      const draftCreated = String(pick(log, ['Draft_Created', 'draft_created'], 'No'));

      return `
        <tr class="hover:bg-slate-800/40 transition">
          <td class="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">${esc(ts)}</td>
          <td class="py-3.5 px-4 font-mono text-xs font-semibold text-indigo-300">${esc(id)}</td>
          <td class="py-3.5 px-4 font-medium text-slate-100">${esc(client)}</td>
          <td class="py-3.5 px-4">${getBadgeHTML(decision)}</td>
          <td class="py-3.5 px-4 font-semibold text-slate-100">${formatINR(balance)}</td>
          <td class="py-3.5 px-4 text-xs text-slate-300">${esc(overdue)}d</td>
          <td class="py-3.5 px-4 text-xs text-slate-300 max-w-sm">${esc(reason)}</td>
          <td class="py-3.5 px-4 text-xs font-medium ${draftCreated.toLowerCase() === 'yes' || draftCreated.toLowerCase() === 'true' ? 'text-emerald-400' : 'text-slate-500'}">${esc(draftCreated)}</td>
        </tr>
      `;
    })
    .join('');
}

async function fetchDashboardData() {
  const { dataUrl } = getConfig();
  if (!dataUrl) {
    setConnectionStatus(false, 'Setup Required');
    return;
  }

  try {
    setConnectionStatus(false, 'Syncing...');
    const res = await fetch(dataUrl, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const payload = Array.isArray(raw) ? raw[0] : raw;

    state.invoices = Array.isArray(payload.invoices) ? payload.invoices : [];
    state.auditLogs = Array.isArray(payload.audit_logs) ? payload.audit_logs : [];

    updateKPIs();
    renderInvoices();
    renderAuditLogs();

    setConnectionStatus(true, 'Live Connected');
    els.lastSyncedText.textContent = `Last synced: ${new Date().toLocaleTimeString('en-IN')}`;
  } catch (err) {
    setConnectionStatus(false, 'Connection Error');
    showBanner(`<strong>Could not load data:</strong> ${esc(err.message)}. Check that your Data API workflow is Published and CORS is set to <code>*</code>.`, 'error');
  }
}

async function triggerPipeline() {
  const { runUrl } = getConfig();
  if (!runUrl) {
    openSettings();
    showBanner('Please add your <strong>POST /settleflow-run</strong> Production URL first.', 'info');
    return;
  }

  els.runPipelineBtn.disabled = true;
  els.runSpinner.classList.remove('hidden');
  els.runBtnText.textContent = 'Running Pipeline...';

  try {
    const res = await fetch(runUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ triggered_by: 'SettleFlow_Dashboard', timestamp: new Date().toISOString() }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const data = Array.isArray(raw) ? raw[0] : raw;
    const c = data.counts || { DRAFT: 0, HOLD: 0, SKIP: 0 };

    showBanner(
      `<strong>Pipeline executed successfully!</strong> Processed <strong>${data.total_processed ?? 0}</strong> invoices &mdash; <strong>${c.DRAFT ?? 0}</strong> Drafted, <strong>${c.HOLD ?? 0}</strong> Escalated (Telegram), <strong>${c.SKIP ?? 0}</strong> Skipped.`,
      'success'
    );

    await fetchDashboardData();
  } catch (err) {
    showBanner(`<strong>Pipeline run failed:</strong> ${esc(err.message)}. Verify your Main Pipeline workflow is Published and Webhook is active.`, 'error');
  } finally {
    els.runPipelineBtn.disabled = false;
    els.runSpinner.classList.add('hidden');
    els.runBtnText.textContent = 'Run Pipeline Now';
  }
}

function switchTab(tab) {
  state.activeTab = tab;
  if (tab === 'invoices') {
    els.invoicesView.classList.remove('hidden');
    els.auditView.classList.add('hidden');
    els.tabInvoices.className = 'px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white transition';
    els.tabAudit.className = 'px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition';
  } else {
    els.auditView.classList.remove('hidden');
    els.invoicesView.classList.add('hidden');
    els.tabAudit.className = 'px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white transition';
    els.tabInvoices.className = 'px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition';
  }
}

// Event Listeners
els.openSettingsBtn.addEventListener('click', openSettings);
els.closeSettingsBtn.addEventListener('click', closeSettings);
els.cancelSettingsBtn.addEventListener('click', closeSettings);
els.closeBannerBtn.addEventListener('click', () => els.statusBanner.classList.add('hidden'));

els.saveSettingsBtn.addEventListener('click', () => {
  localStorage.setItem(STORAGE_KEYS.DATA_URL, els.dataUrlInput.value.trim());
  localStorage.setItem(STORAGE_KEYS.RUN_URL, els.runUrlInput.value.trim());
  closeSettings();
  fetchDashboardData();
});

els.refreshBtn.addEventListener('click', fetchDashboardData);
els.runPipelineBtn.addEventListener('click', triggerPipeline);
els.tabInvoices.addEventListener('click', () => switchTab('invoices'));
els.tabAudit.addEventListener('click', () => switchTab('audit'));

els.searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderInvoices();
  renderAuditLogs();
});

els.filterSelect.addEventListener('change', (e) => {
  state.statusFilter = e.target.value;
  renderInvoices();
  renderAuditLogs();
});

// Initial load
const cfg = getConfig();
if (cfg.dataUrl) {
  fetchDashboardData();
} else {
  openSettings();
}