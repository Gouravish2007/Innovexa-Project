// SettleFlow (HLT-AUT-33) - Automated Rule Engine & Edge-Case Test Suite
// Simulates the n8n Code Node ($input.all()) locally to verify all 8 B2B scenarios

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT_DIR = path.join(__dirname, '..');
const DATA_PATH = path.join(ROOT_DIR, 'data', 'sample_invoices.json');
const CONFIG_PATH = path.join(ROOT_DIR, 'config', 'rules.json');
const ENGINE_PATH = path.join(ROOT_DIR, 'src', 'decision_engine.js');

function readJsonFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

function loadAndRunEngine(invoices) {
  const engineSource = fs.readFileSync(ENGINE_PATH, 'utf8');
  const mockN8nInput = {
    all: () => invoices.map((row) => ({ json: { ...row } }))
  };

  const executeCodeNode = new Function('$input', engineSource);
  const results = executeCodeNode(mockN8nInput);

  assert.ok(Array.isArray(results), 'Engine must return an array of n8n items');
  return results.map((item) => item.json);
}

function verifyConfigIntegrity(config) {
  assert.strictEqual(config.project, 'SettleFlow', 'Project name mismatch in rules.json');
  assert.strictEqual(config.problem_statement_id, 'HLT-AUT-33', 'Problem statement ID mismatch');
  assert.strictEqual(config.automation_rules.cooldown_days, 3, 'Cooldown threshold must be 3 days');
  assert.strictEqual(config.automation_rules.escalation_overdue_days, 15, 'Escalation threshold must be 15 days');

  ['SKIP', 'HOLD', 'DRAFT'].forEach((branch) => {
    assert.ok(
      config.routing_branches && config.routing_branches[branch],
      `Missing routing branch definition for ${branch}`
    );
  });
}

const EXPECTED_SCENARIOS = [
  {
    invoiceId: 'INV-2601',
    label: 'Already Paid Invoice',
    decision: 'SKIP',
    workflowStatus: 'Skipped',
    balance: 0,
    draftCreated: 'No',
    newFollowupCount: 0,
    reasonIncludes: 'Already paid',
    expectEmail: false,
    expectTelegram: false
  },
  {
    invoiceId: 'INV-2602',
    label: 'Delivery Pending (In Transit)',
    decision: 'SKIP',
    workflowStatus: 'Skipped',
    balance: 45000,
    draftCreated: 'No',
    newFollowupCount: 0,
    reasonIncludes: 'Delivery pending',
    expectEmail: false,
    expectTelegram: false
  },
  {
    invoiceId: 'INV-2603',
    label: 'Active Client Dispute Escalation',
    decision: 'HOLD',
    workflowStatus: 'Escalated',
    balance: 120000,
    draftCreated: 'No',
    newFollowupCount: 0,
    reasonIncludes: 'Active client dispute',
    expectEmail: false,
    expectTelegram: true,
    telegramIncludes: 'ESCALATION - DISPUTE'
  },
  {
    invoiceId: 'INV-2604',
    label: '3-Day Cooldown Protection',
    decision: 'SKIP',
    workflowStatus: 'Skipped',
    balance: 32000,
    draftCreated: 'No',
    newFollowupCount: 1,
    reasonIncludes: 'Cooldown active',
    expectEmail: false,
    expectTelegram: false
  },
  {
    invoiceId: 'INV-2605',
    label: 'Future Due Date (Not Yet Overdue)',
    decision: 'SKIP',
    workflowStatus: 'Skipped',
    balance: 18500,
    draftCreated: 'No',
    newFollowupCount: 0,
    reasonIncludes: 'Not yet overdue',
    expectEmail: false,
    expectTelegram: false
  },
  {
    invoiceId: 'INV-2606',
    label: 'Standard Overdue Reminder (Gentle Draft)',
    decision: 'DRAFT',
    workflowStatus: 'Drafted',
    balance: 54000,
    draftCreated: 'Yes',
    newFollowupCount: 1,
    reasonIncludes: 'Gentle tone',
    expectEmail: true,
    emailSubjectIncludes: 'Payment Reminder: Invoice INV-2606',
    emailBodyIncludes: '54,000',
    expectTelegram: false
  },
  {
    invoiceId: 'INV-2607',
    label: 'Partial Payment Balance Reminder (Firm Draft)',
    decision: 'DRAFT',
    workflowStatus: 'Drafted',
    balance: 35000,
    draftCreated: 'Yes',
    newFollowupCount: 2,
    reasonIncludes: 'Partial payment balance reminder',
    expectEmail: true,
    emailSubjectIncludes: 'Balance Payment Reminder: Invoice INV-2607',
    emailBodyIncludes: 'partial payment',
    expectTelegram: false
  },
  {
    invoiceId: 'INV-2608',
    label: 'Critically Overdue (>15 Days) Escalation',
    decision: 'HOLD',
    workflowStatus: 'Escalated',
    balance: 210000,
    draftCreated: 'No',
    newFollowupCount: 2,
    reasonIncludes: 'Critically overdue',
    expectEmail: false,
    expectTelegram: true,
    telegramIncludes: 'ESCALATION - CRITICAL OVERDUE'
  }
];

function runTestSuite() {
  console.log('\n=== SettleFlow (HLT-AUT-33) Rule Engine Verification ===\n');

  const config = readJsonFile(CONFIG_PATH);
  verifyConfigIntegrity(config);
  console.log('[PASS] Config integrity verified (config/rules.json)');

  const invoices = readJsonFile(DATA_PATH);
  assert.strictEqual(invoices.length, EXPECTED_SCENARIOS.length, 'Dataset must contain 8 edge-case invoices');

  const results = loadAndRunEngine(invoices);
  const resultMap = new Map(results.map((r) => [r.Invoice_ID, r]));

  let passed = 0;
  let failed = 0;
  const counts = { SKIP: 0, HOLD: 0, DRAFT: 0 };

  for (const expected of EXPECTED_SCENARIOS) {
    const actual = resultMap.get(expected.invoiceId);
    try {
      assert.ok(actual, `Missing engine output for ${expected.invoiceId}`);
      assert.strictEqual(actual.Decision, expected.decision, 'Decision mismatch');
      assert.strictEqual(actual.Workflow_Status, expected.workflowStatus, 'Workflow_Status mismatch');
      assert.strictEqual(actual.Balance_INR, expected.balance, 'Balance_INR mismatch');
      assert.strictEqual(actual.Draft_Created, expected.draftCreated, 'Draft_Created mismatch');
      assert.strictEqual(actual.New_Followup_Count, expected.newFollowupCount, 'New_Followup_Count mismatch');
      assert.ok(
        actual.Action_Reason.includes(expected.reasonIncludes),
        `Expected reason to include "${expected.reasonIncludes}", got "${actual.Action_Reason}"`
      );

      if (expected.expectEmail) {
        assert.ok(actual.Email_Subject.includes(expected.emailSubjectIncludes), 'Email_Subject mismatch');
        assert.ok(actual.Email_Body.includes(expected.emailBodyIncludes), 'Email_Body mismatch');
      } else {
        assert.strictEqual(actual.Email_Subject, '', 'Email_Subject should be empty');
        assert.strictEqual(actual.Email_Body, '', 'Email_Body should be empty');
      }

      if (expected.expectTelegram) {
        assert.ok(actual.Telegram_Message.includes(expected.telegramIncludes), 'Telegram_Message mismatch');
      } else {
        assert.strictEqual(actual.Telegram_Message, '', 'Telegram_Message should be empty');
      }

      counts[actual.Decision] += 1;
      passed += 1;
      console.log(
        `[PASS] ${expected.invoiceId} | ${actual.Decision.padEnd(5)} | Bal: Rs.${String(actual.Balance_INR).padStart(6)} | ${expected.label}`
      );
    } catch (err) {
      failed += 1;
      console.error(`[FAIL] ${expected.invoiceId} (${expected.label}): ${err.message}`);
    }
  }

  console.log('\n--- Routing Summary ---');
  console.log(`SKIP: ${counts.SKIP} | HOLD (Escalate): ${counts.HOLD} | DRAFT (Gmail): ${counts.DRAFT}`);
  console.log(`Total Passed: ${passed}/${EXPECTED_SCENARIOS.length}`);

  if (failed > 0 || counts.SKIP !== 4 || counts.HOLD !== 2 || counts.DRAFT !== 2) {
    console.error('\nTest suite failed. Fix decision_engine.js before importing into n8n.');
    process.exit(1);
  }

  console.log('\nAll 8 B2B edge cases verified. Ready for n8n workflow deployment.\n');
}

runTestSuite();