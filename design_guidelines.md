# FHIR/X12 Healthcare Trainer - Design Guidelines

## Design Approach: Carbon Design System

**Justification**: This healthcare training application is heavily data-focused with complex tables, forms, search interfaces, and administrative workflows. Carbon Design System is specifically built for enterprise data applications and provides:
- Robust data table patterns for claims, coverage, and member records
- Clear information hierarchy for clinical data display
- Accessible form controls for search and data entry
- Professional aesthetic suitable for healthcare training environments

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary: 0 0% 13% (Carbon Gray 100 - professional, clinical)
- Secondary: 217 91% 60% (Carbon Blue 60 - trust, healthcare)
- Background: 0 0% 98% (Near white)
- Surface: 0 0% 100% (Pure white cards)
- Text Primary: 0 0% 13%
- Text Secondary: 0 0% 38%
- Border: 0 0% 88%
- Success: 142 71% 45% (Claims approved)
- Warning: 45 93% 47% (Pending status)
- Error: 0 72% 51% (Denials, errors)

**Dark Mode:**
- Primary: 217 91% 60% (Carbon Blue 60)
- Secondary: 217 91% 70% (Lighter blue for contrast)
- Background: 0 0% 10% (Carbon Gray 100)
- Surface: 0 0% 15% (Carbon Gray 90 - cards/panels)
- Text Primary: 0 0% 98%
- Text Secondary: 0 0% 78%
- Border: 0 0% 25%
- Success: 142 71% 55%
- Warning: 45 93% 57%
- Error: 0 72% 61%

### B. Typography

**Font Families:**
- Primary: 'IBM Plex Sans' (via Google Fonts) - designed for Carbon, excellent data readability
- Monospace: 'IBM Plex Mono' - for IDs, NPIs, member numbers

**Type Scale:**
- Headings: font-semibold
  - H1: text-3xl (Dashboard title)
  - H2: text-2xl (Tab headings)
  - H3: text-xl (Section titles)
  - H4: text-lg (Card headers)
- Body: text-base, font-normal
- Small: text-sm (table cells, helper text)
- Tiny: text-xs (timestamps, metadata)
- Data Labels: text-sm font-medium uppercase tracking-wide

### C. Layout System

**Spacing Primitives:** Use Tailwind units of **4, 6, 8, 12** consistently
- Component padding: p-6 or p-8
- Section spacing: gap-6 or gap-8
- Card margins: mb-6
- Form field spacing: space-y-4
- Table cell padding: px-4 py-3

**Container Strategy:**
- Dashboard wrapper: max-w-[1600px] mx-auto (accommodate data tables)
- Form containers: max-w-4xl
- Card content: p-6 to p-8
- Tab panels: full width with internal constraints

### D. Component Library

**Navigation:**
- Horizontal tab bar with active state indicator (bottom border, 3px thick primary color)
- Tab items: px-6 py-4, text-base font-medium
- Sticky header with search bar and quick actions

**Search Interface:**
- Prominent search bar in header: h-12, rounded-lg
- Advanced filters in expandable panel with tag-style filter chips
- Search results with pagination controls (showing "X-Y of Z results")
- Filter tags: rounded-full px-3 py-1 text-sm with remove button

**Data Tables:**
- Striped rows for readability (alternate row background in dark mode: bg-surface)
- Sticky table headers with sort indicators
- Row hover state: subtle background change
- Compact mode toggle for dense data views
- Column headers: text-xs font-semibold uppercase tracking-wider
- Status badges: rounded-full px-2.5 py-0.5 text-xs font-medium

**Cards:**
- Elevated cards: rounded-lg border shadow-sm
- Member detail card: Large name/ID at top, grid layout for demographics
- Coverage card: Timeline visualization of effective dates, plan details in structured list
- Claims card: Status progression indicator, amounts in table format

**Forms:**
- Input fields: h-10 rounded-md border, focus ring in primary color
- Select dropdowns: Custom styled with Carbon-style chevron
- Date pickers: Calendar popup with range selection
- CSV upload: Drag-drop zone with file preview and validation feedback

**Status Indicators:**
- Claims status: Color-coded badges (green=finalized, yellow=in-process, red=denied, gray=acknowledged)
- Coverage active/inactive: Toggle-style indicator
- Provider cache freshness: Timestamp with refresh icon

**Data Visualization:**
- Member count: Large number display with trend indicator
- Coverage timeline: Horizontal bar with start/end dates
- Claim amount breakdown: Simple bar comparison (billed vs allowed vs paid)

**Buttons:**
- Primary: bg-primary text-white h-10 px-6 rounded-md font-medium
- Secondary: border border-primary text-primary (same sizing)
- Danger: bg-error text-white (for deletion actions)
- Icon buttons: w-10 h-10 rounded-md (action menus)

**Overlays:**
- Modal dialogs: max-w-2xl, backdrop blur
- Slide-over panels: For provider details (w-96 from right)
- Toast notifications: Top-right corner, 4-second auto-dismiss

### E. Animations

**Minimal, Purposeful Motion:**
- Tab transitions: None - instant content swap
- Modal/dialog: Subtle fade-in (150ms)
- Dropdown menus: Slide down (200ms)
- Loading states: Subtle pulse on skeleton screens
- NO scroll animations or parallax effects

---

## Dashboard Layout Structure

**Member Tab:** Search bar + advanced filters → Results table with pagination → Member detail panel (slide-over)

**Benefits Tab:** Member selector dropdown → Coverage cards in grid (2-column on desktop) → Eligibility verification panel

**Providers Tab:** Split view - Left: NPPES search form with cached results table, Right: Selected provider details

**Claims Tab:** Filter bar (date range, status) → Claims table with expandable rows for detail → Status code reference panel

**Actions Tab:** CSV upload sections (Members, Coverage, Providers) with drag-drop zones → Upload history table → Admin log table

---

## Images

**No hero image required.** This is a utility application focused on data display and workflows. All visual emphasis should be on clear data presentation, not decorative imagery.