import XLSX from 'xlsx';

const workbook = XLSX.readFile('attached_assets/MemberClaimsData_Humana_v4_1760520964609.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const data = XLSX.utils.sheet_to_json(worksheet);

// Find all rows for H12345678
const memberRows = data.filter(row => {
  const memberId = row['Member ID'] || row['MEMBER ID'] || row['MemberID'] || row['member_id'];
  return memberId === 'H12345678';
});

if (memberRows.length > 0) {
  console.log(JSON.stringify(memberRows, null, 2));
} else {
  console.log('Member H12345678 not found');
  console.log('First row columns:', Object.keys(data[0] || {}));
}
