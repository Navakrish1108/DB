import Database from 'better-sqlite3';
import crypto from 'crypto';

const db = new Database('./backend/db/dev.db');
const PATIENT_ID = '62b440d2-0036-4c0e-8e26-e6b29fa02d10';
const PLAN_ID = 'plan-ppo-001';

// Calculate 90 days from today
const today = new Date();
const effectiveDate = today.toISOString().split('T')[0];
const expirationDate = new Date(today.setDate(today.getDate() + 90)).toISOString().split('T')[0];

// 1. Add Authorization for Indiana East Hospital MRI
const authId = crypto.randomUUID();
db.prepare(`
  INSERT INTO authorization (
    id, patient_id, auth_number, auth_status, hospital_name,
    cpt_code, diagnosis_code, effective_date, expiration_date, notes
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`).run(
  authId,
  PATIENT_ID,
  'AUTH-MRI-' + Date.now(),
  'Approved',
  'Indiana East Hospital',
  '70551',
  'R51',
  effectiveDate,
  expirationDate,
  'Prior authorization approved for MRI - valid for 90 days'
);

console.log('✓ Authorization added for Indiana East Hospital MRI');
console.log(`  Auth ID: ${authId}`);
console.log(`  Effective: ${effectiveDate} to ${expirationDate}`);

// 2. Add MRI (70551) to CPT code table if not exists
db.prepare(`
  INSERT OR IGNORE INTO cpt_code (code, description, category_id, requires_prior_auth)
  VALUES (?, ?, ?, ?)
`).run('70551', 'MRI Brain without contrast', 'cat-imaging', 1);

// 3. Add Back Surgery (63047) to CPT code table if not exists
db.prepare(`
  INSERT OR IGNORE INTO cpt_code (code, description, category_id, requires_prior_auth)
  VALUES (?, ?, ?, ?)
`).run('63047', 'Laminectomy with foraminotomy (back surgery)', '979092b0-5e5a-41d7-904f-204c16440d04', 1);

console.log('✓ CPT codes added/updated');

// 4. Add benefit rules for MRI across different POS
const mriRules = [
  { pos: '21', posName: 'Inpatient', copay: 0, coinsurance: '20%', allowed: 1500, auth: 1 },
  { pos: '22', posName: 'Outpatient', copay: 150, coinsurance: '0%', allowed: 1200, auth: 1 },
  { pos: '31', posName: 'SNF', copay: 50, coinsurance: '10%', allowed: 1100, auth: 1 },
  { pos: '24', posName: 'ASC', copay: 100, coinsurance: '0%', allowed: 1000, auth: 1 },
  { pos: '11-PCP', posName: 'PCP Office', copay: 30, coinsurance: '0%', allowed: 800, auth: 0 },
  { pos: '11-SPEC', posName: 'Specialist Office', copay: 50, coinsurance: '0%', allowed: 900, auth: 1 }
];

console.log('\n✓ Adding MRI (70551) benefit rules:');
mriRules.forEach(rule => {
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO plan_service_rules (
      id, plan_id, cpt_code, place_of_service, copay_amount, coinsurance_percent,
      allowed_amount, requires_authorization, referral_required
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, PLAN_ID, '70551', rule.posName, rule.copay, rule.coinsurance,
    rule.allowed, rule.auth, rule.pos.includes('PCP') ? 'No' : 'Yes'
  );
  console.log(`  - ${rule.posName}: Copay $${rule.copay}, Coinsurance ${rule.coinsurance}, Allowed $${rule.allowed}, Auth: ${rule.auth ? 'Required' : 'Not Required'}`);
});

// 5. Add benefit rules for Back Surgery across different POS
const surgeryRules = [
  { pos: '21', posName: 'Inpatient', copay: 0, coinsurance: '20%', allowed: 25000, auth: 1 },
  { pos: '22', posName: 'Outpatient', copay: 500, coinsurance: '10%', allowed: 18000, auth: 1 },
  { pos: '31', posName: 'SNF', copay: 100, coinsurance: '15%', allowed: 15000, auth: 1 },
  { pos: '24', posName: 'ASC', copay: 300, coinsurance: '10%', allowed: 16000, auth: 1 },
  { pos: '11-PCP', posName: 'PCP Office', copay: 0, coinsurance: '0%', allowed: 0, auth: 1 },
  { pos: '11-SPEC', posName: 'Specialist Office', copay: 100, coinsurance: '20%', allowed: 2000, auth: 1 }
];

console.log('\n✓ Adding Back Surgery (63047) benefit rules:');
surgeryRules.forEach(rule => {
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO plan_service_rules (
      id, plan_id, cpt_code, place_of_service, copay_amount, coinsurance_percent,
      allowed_amount, requires_authorization, referral_required
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, PLAN_ID, '63047', rule.posName, rule.copay, rule.coinsurance,
    rule.allowed, rule.auth, rule.pos.includes('PCP') ? 'No' : 'Yes'
  );
  console.log(`  - ${rule.posName}: Copay $${rule.copay}, Coinsurance ${rule.coinsurance}, Allowed $${rule.allowed}, Auth: ${rule.auth ? 'Required' : 'Not Required'}`);
});

// 6. Verify the data
const authCount = db.prepare('SELECT COUNT(*) as count FROM authorization WHERE patient_id = ?').get(PATIENT_ID);
const mriRulesCount = db.prepare('SELECT COUNT(*) as count FROM plan_service_rules WHERE cpt_code = ? AND plan_id = ?').get('70551', PLAN_ID);
const surgeryRulesCount = db.prepare('SELECT COUNT(*) as count FROM plan_service_rules WHERE cpt_code = ? AND plan_id = ?').get('63047', PLAN_ID);

console.log('\n✓ Data Summary:');
console.log(`  - Authorizations for patient: ${authCount.count}`);
console.log(`  - MRI benefit rules: ${mriRulesCount.count}`);
console.log(`  - Back Surgery benefit rules: ${surgeryRulesCount.count}`);

db.close();
console.log('\n✅ All data added successfully!');
