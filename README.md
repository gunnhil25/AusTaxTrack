# 🇦🇺 AusTaxTrack — Australian Tax Return Tracker

**AusTaxTrack** is a responsive, local-first web application designed to track, categorize, and calculate Australian individual tax return items throughout the financial year, strictly aligned with Australian Taxation Office (ATO) rules.

---

## 🌟 Key Features & ATO Compliance

### 1. Financial Year Grouping (1 July – 30 June)
- **Automatic FY Assignment:** Any transaction date is automatically assigned to its correct Australian financial year (e.g., `23 June 2025` = `FY 2024–25`; `10 July 2025` = `FY 2025–26`).
- **Global Financial Year Filter:** Switch between financial years across all views with instant recalculation.

### 2. Australian Resident Individual Tax Engine (FY 2024–25+)
- Full implementation of current Stage 3 tax brackets:
  - **\$0 – \$18,200:** 0% (Tax-Free Threshold)
  - **\$18,201 – \$45,000:** 16%
  - **\$45,001 – \$135,000:** 30%
  - **\$135,001 – \$190,000:** 37%
  - **\$190,001+:** 45%
- Real-time calculation of **Estimated Taxable Income** and **Estimated Tax Refund / Tax Owing**.

### 3. Medicare Levy & Offsets Engine
- **Medicare Levy:** Standard 2.0% of taxable income.
- **Full Exemption Toggle:** Easily toggle 0% Medicare levy if eligible for medical exemption or non-Medicare entitlement.
- **Partial Exemption Days (0–365):** Custom slider for partial year exemption certificates.
- **Foreign Income Tax Offset (FITO):** Dollar-for-dollar offset tracking against tax payable.
- **Imputation / Franking Credits:** Full grossing-up and refundable offset accounting for dividends and managed funds.

### 4. ATO Deductions & Special Classifications
- **D1:** Work-Related Car Expenses.
- **D2:** Work-Related Travel Expenses.
- **D3:** Clothing & Laundry:
  - **ATO Laundry Rule:** Interactive calculator at standard ATO rates:
    - **\$1.00 per load** for uniform/protective clothing only.
    - **\$0.50 per load** for mixed loads.
    - **\$150 Threshold Alert:** Visual warning when claiming over \$150, informing you that the ATO requires written diary records.
- **D4:** Work-Related Self-Education Expenses.
- **D5:** Other Work-Related Expenses:
  - **Home Office Fixed Rate Method:** Total WFH hours × \$0.67/hr covering power, gas, internet, phone, and consumables.
  - **Home Office Actual Cost Method:** Direct apportionment of work percentage on bills.
  - **Low-Cost Assets (≤ \$300):** Immediate 100% write-off multiplied by your work-use percentage.
- **D9:** Gifts & Deductible Gift Recipient (DGR) Donations.
- **D12:** Personal Superannuation Contributions (e.g., FHSS) with **Notice of Intent** compliance verification checkbox.

### 5. Work-Related Apportionment Engine
- Interactive slider & numeric input (0% – 100%) showing transparent formula:
  $$\text{Claimable Amount} = \text{Total Cost} \times \text{Work-Use \%}$$

### 6. Asset Depreciation Manager (> \$300)
- Capital equipment depreciation engine with support for:
  - **Diminishing Value Method:** $\text{Base Value} \times \frac{\text{Days held}}{365} \times \frac{200\%}{\text{Effective Life}}$
  - **Prime Cost Method:** $\text{Cost} \times \frac{\text{Days held}}{365} \times \frac{100\%}{\text{Effective Life}}$
- Automatically calculates:
  - Days held in current FY
  - Opening Written Down Value (WDV)
  - Annual Decline in Value
  - Claimable work-use deduction
  - Closing Written Down Value carried forward into subsequent years
- Multi-year forecast timeline view.

### 7. Local-First Offline Architecture
- **Zero Cloud Tracking:** All records, receipts, and settings stay private on your machine in IndexedDB via Dexie.js.
- **Receipt Attachments:** Store receipt photos/documents locally with thumbnail previews and full-resolution viewing.
- **Full JSON Backup & Restore:** Complete offline database export and restore.
- **ATO-Ready CSV Export:** Formatted specifically for tax lodgment, grouped by ATO labels (D1, D3, D5, D9, D12) with subtotals.
- **Printable Tax Pack Summary:** Formatted one-page summary ready to reference when filling in myGov / myTax.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (tested with Node 20+)
- npm or yarn

### Installation
```bash
cd austaxtrack
npm install
```

### Running the App
```bash
# Start development server
npm run dev

# Or build for production
npm run build
npm run start
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Test Suite
```bash
npm test
```
All 53 unit tests verify:
- FY auto-assignment across calendar boundaries
- 2024–25 Australian resident tax brackets
- Medicare Levy calculations (standard, exempt, and partial days)
- Diminishing Value & Prime Cost asset depreciation
- Laundry \$150 threshold rule
- Home office fixed rate and actual cost methods
