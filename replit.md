# Mock Payer Call Navigation Simulator

A comprehensive healthcare call simulation training platform with real member claims data, CPT code lookups, authorization tracking, and provider directory integration.

## Project Overview

This is a production-style healthcare training application built with:

- **Frontend**: React + TypeScript with Shadcn UI components
- **Backend**: Express.js with SQLite database (FTS5 full-text search)
- **Design**: Professional healthcare UI with Carbon Design System principles
- **Data**: Real claims data imported from Excel (100 members, 389 claims, 73 authorizations)

## Key Features

### 1. Member Search
- Advanced FTS5 full-text search across patient records
- Search by Member ID, Name, DOB, ZIP, or free-text query
- Real data from MemberClaimsData_v4.xlsx Excel import
- Displays member demographics, insurance details, copay/deductible

### 2. Treatment / CPT / DX Code Search
- Search by CPT codes, DX codes, or treatment descriptions
- Filter search type: All, CPT Only, DX Only, Treatment Only
- **Plan-Specific Benefit Rules Display**:
  - Allowed Amount per plan
  - Place of Service (e.g., "22-Outpatient")
  - Copay amount ($)
  - Coinsurance percentage (%)
  - Authorization Required indicator
  - Referral Required indicator
- Collapsible plan rules showing all 6 plans (Aetna HMO, Aetna POS, Highmark EPO, Highmark PPO, Humana HMO, Humana PPO)
- Shows prior authorization and referral requirements at CPT level
- Related diagnosis codes for treatments
- **1,704 benefit rules imported** from CPT_Benefit_Rules_Synthetic Excel file

### 3. Claims Tab
- Display all claims for selected member
- Shows CPT codes, diagnosis codes, treatment descriptions
- Financial breakdown (billed, allowed, paid amounts)
- Status visualization (Finalized, In-Process, Denied, Rejected, etc.)
- STC status codes and denial reasons
- Detailed claim cards with expandable information
- Real data from Excel import with 389 claims

### 4. Authorizations Tab
- Authorization tracking for selected member
- Multiple auth statuses: Approved, On File, Pending, Denied, Rejected, Additional Info Needed
- Expandable authorization cards with "View Details" functionality
- Displays hospital name, doctor name, treatment/procedure
- Effective date and expiration date tracking
- CPT and DX codes associated with authorization
- Real data from Excel import with 73 authorization records

### 5. Benefits Tab
- Coverage details for member's insurance plan
- Plan type display (HMO, PPO, EPO, POS)
- Authorization requirements by service category
- Cost-sharing information (copay, coinsurance, deductible)
- 90% service coverage with appropriate cost-sharing rules
- Deductible and OOP max tracking with progress indicators

### 6. Providers Tab
- Local provider database with 125 providers (25 original + 100 imported from CSV)
- Search type filter: All Providers, Individual Providers Only, Facilities/Organizations Only
- Network status badges: In-Network (green), Out-of-Network (orange)
- Provider type identification: Individual vs Facility
- Contract enrollment date display for in-network providers
- Search by NPI, name, organization, location, specialty
- Provider details with specialty, practice location, years of experience, and credentials
- Supports CSV import for bulk provider data
- 70% of providers are in-network, 30% out-of-network (determined by NPI hash)

### 7. COB (Coordination of Benefits) Tab
- Primary and secondary insurance tracking
- Other coverage details
- Edit and update COB information

### 8. PCP (Primary Care Physician) Tab
- Displays current PCP for selected members
- Shows provider name, NPI, and specialty
- Network status indicator (In-Network/Out-of-Network)
- Automatically determines network status based on NPI (70% in-network, 30% out-of-network)
- Shows "No PCP assigned" message when PCP data is not available
- PCP data stored directly in patient table (pcp_name, pcp_npi, pcp_specialty fields)

### 9. Actions Tab
- PCP (Primary Care Provider) change simulation
- CSV bulk data import (Members, Coverage, Providers)
- Streaming CSV parser for large files
- Admin audit logging

## Database Schema

### SQLite with FTS5
- `patient` - Patient demographics with extended fields (SSN, copay, deductible, OOP max, PCP fields)
- `patient_fts` - Full-text search virtual table for fast member search
- `coverage` - Insurance coverage records
- `claim` - Claims with CPT codes, diagnoses, treatments, provider info
  - Fields: claim_id, patient_id, dos (date of service), claim_status, claim_amount, paid_amount
  - treatment_procedure, cpt_hcpcs, diagnosis_icd10, place_of_service
  - rendering_npi, provider_name, denial_rejection_reason
- `authorization` - Authorization tracking table
  - Fields: patient_id, auth_number, auth_status, hospital_name, doctor_name
  - effective_date, expiration_date, cpt_code, dx_code, notes
- `cpt_code` - CPT code master with contract rates, auth/referral requirements
  - Fields: code, description, category_id, requires_prior_auth, referral_required, related_dx_codes
- `benefit_plan` - Insurance plan configurations (HMO, PPO, EPO, POS)
- `plan_service_rules` - Plan-specific CPT benefit rules with copay, coinsurance, auth requirements
  - Fields: plan_id, cpt_code, place_of_service, allowed_amount, copay_amount, coinsurance_percent, referral_required, requires_authorization
- `benefit_category` - Service categories for benefits
- `dx_code` - Diagnosis code master
- `provider` - Local provider database with network status, specialty, credentials
- `cob` - Coordination of Benefits tracking
- `admin_log` - Audit trail

### Triggers
- Automatic FTS5 index synchronization on patient CRUD operations

## API Endpoints

### Member & Search
- `GET /api/members/search?q={query}` - FTS5 member search
- `GET /api/members/:id` - Get member by ID
- `GET /api/search/treatments?q={query}&type={type}` - Search CPT/DX/treatments

### Claims & Authorizations
- `GET /api/claims/:patientId/status` - Get member claims with CPT/DX/treatment details
- `GET /api/members/:id/authorizations` - Get authorization records

### Providers
- `GET /api/providers/search` - Search NPPES registry
- `GET /api/providers/:npi` - Get provider by NPI

### COB & Actions
- `GET /api/members/:id/cob` - Get COB information
- `PUT /api/members/:id/cob` - Update COB information
- `POST /api/members/:id/pcp` - Update primary care provider

### Data Import
- `POST /api/upload/members-csv` - Import members CSV
- `POST /api/upload/coverage-csv` - Import coverage CSV
- `POST /api/upload/providers-csv` - Import providers CSV

## Real Data from Excel Import

The application has been populated with real healthcare data from MemberClaimsData_v4.xlsx:
- **100 unique members** with real demographics, insurance details, copay/deductible
- **389 claims** with CPT codes, diagnoses, treatment descriptions, provider info, financial details
- **73 authorization records** with varying statuses (Approved, On File, Pending, Denied)

Example Member IDs: 100000001 (Carol Martinez), 100000002, 100000003, etc.

### Data Import Scripts
- **Member/Claims Data**: `backend/scripts/import-excel-data.ts`
  - Uses `xlsx` library to parse MemberClaimsData_v4.xlsx
  - Automatically creates patient, claim, and authorization records
  - Generates random authorization statuses for training scenarios
- **CPT Benefit Rules**: `backend/scripts/import-cpt-benefit-rules.ts`
  - Imports 1,704 benefit rules from CPT_Benefit_Rules_Synthetic Excel file
  - Creates 6 benefit plans (Aetna HMO, Aetna POS, Highmark EPO, Highmark PPO, Humana HMO, Humana PPO)
  - Populates plan_service_rules with copay, coinsurance, auth/referral requirements for each CPT/plan combination
  - Updates CPT code master table with descriptions and categories
- **Provider Data**: `backend/scripts/import-providers-csv.ts`
  - Imports provider data from CSV files
  - Determines network status (70% in-network, 30% out-of-network based on NPI hash)
  - Adds specialty, credentials, years of experience

## CSV Import Format

### Members CSV
```csv
member_id,first_name,last_name,birth_date,phone,address_line,city,state,zip
M1001,Alice,Nguyen,1988-03-12,555-111-2222,123 Elm St,Seattle,WA,98101
```

### Coverage CSV
```csv
patient_id,subscriber_id,plan_type,payor_name,effective_start,effective_end
<patient-uuid>,SUB-2024-001,PPO,Blue Cross Blue Shield,2024-01-01,2024-12-31
```

### Providers CSV
```csv
npi,type,last_name,org_name,specialty,address_line,city,state,zip
1234567890,Individual,Smith,,Internal Medicine,400 Health Way,Seattle,WA,98109
```

## Development

### Database Locations
- Dev: `backend/db/dev.db`
- Prod: `backend/db/prod.db`

### Technologies Used
- React with TypeScript
- Shadcn UI (Carbon-inspired design)
- TanStack Query for data fetching
- Wouter for routing
- Express.js backend
- SQLite with FTS5
- CSV parsing with streaming
- Axios for NPPES API calls
- Zod for validation

## Design System

Following Carbon Design System principles:
- Professional healthcare aesthetic
- Clear information hierarchy
- Data-focused tables and forms
- Accessible color contrast
- Status indicators (success, warning, error)
- Responsive design for all screen sizes

## Environment Variables

- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `DB_DIR` - Database directory (default: ./backend/db)
- `NPPES_BASE` - NPPES API base URL
- `ALLOWED_ORIGINS` - CORS origins
