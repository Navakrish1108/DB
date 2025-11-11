import XLSX from 'xlsx';

// Read Excel data
const workbook = XLSX.readFile('attached_assets/MemberClaimsData_Humana_v4_1760520964609.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const data = XLSX.utils.sheet_to_json(worksheet);

const memberRows = data.filter(row => {
  const memberId = row['Member ID'] || row['MEMBER ID'] || row['MemberID'] || row['member_id'];
  return memberId === 'H12345678';
});

// Get first row for demographics (they should all be the same)
const firstRow = memberRows[0];

// Convert Excel date to JavaScript date
// Excel date is days since 1900-01-01 (with leap year bug)
const excelDateToJSDate = (excelDate) => {
  if (!excelDate || isNaN(excelDate)) return null;
  // Excel date serial number - account for Excel's 1900 leap year bug
  const excelEpoch = new Date(1899, 11, 30); // Dec 30, 1899
  const jsDate = new Date(excelEpoch.getTime() + excelDate * 86400000);
  return jsDate.toISOString().split('T')[0];
};

const dob = excelDateToJSDate(firstRow.DOB);

// Parse address
const address = firstRow.Address || '';
const addressParts = address.split(',').map(s => s.trim());
const street = addressParts[0] || '';
const city = addressParts[1] || '';
const zipMatch = address.match(/(\d{5})/);
const zip = zipMatch ? zipMatch[1] : '';

// Split name
const fullName = firstRow.Name || '';
const nameParts = fullName.split(' ');
const firstName = nameParts[0] || '';
const lastName = nameParts.slice(1).join(' ') || '';

const memberUpdate = {
  member_id: 'H12345678',
  first_name: firstName,
  last_name: lastName,
  birth_date: dob,
  ssn: firstRow.SSN,
  phone: firstRow['Phone/CallBack number'],
  address_line: street,
  city: city,
  state: firstRow.State,
  zip: zip,
  copay: firstRow['Copay ($)'],
  coinsurance: firstRow['Coinsurance (%)'],
  deductible_met: firstRow['Deductible Met ($)'],
  deductible_balance: firstRow['Deductible Balance ($)']
};

console.log('DEMOGRAPHICS:', JSON.stringify(memberUpdate, null, 2));
console.log('\nCLAIMS COUNT:', memberRows.length);
console.log('\nFIRST CLAIM:', JSON.stringify(memberRows[0], null, 2));
