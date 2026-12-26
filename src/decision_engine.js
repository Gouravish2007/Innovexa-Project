// SettleFlow (HLT-AUT-33) - B2B Invoice Follow-Up Decision Engine
// Designed for n8n Code Node (Run Once for All Items)

const COOLDOWN_DAYS = 3;
const ESCALATION_OVERDUE_DAYS = 15;

function parseDate(dateStr) {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function diffInDays(laterDate, earlierDate) {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((laterDate - earlierDate) / msPerDay);
}

function evaluateInvoice(row, today) {
  const amount = Number(row.Amount_INR || 0);
  const paid = Number(row.Paid_Amount_INR || 0);
  const balance = Math.max(0, amount - paid);

  const paymentStatus = String(row.Payment_Status || '').trim().toLowerCase();
  const deliveryStatus = String(row.Delivery_Status || '').trim().toLowerCase();
  const disputeFlag = String(row.Dispute_Flag || '').trim().toLowerCase();
  const followupCount = Number(row.Followup_Count || 0);

  const dueDate = parseDate(row.Due_Date);
  const lastFollowup = parseDate(row.Last_Followup_Date);

  const overdueDays = dueDate ? diffInDays(today, dueDate) : 0;
  const daysSinceLastFollowup = lastFollowup ? diffInDays(today, lastFollowup) : null;

  const baseResult = {
    ...row,
    Balance_INR: balance,
    Overdue_Days: overdueDays,
    Evaluated_At: today.toISOString(),
    Today_Date: today.toISOString().split('T')[0],
    Decision: 'SKIP',
    Workflow_Status: 'Skipped',
    Action_Reason: '',
    New_Followup_Count: followupCount,
    Email_Subject: '',
    Email_Body: '',
    Telegram_Message: '',
    Draft_Created: 'No'
  };

  // Rule 1: Already paid in full
  if (paymentStatus === 'paid' || balance <= 0) {
    baseResult.Action_Reason = 'Already paid in full';
    return baseResult;
  }

  // Rule 2: Delivery not completed
  if (deliveryStatus !== 'delivered') {
    baseResult.Action_Reason = `Delivery pending (${row.Delivery_Status || 'Unknown'})`;
    return baseResult;
  }

  // Rule 3: Active client dispute -> Escalate immediately
  if (disputeFlag === 'yes' || disputeFlag === 'true') {
    baseResult.Decision = 'HOLD';
    baseResult.Workflow_Status = 'Escalated';
    baseResult.Action_Reason = 'Active client dispute flagged — finance review required';
    baseResult.Telegram_Message =
      `[ESCALATION - DISPUTE]\n` +
      `Invoice: ${row.Invoice_ID}\n` +
      `Client: ${row.Client_Name}\n` +
      `Pending Balance: Rs. ${balance.toLocaleString('en-IN')}\n` +
      `Action: Follow-up paused. Resolve dispute before contacting client.`;
    return baseResult;
  }

  // Rule 4: Invoice not overdue yet
  if (overdueDays < 1) {
    baseResult.Action_Reason = `Not yet overdue (Due: ${row.Due_Date})`;
    return baseResult;
  }

  // Rule 5: Cooldown protection against duplicate reminders
  if (daysSinceLastFollowup !== null && daysSinceLastFollowup < COOLDOWN_DAYS) {
    baseResult.Action_Reason = `Cooldown active (last follow-up ${daysSinceLastFollowup} day(s) ago)`;
    return baseResult;
  }

  // Rule 6: Critically overdue (>15 days) -> Escalate to finance
  if (overdueDays > ESCALATION_OVERDUE_DAYS) {
    baseResult.Decision = 'HOLD';
    baseResult.Workflow_Status = 'Escalated';
    baseResult.Action_Reason = `Critically overdue (${overdueDays} days) — manual escalation required`;
    baseResult.Telegram_Message =
      `[ESCALATION - CRITICAL OVERDUE]\n` +
      `Invoice: ${row.Invoice_ID}\n` +
      `Client: ${row.Client_Name}\n` +
      `Overdue By: ${overdueDays} days\n` +
      `Pending Balance: Rs. ${balance.toLocaleString('en-IN')}\n` +
      `Action: Automated reminders halted. Direct finance call recommended.`;
    return baseResult;
  }

  // Rule 7: Eligible for human-approved Gmail draft (1-15 days overdue / partial paid)
  const isPartial = paymentStatus === 'partial' || paid > 0;
  const tone = overdueDays >= 10 || followupCount >= 1 ? 'Firm' : 'Gentle';

  baseResult.Decision = 'DRAFT';
  baseResult.Workflow_Status = 'Drafted';
  baseResult.New_Followup_Count = followupCount + 1;
  baseResult.Draft_Created = 'Yes';
  baseResult.Action_Reason = isPartial
    ? `Partial payment balance reminder (${overdueDays} days overdue, ${tone} tone)`
    : `Overdue payment reminder (${overdueDays} days overdue, ${tone} tone)`;

  baseResult.Email_Subject = isPartial
    ? `Balance Payment Reminder: Invoice ${row.Invoice_ID} (Rs. ${balance.toLocaleString('en-IN')} Pending)`
    : `Payment Reminder: Invoice ${row.Invoice_ID} (${overdueDays} Days Overdue)`;

  baseResult.Email_Body =
    `Hi ${row.Client_Name} Accounts Team,\n\n` +
    `Hope you are doing well.\n\n` +
    (isPartial
      ? `Thank you for the partial payment of Rs. ${paid.toLocaleString('en-IN')} toward Invoice ${row.Invoice_ID}. ` +
        `This is a quick reminder regarding the remaining balance of Rs. ${balance.toLocaleString('en-IN')}, which was due on ${row.Due_Date} (${overdueDays} days overdue).\n\n`
      : `This is a ${tone.toLowerCase()} reminder that Invoice ${row.Invoice_ID} for Rs. ${balance.toLocaleString('en-IN')} was due on ${row.Due_Date} and is currently ${overdueDays} days overdue.\n\n`) +
    `Could you please share an updated payment timeline or UTR reference if already processed?\n\n` +
    `Best regards,\nAccounts Receivable Team\nSettleFlow`;

  return baseResult;
}

const today = new Date();
const items = typeof $input !== 'undefined' ? $input.all() : [];

return items.map((item) => ({
  json: evaluateInvoice(item.json, today)
}));