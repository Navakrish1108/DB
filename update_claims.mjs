import XLSX from 'xlsx';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import crypto from 'crypto';

const PATIENT_ID = '62b440d2-0036-4c0e-8e26-e6b29fa02d10';

// Open database
const db = await open({
  filename: './backend/db/dev.db',
  driver: sqlite3.Database
});

// Delete existing claims for this patient
const deleteResult = await db.run('DELETE FROM claim WHERE patient_id = ?', PATIENT_ID);
console.log(`Deleted ${deleteResult.changes} existing claims`);

// Read Excel data
const workbook = XLSX.readFile('attached_assets/MemberClaimsData_Humana_v4_1760520964609.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const data = XLSX.utils.sheet_to_json(worksheet);

const memberRows = data.filter(row => {
  const memberId = row['Member ID'] || row['MEMBER ID'] || row['MemberID'] || row['member_id'];
  return memberId === 'H12345678';
});

// Convert Excel date to JavaScript date
const excelDateToJSDate = (excelDate) => {
  if (!excelDate || isNaN(excelDate)) return null;
  const excelEpoch = new Date(1899, 11, 30);
  const jsDate = new Date(excelEpoch.getTime() + excelDate * 86400000);
  return jsDate.toISOString().split('T')[0];
};

// Insert new claims
let insertedCount = 0;
for (const row of memberRows) {
  const id = crypto.randomUUID();
  const dos = row['DOS'] || row['Date of Service'];
  const dosDate = typeof dos === 'number' ? excelDateToJSDate(dos) : dos;
  
  await db.run(`
    INSERT INTO claim (
      id, claim_id, patient_id, member_id, dos, provider_name,
      treatment_procedure, cpt_hcpcs, diagnosis_icd10, place_of_service,
      payer, units, claim_amount, paid_amount, claim_status,
      deductible_applied_this_claim, rendering_npi, billing_npi, referral_auth_number
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, 
    id,
    row['Claim ID'],
    PATIENT_ID,
    'H12345678',
    dosDate,
    row['Provider'],
    row['Treatment / Procedure'],
    row['CPT/HCPCS']?.toString(),
    row['Diagnosis (ICD-10)'],
    row['Place of Service'],
    row['Payer'],
    row['Units'],
    row['Claim Amount ($)'],
    row['Paid Amount ($)'],
    row['Claim Status'],
    row['Deductible Applied This Claim ($)'],
    row['Rendering NPI']?.toString(),
    row['Billing NPI']?.toString(),
    row['Referral/Auth #']
  );
  insertedCount++;
}

console.log(`Inserted ${insertedCount} new claims`);

// Verify
const claims = await db.all('SELECT * FROM claim WHERE patient_id = ?', PATIENT_ID);
console.log(`\nTotal claims now: ${claims.length}`);
console.log('\nFirst claim:', JSON.stringify(claims[0], null, 2));

await db.close();
