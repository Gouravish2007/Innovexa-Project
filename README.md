# SettleFlow (HLT-AUT-33)

Automated B2B invoice follow-up and escalation workflow built with **n8n**, **Google Sheets**, **Gmail**, and **Telegram**.

## Architecture
1. **Triggers:** Daily Schedule (9:00 AM IST), Webhook Trigger, and Manual Trigger.
2. **Data Ingestion:** Reads pending invoice records from the `Invoices` tab in `SettleFlow_DB`.
3. **Smart Rule Engine (`src/decision_engine.js`):** Evaluates payment status, delivery status, active disputes, 3-day follow-up cooldown, and >15-day overdue thresholds.
4. **Action Router (Switch Node):**
   - **SKIP:** Updates invoice status to `Skipped` and logs to `Audit_Log`.
   - **HOLD / ESCALATE:** Flags escalation in Sheets, sends a priority Telegram alert to Finance, and logs to `Audit_Log`.
   - **DRAFT FOLLOW-UP:** Creates a human-in-the-loop Gmail draft, increments follow-up count, updates last follow-up date, and logs to `Audit_Log`.
5. **Error Handling:** System-wide Error Trigger notifies Admin via Telegram on workflow failure.

## Repository Structure
- `data/sample_invoices.json` — B2B test dataset covering all 8 automation edge cases
- `src/decision_engine.js` — Core JavaScript rule engine for the n8n Code Node
- `config/rules.json` — Configurable cooldown, tone, and escalation thresholds