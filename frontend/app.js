const STORAGE_KEYS = {
  DATA_URL: 'settleflow_data_api_url',
  RUN_URL: 'settleflow_run_pipeline_url',
};

const DEMO_SEED_INVOICES = [
  {
    Invoice_ID: 'INV-2601',
    Client_Name: 'Sharma Steel Works',
    Client_Email: 'accounts@sharmasteel.example',
    Amount_INR: 50000,
    Paid_Amount_INR: 50000,
    Due_Date: '2026-12-15',
    Delivery_Status: 'Delivered',
    Payment_Status: 'Paid',
    Dispute_Flag: 'No',
    Last_Followup_Date: '',
    Followup_Count: 0,
    Workflow_Status: 'Skipped',
    Action_Reason: 'Already paid in full',
  },
  {
    Invoice_ID: 'INV-2602',
    Client_Name: 'Patel Packaging',
    Client_Email: 'billing@patelpack.example',
    Amount_INR: 45000,
    Paid_Amount_INR: 0,
    Due_Date: '2026-12-20',
    Delivery_Status: 'In Transit',
    Payment_Status: 'Unpaid',
    Dispute_Flag: 'No',
    Last_Followup_Date: '',
    Followup_Count: 0,
    Workflow_Status: 'Skipped',
    Action_Reason: 'Delivery pending (In Transit)',
  },
  {
    Invoice_ID: 'INV-2603',
    Client_Name: 'Verma Electronics',
    Client_Email: 'finance@vermaelec.example',
    Amount_INR: 120000,
    Paid_Amount_INR: 0,
    Due_Date: '2026-12-18',
    Delivery_Status: 'Delivered',
    Payment_Status: 'Unpaid',
    Dispute_Flag: 'Yes',
    Last_Followup_Date: '',
    Followup_Count: 0,
    Workflow_Status: 'Escalated',
    Action_Reason: 'Active client dispute flagged — finance review required',
  },
  {
    Invoice_ID: 'INV-2604',
    Client_Name: 'Apex Textiles',
    Client_Email: 'payables@apextextiles.example',
    Amount_INR: 32000,
    Paid_Amount_INR: 0,
    Due_Date: '2026-12-19',
    Delivery_Status: 'Delivered',
    Payment_Status: 'Unpaid',
    Dispute_Flag: 'No',
    Last_Followup_Date: '2026-12-20',
    Followup_Count: 1,
    Workflow_Status: 'Drafted',
    Action_Reason: 'Eligible for polite reminder (8 days overdue) — Gmail draft created',
  },
  {
    Invoice_ID: 'INV-2605',
    Client_Name: 'Metro Logistics',
    Client_Email: 'accounts@metrologistics.example',
    Amount_INR: 18500,
    Paid_Amount_INR: 0,
    Due_Date: '2026-12-30',
    Delivery_Status: 'Delivered',
    Payment_Status: 'Unpaid',
    Dispute_Flag: 'No',
    Last_Followup_Date: '',
    Followup_Count: 0,
    Workflow_Status: 'Skipped',
    Action_Reason: 'Not yet overdue (Due: 2026-12-30)',
  },
  {
    Invoice_ID: 'INV-2606',
    Client_Name: 'Kisan Agro Traders',
    Client_Email: 'billing@kisanagro.example',
    Amount_INR: 54000,
    Paid_Amount_INR: 0,
    Due_Date: '2026-12-22',
    Delivery_Status: 'Delivered',
    Payment_Status: 'Unpaid',
    Dispute_Flag: 'No',
    Last_Followup_Date: '2026-12-26',
    Followup_Count: 1,
    Workflow_Status: 'Skipped',
    Action_Reason: 'Cooldown active (last follow-up 1 day(s) ago)',
  },
  {
    Invoice_ID: 'INV-2607',
    Client_Name: 'Zenith Plastics',
    Client_Email: 'finance@zenithplastics.example',
    Amount_INR: 85000,
    Paid_Amount_INR: 50000,
    Due_Date: '2026-12-15',
    Delivery_Status: 'Delivered',
    Payment_Status: 'Partial',
    Dispute_Flag: 'No',
    Last_Followup_Date: '2026-12-20',
    Followup_Count: 2,
    Workflow_Status: 'Drafted',
    Action_Reason: 'Partial balance ₹35,000 overdue (12 days) — Gmail draft created',
  },
  {
    Invoice_ID: 'INV-2608',
    Client_Name: 'Royal Hardware Co',
    Client_Email: 'accounts@royalhardware.example',
    Amount_INR: 210000,
    Paid_Amount_INR: 0,
    Due_Date: '2026-12-04',
    Delivery_Status: 'Delivered',
    Payment_Status: 'Unpaid',
    Dispute_Flag: 'No',
    Last_Followup_Date: '2026-12-15',
    Followup_Count: 2,
    Workflow_Status: 'Escalated',
    Action_Reason: 'Critical overdue (23 days) — Telegram escalation sent',
  },
];

const DEMO_SEED_AUDIT_LOGS = [
  {
    Timestamp: '2026-12-27T09:30:00.000Z',
    Invoice_ID: 'INV-2608',
    Client_Name: 'Royal Hardware Co',
    Decision: 'HOLD',
    Balance_INR: 210000,
    Overdue_Days: 23,
    Action_Reason: 'Critical overdue (23 days) — Telegram escalation sent',
    Draft_Created: 'No',
  },
  {
    Timestamp: '2026-12-27T09:30:00.000Z',
    Invoice_ID: 'INV-2607',
    Client_Name: 'Zenith Plastics',
    Decision: 'DRAFT',
    Balance_INR: 35000,
    Overdue_Days: 12,
    Action_Reason: 'Partial balance overdue (12 days) — Gmail draft created',
    Draft_Created: 'Yes',
  },
  {
    Timestamp: '2026-12-27T09:30:00.000Z',
    Invoice_ID: 'INV-2604',
    Client_Name: 'Apex Textiles',
    Decision: 'DRAFT',
    Balance_INR: 32000,
    Overdue_Days: 8,
    Action_Reason: 'Eligible for polite reminder (8 days overdue) — Gmail draft created',
    Draft_Created: 'Yes',
  },
  {
    Timestamp: '2026-12-27T09:30:00.000Z',
    Invoice_ID: 'INV-2603',
    Client_Name: 'Verma Electronics',
    Decision: 'HOLD',
    Balance_INR: 120000,
    Overdue_Days: 9,
    Action_Reason: 'Active client dispute flagged — Telegram escalation sent',
    Draft_Created: 'No',
  },
  {
    Timestamp: '2026-12-27T09:30:00.000Z',
    Invoice_ID: 'INV-2606',
    Client_Name: 'Kisan Agro Traders',
    Decision: 'SKIP',
    Balance_INR: 54000,
    Overdue_Days: 5,
    Action_Reason: 'Cooldown active (last follow-up 1 day(s) ago)',
    Draft_Created: 'No',
  },
  {
    Timestamp: '2026-12-27T09:30:00.000Z',
    Invoice_ID: 'INV-2602',
    Client_Name: 'Patel Packaging',
    Decision: 'SKIP',
    Balance_INR: 45000,
    Overdue_Days: 7,
    Action_Reason: 'Delivery pending (In Transit)',
    Draft_Created: 'No',
  },
];

let state = {
  invoices: [],
  auditLogs: [],
  activeTab: 'invoices',
  searchQuery: '',
  statusFilter: 'ALL',
  demoMode: false,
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
    DRAFT: 'bg-blue-50 text-blue-700 border-blue-200',
    HOLD: 'bg-rose-50 text-rose-700 border-rose-200',
    SKIP: 'bg-slate-100 text-slate-600 border-slate-200',
    PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    OTHER: 'bg-amber-50 text-amber-700 border-amber-200',
  };
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[cat]}">${esc(label)}</span>`;
}

function showBanner(message, type = 'info') {
  const styles = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    error: 'bg-rose-50 border-rose-200 text-rose-800',
    info: 'bg-indigo-50 border-indigo-200 text-indigo-800',
  };
  els.statusBanner.className = `rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-4 ${styles[type] || styles.info}`;
  els.statusBannerText.innerHTML = message;
  els.statusBanner.classList.remove('hidden');
}

function setConnectionStatus(mode, text) {
  const styles = {
    live: {
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
    },
    demo: {
      badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      dot: 'bg-indigo-500',
    },
    warn: {
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    },
  };
  const cfg = styles[mode] || styles.warn;
  els.connectionBadge.className = `inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.badge}`;
  els.connectionBadge.innerHTML = `<span class="w-2 h-2 rounded-full ${cfg.dot}"></span>${esc(text)}`;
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

function loadDemoMode() {
  state.demoMode = true;
  state.invoices = JSON.parse(JSON.stringify(DEMO_SEED_INVOICES));
  state.auditLogs = JSON.parse(JSON.stringify(DEMO_SEED_AUDIT_LOGS));

  updateKPIs();
  renderInvoices();
  renderAuditLogs();

  setConnectionStatus('demo', 'Interactive Demo');
  els.lastSyncedText.textContent = 'Demo snapshot loaded • Connect n8n in API Settings for live sync';
  showBanner(
    '<strong>Interactive Demo Mode active.</strong> Click <strong>Run Pipeline Now</strong> to test the rule engine &amp; 3-day cooldown live, or open <strong>API Settings</strong> to connect your n8n webhooks.',
    'info'
  );
}

function simulateDemoPipelineRun() {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const counts = { DRAFT: 0, HOLD: 0, SKIP: 0 };
  const newLogs = [];

  state.invoices = state.invoices.map((inv) => {
    const balance = getInvoiceBalance(inv);
    const due = new Date(inv.Due_Date + 'T00:00:00Z');
    const overdueDays = Math.floor((now - due) / (1000 * 60 * 60 * 24));
    const lastDate = inv.Last_Followup_Date ? new Date(inv.Last_Followup_Date + 'T00:00:00Z') : null;
    const daysSinceLast = lastDate ? Math.floor((now - lastDate) / (1000 * 60 * 60 * 24)) : 999;

    let decision = 'SKIP';
    let workflowStatus = 'Skipped';
    let reason = '';
    let draftCreated = 'No';
    let updated = { ...inv };

    if (String(inv.Payment_Status).toLowerCase() === 'paid' || balance <= 0) {
      reason = 'Already paid in full';
    } else if (String(inv.Delivery_Status).toLowerCase() !== 'delivered') {
      reason = `Delivery pending (${inv.Delivery_Status})`;
    } else if (String(inv.Dispute_Flag).toLowerCase() === 'yes') {
      decision = 'HOLD';
      workflowStatus = 'Escalated';
      reason = 'Active client dispute flagged — Telegram escalation triggered';
    } else if (overdueDays <= 0) {
      reason = `Not yet overdue (Due: ${inv.Due_Date})`;
    } else if (overdueDays >= 15) {
      decision = 'HOLD';
      workflowStatus = 'Escalated';
      reason = `Critical overdue (${overdueDays} days) — Telegram escalation triggered`;
    } else if (daysSinceLast < 3) {
      reason = `Cooldown active (last follow-up ${Math.max(0, daysSinceLast)} day(s) ago)`;
    } else {
      decision = 'DRAFT';
      workflowStatus = 'Drafted';
      draftCreated = 'Yes';
      updated.Followup_Count = (parseInt(inv.Followup_Count, 10) || 0) + 1;
      updated.Last_Followup_Date = todayStr;
      reason = `Reminder #${updated.Followup_Count} drafted (${overdueDays}d overdue) — ready for human review`;
    }

    counts[decision]++;
    updated.Workflow_Status = workflowStatus;
    updated.Action_Reason = reason;

    newLogs.push({
      Timestamp: now.toISOString(),
      Invoice_ID: inv.Invoice_ID,
      Client_Name: inv.Client_Name,
      Decision: decision,
      Balance_INR: balance,
      Overdue_Days: Math.max(0, overdueDays),
      Action_Reason: reason,
      Draft_Created: draftCreated,
    });

    return updated;
  });

  state.auditLogs = [...newLogs, ...state.auditLogs];
  updateKPIs();
  renderInvoices();
  renderAuditLogs();
  els.lastSyncedText.textContent = `Demo pipeline ran at ${now.toLocaleTimeString('en-IN')}`;

  showBanner(
    `<strong>Demo Pipeline executed!</strong> Processed <strong>${state.invoices.length}</strong> invoices &mdash; <strong>${counts.DRAFT}</strong> Drafted, <strong>${counts.HOLD}</strong> Escalated, <strong>${counts.SKIP}</strong> Skipped. <em>(Run again to see the 3-day cooldown protect drafted clients!)</em>`,
    'success'
  );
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
    els.invoicesTableBody.innerHTML = '<tr><td colspan="7" class="py-10 text-center text-slate-400 text-sm">No matching invoices found.</td></tr>';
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
          ? `<div class="text-[11px] text-amber-600 font-medium">Paid ${formatINR(paid)} of ${formatINR(amount)}</div>`
          : paid > 0 && balance === 0
          ? `<div class="text-[11px] text-emerald-600 font-medium">Settled (${formatINR(amount)})</div>`
          : '';

      return `
        <tr class="hover:bg-slate-50/90 transition">
          <td class="py-3.5 px-4 font-mono text-xs font-semibold text-indigo-600">${esc(id)}</td>
          <td class="py-3.5 px-4">
            <div class="font-semibold text-slate-900">${esc(client)}</div>
            ${email ? `<div class="text-xs text-slate-500">${esc(email)}</div>` : ''}
          </td>
          <td class="py-3.5 px-4">
            <div class="font-semibold text-slate-900">${formatINR(balance)}</div>
            ${partialNote}
          </td>
          <td class="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">${esc(dueDate)}</td>
          <td class="py-3.5 px-4">${getBadgeHTML(status)}</td>
          <td class="py-3.5 px-4 text-xs font-medium text-slate-600">${esc(reminders)}</td>
          <td class="py-3.5 px-4 text-xs text-slate-600 max-w-xs truncate" title="${esc(notes)}">${esc(notes)}</td>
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
    els.auditTableBody.innerHTML = '<tr><td colspan="8" class="py-10 text-center text-slate-400 text-sm">No audit logs found.</td></tr>';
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
      const isDraft = draftCreated.toLowerCase() === 'yes' || draftCreated.toLowerCase() === 'true';

      return `
        <tr class="hover:bg-slate-50/90 transition">
          <td class="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">${esc(ts)}</td>
          <td class="py-3.5 px-4 font-mono text-xs font-semibold text-indigo-600">${esc(id)}</td>
          <td class="py-3.5 px-4 font-semibold text-slate-900">${esc(client)}</td>
          <td class="py-3.5 px-4">${getBadgeHTML(decision)}</td>
          <td class="py-3.5 px-4 font-semibold text-slate-900">${formatINR(balance)}</td>
          <td class="py-3.5 px-4 text-xs text-slate-600">${esc(overdue)}d</td>
          <td class="py-3.5 px-4 text-xs text-slate-600 max-w-sm">${esc(reason)}</td>
          <td class="py-3.5 px-4 text-xs font-semibold ${isDraft ? 'text-emerald-600' : 'text-slate-400'}">${esc(draftCreated)}</td>
        </tr>
      `;
    })
    .join('');
}

async function fetchDashboardData() {
  const { dataUrl } = getConfig();
  if (!dataUrl) {
    loadDemoMode();
    return;
  }

  state.demoMode = false;
  try {
    setConnectionStatus('warn', 'Syncing...');
    const res = await fetch(dataUrl, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const payload = Array.isArray(raw) ? raw[0] : raw;

    state.invoices = Array.isArray(payload.invoices) ? payload.invoices : [];
    state.auditLogs = Array.isArray(payload.audit_logs) ? payload.audit_logs : [];

    updateKPIs();
    renderInvoices();
    renderAuditLogs();

    setConnectionStatus('live', 'Live Connected');
    els.lastSyncedText.textContent = `Last synced: ${new Date().toLocaleTimeString('en-IN')}`;
  } catch (err) {
    setConnectionStatus('warn', 'Connection Error');
    showBanner(
      `<strong>Could not load live data:</strong> ${esc(err.message)}. Check that your Data API workflow is Published and CORS is set to <code>*</code>.`,
      'error'
    );
  }
}

async function triggerPipeline() {
  const { runUrl } = getConfig();

  if (state.demoMode || !runUrl) {
    els.runPipelineBtn.disabled = true;
    els.runSpinner.classList.remove('hidden');
    els.runBtnText.textContent = 'Running Demo...';
    setTimeout(() => {
      simulateDemoPipelineRun();
      els.runPipelineBtn.disabled = false;
      els.runSpinner.classList.add('hidden');
      els.runBtnText.textContent = 'Run Pipeline Now';
    }, 600);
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
    showBanner(
      `<strong>Pipeline run failed:</strong> ${esc(err.message)}. Verify your Main Pipeline workflow is Published and Webhook is active.`,
      'error'
    );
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
    els.tabInvoices.className = 'px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white shadow-xs transition';
    els.tabAudit.className = 'px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200/70 transition';
    els.invoicesTabCount.className = 'ml-1 px-1.5 py-0.5 rounded-full text-[11px] bg-white/20';
    els.auditTabCount.className = 'ml-1 px-1.5 py-0.5 rounded-full text-[11px] bg-slate-200/80 text-slate-700';
  } else {
    els.auditView.classList.remove('hidden');
    els.invoicesView.classList.add('hidden');
    els.tabAudit.className = 'px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white shadow-xs transition';
    els.tabInvoices.className = 'px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200/70 transition';
    els.auditTabCount.className = 'ml-1 px-1.5 py-0.5 rounded-full text-[11px] bg-white/20';
    els.invoicesTabCount.className = 'ml-1 px-1.5 py-0.5 rounded-full text-[11px] bg-slate-200/80 text-slate-700';
  }
}

// Event Listeners
els.openSettingsBtn.addEventListener('click', openSettings);
els.closeSettingsBtn.addEventListener('click', closeSettings);
els.cancelSettingsBtn.addEventListener('click', closeSettings);
els.closeBannerBtn.addEventListener('click', () => els.statusBanner.classList.add('hidden'));

els.saveSettingsBtn.addEventListener('click', () => {
  const dataUrl = els.dataUrlInput.value.trim();
  const runUrl = els.runUrlInput.value.trim();
  localStorage.setItem(STORAGE_KEYS.DATA_URL, dataUrl);
  localStorage.setItem(STORAGE_KEYS.RUN_URL, runUrl);
  closeSettings();
  if (dataUrl) {
    els.statusBanner.classList.add('hidden');
    fetchDashboardData();
  } else {
    loadDemoMode();
  }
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

// Initial load: Live if configured, otherwise Interactive Demo Mode
const cfg = getConfig();
if (cfg.dataUrl) {
  fetchDashboardData();
} else {
  loadDemoMode();
}