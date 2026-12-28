# SettleFlow — Automated B2B Accounts Receivable & Escalation Engine

**SettleFlow** is an automated B2B invoice tracking, follow-up, and escalation system built with **n8n**, **Google Sheets**, **Gmail**, **Telegram**, and a live SaaS dashboard deployed on **Vercel**.

Instead of blindly spamming clients with automated payment reminders, SettleFlow evaluates every invoice through a deterministic rule engine—protecting active disputes, in-transit deliveries, and recently contacted accounts while generating human-in-the-loop Gmail drafts and instant Telegram escalations.

🔗 **Live Dashboard (Interactive Demo + Live n8n Connect):** [https://settleflow-chi.vercel.app](https://settleflow-chi.vercel.app)

---

## Live Dashboard Preview

![SettleFlow Live Dashboard](assets/dashboard-live.png)

> **Zero-Setup Judge Testing:** Opening the live Vercel link automatically launches **Interactive Demo Mode** with realistic B2B invoice scenarios. Click **Run Pipeline Now** to execute the decision rules and audit logging immediately—then click it a second time to see the **3-day anti-spam cooldown** protect drafted accounts. Connect a live n8n instance anytime via **API Settings**.

---

## Core Capabilities

* **Human-in-the-Loop Gmail Drafts:** Automatically drafts contextual, partial-payment-aware reminder emails in Gmail rather than auto-sending without finance review.
* **Instant Telegram Escalations:** Routes high-risk invoices (active client disputes or critical 15+ day overdue balances) straight to a Telegram alert bot for immediate manual intervention.
* **Deterministic Guardrails:** Prevents embarrassing follow-ups on paid invoices, undelivered orders (`In Transit`), not-yet-due invoices, and accounts contacted within the last 3 days.
* **Full Audit Trail:** Logs every single pipeline decision (`DRAFT`, `HOLD`, `SKIP`), overdue duration, pending balance, and reason into an append-only `Audit_Log` sheet.
* **Real-Time SaaS Dashboard:** Displays live KPI cards (Outstanding Receivables in ₹ INR, Gmail Drafts Ready, Escalations, Protected/Settled), search & status filters, and one-click pipeline execution.

---

## Decision Engine Rules

Every invoice row is evaluated sequentially against these rules before any outreach occurs:

| Priority | Condition | Decision | Automated Action |
| :--- | :--- | :---: | :--- |
| 1 | `Payment_Status == Paid` or `Balance <= 0` | `SKIP` | Marked settled; no outreach triggered |
| 2 | `Delivery_Status != Delivered` (e.g., `In Transit`) | `SKIP` | Paused until delivery confirmation |
| 3 | `Dispute_Flag == Yes` | `HOLD` | Sends **Telegram Dispute Escalation**; pauses reminders |
| 4 | `Due_Date` is in the future | `SKIP` | Not yet overdue |
| 5 | Overdue by **15 or more days** | `HOLD` | Sends **Telegram Critical Overdue Escalation** for finance call |
| 6 | Contacted within the last **3 days** | `SKIP` | Anti-spam cooldown protection active |
| 7 | Overdue **1–14 days**, delivered, no dispute, outside cooldown | `DRAFT` | Creates personalized **Gmail Draft** & increments `Followup_Count` |

---

## System Architecture & Workflow

```text
[Vercel Dashboard] ──(GET Data API / POST Run Pipeline)──► [n8n Webhook / Schedule Trigger]
                                                                       │
                                                                       ▼
                                                        [Fetch Invoices (Google Sheets)]
                                                                       │
                                                                       ▼
                                                        [Rule Engine (decision_engine.js)]
                                                                       │
                            ┌──────────────────────────────────────────┼──────────────────────────────────────────┐
                            ▼                                          ▼                                          ▼
                         [SKIP]                                     [HOLD]                                     [DRAFT]
              Mark Skipped in Sheets                    Send Telegram Alert Bot                    Create Gmail Reminder Draft
                            │                           Mark Escalated in Sheets                   Update Followup_Count & Date
                            └──────────────────────────────────────────┼──────────────────────────────────────────┘
                                                                       ▼
                                                            [Merge All Branches]
                                                                       │
                                                                       ▼
                                                        [Append to Audit_Log Sheet]
                                                                       │
                                                                       ▼
                                                          [JSON Response to UI]
```

### n8n Orchestration Pipeline
![SettleFlow n8n Workflow](assets/n8n-workflow.png)

---

## Automation Proof (Live Outputs)

### 1. Human-in-the-Loop Gmail Draft (Partial Payment Aware)
Automatically calculates pending balance (e.g., `Rs. 35,000` remaining after a `Rs. 50,000` partial payment) and requests a UTR reference in Gmail Drafts:

![Gmail Draft Reminder](assets/gmail-draft.png)

### 2. Real-Time Telegram Escalation Alerts
Immediately notifies the finance team on active disputes and critical overdue balances while halting automated emails:

![Telegram Escalation Alerts](assets/telegram-alert.png)

---

## Tech Stack

* **Frontend:** HTML5, Tailwind CSS, Vanilla JavaScript (hosted on **Vercel** from `frontend/`)
* **Backend & Rule Engine:** n8n (Webhook Triggers, Schedule Trigger, JavaScript Code Nodes, Switch/Merge Routing, Error Workflow)
* **Data Layer:** Google Sheets (`Invoices` ledger + `Audit_Log` history)
* **Integrations:** Gmail API (Draft creation), Telegram Bot API (Escalation alerts)

---

## Project Structure

```text
Innovexa-Project/
├── frontend/
│   ├── index.html          # Light-theme SaaS dashboard UI
│   └── app.js              # Live n8n API client + Interactive Demo Mode engine
├── assets/
│   ├── dashboard-live.png  # Live Vercel dashboard screenshot
│   ├── n8n-workflow.png    # Complete n8n automation canvas
│   ├── gmail-draft.png     # Automated Gmail draft proof
│   └── telegram-alert.png  # Telegram bot escalation proof
└── README.md               # Documentation & architecture overview
```

---

## Running Locally or Connecting Live n8n

1. **Try Instantly (No Setup):** Visit [https://settleflow-chi.vercel.app](https://settleflow-chi.vercel.app) and click **Run Pipeline Now** in Interactive Demo Mode.
2. **Connect Your Live n8n Backend:**
   * Ensure your n8n **Data API** (`GET`) and **Main Pipeline** (`POST`) workflows are active with CORS enabled.
   * Click **API Settings** in the top-right corner of the dashboard.
   * Paste both Production Webhook URLs and click **Save & Connect**.
   * The status badge switches from **Interactive Demo** to **Live Connected**, syncing directly with your Google Sheet, Gmail Drafts, and Telegram Bot.




## Live Evaluation Notes

- Connected Accounts: Google Sheets, Gmail, and Telegram are linked to my account for security.
- Live Output: Clicking "Run Pipeline Now" on the dashboard updates the KPIs and Audit Log in real time via n8n.
- Emails & Alerts: Generated Gmail drafts and Telegram alerts go to my connected account. Verification screenshots are available in the assets folder.
- Fresh Data: The Google Sheet has been reset to a fresh state (8 invoices, 0 audit logs) for evaluation.
- Testing Behaviour: The first run creates 2 Gmail drafts and 2 Telegram alerts. Running it a second time creates 0 duplicates because of the 3-day cooldown and escalation checks.