import { BlogPost, ContractTemplate, LanguageMode, SubscriptionPlan } from '../types/sanadino';

export const HEADER_TAG_EN: Record<string, string> = {
  'نسخه اصلی': 'Original Copy',
  'قرارداد رسمی': 'Official Contract',
  'محرمانه': 'Confidential',
  'تسویه شد': 'Settled',
  'تایید طرفین': 'Verified by Parties',
  'نسخه بایگانی': 'Archive Copy',
};

export function localizeTag(tag: string, lang: LanguageMode): string {
  if (lang === 'fa') return tag;
  return HEADER_TAG_EN[tag] ?? tag;
}

interface TemplateTranslation {
  title: string;
  subtitle: string;
  partyOneRole: string;
  partyTwoRole: string;
  fields: Record<string, { label: string; placeholder: string; defaultValue: string }>;
  clauses: string[];
}

const TEMPLATE_EN_MAP: Record<string, TemplateTranslation> = {
  'rent-residential': {
    title: 'Residential & Commercial Lease Agreement',
    subtitle: 'Deposit, monthly rent, handover conditions & maintenance terms',
    partyOneRole: 'Lessor (Landlord)',
    partyTwoRole: 'Lessee (Tenant)',
    fields: {
      party1Name: { label: 'Landlord Full Name', placeholder: 'e.g., Alireza Mohammadi', defaultValue: 'Alireza Mohammadi' },
      party1Id: { label: 'Landlord National / ID No.', placeholder: '0012345678', defaultValue: '0012345678' },
      party2Name: { label: 'Tenant Full Name', placeholder: 'e.g., Sara Rezaei', defaultValue: 'Sara Rezaei' },
      party2Id: { label: 'Tenant National / ID No.', placeholder: '0087654321', defaultValue: '0087654321' },
      subjectAddress: { label: 'Leased Property Address & Details', placeholder: 'No. 24, Dadman Blvd...', defaultValue: 'Unit 6, No. 24, Dadman Blvd, Shahrak-e Gharb, Tehran (with parking & storage)' },
      depositAmount: { label: 'Security Deposit (Toman)', placeholder: '500000000', defaultValue: '500000000' },
      rentAmount: { label: 'Monthly Rent (Toman)', placeholder: '18000000', defaultValue: '18000000' },
      duration: { label: 'Lease Term & Start Date', placeholder: '12 Months from 2026/04/04', defaultValue: '12 full months from 1405/01/15 to 1406/01/15' },
    },
    clauses: [
      'Article 1 (Subject Property): The Lessor hereby leases the property located at {{subjectAddress}} together with all fixtures and utilities to the Lessee following full inspection.',
      'Article 2 (Term): The duration of this agreement is {{duration}}, at the end of which the Lessee shall vacate and return possession without formal written notice.',
      'Article 3 (Deposit & Rent): The refundable security deposit is {{depositAmount}} Toman ({{depositAmountWords}}) and monthly rent is {{rentAmount}} Toman ({{rentAmountWords}}), payable on the first day of each month.',
      'Article 4 (Maintenance & Utilities): Routine utility bills, building service charges, and minor repairs are borne by the Lessee, while major structural repairs remain the responsibility of the Lessor.',
      'Article 5 (Subletting & Holdover): The Lessee may not sublet the premises without written consent. Late vacation incurs daily liquidated damages equal to twice the daily rent rate.',
    ],
  },
  'vehicle-sale': {
    title: 'Vehicle & Asset Sale Agreement',
    subtitle: 'Plate/VIN tracking, purchase price, title transfer schedule & guarantees',
    partyOneRole: 'Seller',
    partyTwoRole: 'Buyer',
    fields: {
      party1Name: { label: 'Seller Full Name', placeholder: 'Hossein Karimi', defaultValue: 'Hossein Karimi' },
      party1Id: { label: 'Seller National ID', placeholder: '0055443322', defaultValue: '0055443322' },
      party2Name: { label: 'Buyer Full Name', placeholder: 'Mehdi Sadeghi', defaultValue: 'Mehdi Sadeghi' },
      party2Id: { label: 'Buyer National ID', placeholder: '0066778899', defaultValue: '0066778899' },
      itemSpec: { label: 'Full Vehicle / Asset Specifications', placeholder: 'Peugeot 207i Automatic White 2024...', defaultValue: 'Peugeot 207i Automatic Sedan, White, Model 1403, VIN NAAC81..., Plate 44S812-11' },
      totalPrice: { label: 'Total Sale Price (Toman)', placeholder: '950000000', defaultValue: '950000000' },
      prepayment: { label: 'Deposit / Down Payment (Toman)', placeholder: '500000000', defaultValue: '500000000' },
      transferDate: { label: 'Title & Plate Transfer Appointment', placeholder: '1405/02/10 at 10:00 AM', defaultValue: '1405/02/10 at 10:00 AM at the Vehicle Registration & Notary Office' },
    },
    clauses: [
      'Article 1 (Asset Sold): The Seller conveys {{itemSpec}} to the Buyer after full physical inspection and mechanical verification.',
      'Article 2 (Purchase Price): The agreed total price is {{totalPrice}} Toman ({{totalPriceWords}}), of which {{prepayment}} Toman ({{prepaymentWords}}) is paid upon signing.',
      'Article 3 (Transfer Obligation): Both parties agree to appear on {{transferDate}} to complete official title and plate transfer alongside final balance settlement.',
      'Article 4 (Prior Liabilities): All traffic fines, municipal tolls, and prior taxes incurred before handover remain the sole responsibility of the Seller.',
    ],
  },
  'promissory-undertaking': {
    title: 'Financial & Performance Undertaking',
    subtitle: 'Formal debt repayment commitment, performance covenant & settlement schedule',
    partyOneRole: 'Obligor',
    partyTwoRole: 'Beneficiary',
    fields: {
      party1Name: { label: 'Obligor Full Name', placeholder: 'Reza Ghasemi', defaultValue: 'Reza Ghasemi' },
      party1Id: { label: 'Obligor National ID', placeholder: '1234567890', defaultValue: '1234567890' },
      party2Name: { label: 'Beneficiary Full Name', placeholder: 'Negar Hosseini', defaultValue: 'Negar Hosseini' },
      party2Id: { label: 'Beneficiary National ID', placeholder: '0987654321', defaultValue: '0987654321' },
      amount: { label: 'Committed Amount (Toman)', placeholder: '150000000', defaultValue: '150000000' },
      dueDate: { label: 'Due Date & Payment Method', placeholder: 'No later than 1405/04/30', defaultValue: 'No later than 1405/04/30 via verified bank IBAN transfer in full' },
    },
    clauses: [
      'Article 1 (Commitment): I, {{party1Name}} (ID: {{party1Id}}), voluntarily and in sound mind undertake to pay the sum of {{amount}} Toman ({{amountWords}}) to {{party2Name}}.',
      'Article 2 (Settlement Deadline): Full payment shall be completed {{dueDate}}, and a valid bank transfer receipt shall constitute proof of discharge.',
      'Article 3 (Default Remedy): Upon failure to settle by the due date, the Beneficiary may claim the principal together with statutory late-payment indexation.',
    ],
  },
  'freelance-web-content': {
    title: 'Web Design & Freelance Services Contract',
    subtitle: 'Milestone payments, source-code IP transfer, revisions & maintenance',
    partyOneRole: 'Client',
    partyTwoRole: 'Contractor / Freelancer',
    fields: {
      party1Name: { label: 'Client / Company Name', placeholder: 'NovinPardaz Tech Co.', defaultValue: 'NovinPardaz Technology Co.' },
      party1Id: { label: 'Client Registration / ID No.', placeholder: '10101234567', defaultValue: '10101234567' },
      party2Name: { label: 'Freelancer / Designer Name', placeholder: 'Amirhossein Moradi', defaultValue: 'Amirhossein Moradi' },
      party2Id: { label: 'Freelancer National ID', placeholder: '0033445566', defaultValue: '0033445566' },
      projectScope: { label: 'Project Scope & Deliverables', placeholder: 'Responsive e-commerce web platform...', defaultValue: 'UI/UX design, responsive corporate website development, CMS panel, payment integration & baseline SEO' },
      contractFee: { label: 'Total Contract Fee (Toman)', placeholder: '65000000', defaultValue: '65000000' },
      deliveryWindow: { label: 'Delivery Timeline', placeholder: '45 business days', defaultValue: '45 business days from deposit receipt and initial content handover' },
    },
    clauses: [
      'Article 1 (Scope of Work): Execution of {{projectScope}} in accordance with agreed technical and visual standards.',
      'Article 2 (Fee & Milestones): Total compensation is {{contractFee}} Toman ({{contractFeeWords}}), payable 40% upfront, 30% on staging approval, and 30% upon final delivery.',
      'Article 3 (Timeline & Revisions): Project duration is {{deliveryWindow}} and includes up to two reasonable revision rounds within the agreed scope.',
      'Article 4 (IP & Support): Upon final settlement, all deliverables and source credentials transfer to the Client, followed by 3 months of bug-fix support.',
    ],
  },
  'business-partnership': {
    title: 'Business & Investment Partnership Agreement',
    subtitle: 'Capital contributions, profit/loss split, governance & exit terms',
    partyOneRole: 'First Partner',
    partyTwoRole: 'Second Partner',
    fields: {
      party1Name: { label: 'First Partner Name', placeholder: 'Mohammadjavad Nouri', defaultValue: 'Mohammadjavad Nouri' },
      party1Id: { label: 'First Partner National ID', placeholder: '0044111223', defaultValue: '0044111223' },
      party2Name: { label: 'Second Partner Name', placeholder: 'Kianoosh Taheri', defaultValue: 'Kianoosh Taheri' },
      party2Id: { label: 'Second Partner National ID', placeholder: '0099887766', defaultValue: '0099887766' },
      ventureTitle: { label: 'Joint Venture Activity', placeholder: 'Digital commerce & services venture...', defaultValue: 'Launch and operation of a shared digital commerce and services venture' },
      capitalAmount: { label: 'Total Initial Capital (Toman)', placeholder: '800000000', defaultValue: '800000000' },
      profitSplit: { label: 'Profit & Loss Allocation', placeholder: '50% First Partner / 50% Second Partner', defaultValue: '50% First Partner (capital) and 50% Second Partner (capital & operations)' },
    },
    clauses: [
      'Article 1 (Purpose): The partners establish a civil partnership for {{ventureTitle}} grounded in full financial transparency.',
      'Article 2 (Capital): Total baseline capital is set at {{capitalAmount}} Toman ({{capitalAmountWords}}), deposited into a dedicated joint project account.',
      'Article 3 (Profit & Loss Split): Quarterly net profits or losses after operating expenses shall be allocated according to {{profitSplit}}.',
      'Article 4 (Exit & Arbitration): If either partner elects to exit, the remaining partner holds right of first refusal; disputes shall be resolved via mutually appointed arbitration.',
    ],
  },
  'employment-internship': {
    title: 'Employment & Internship Agreement',
    subtitle: 'Role title, compensation, insurance, probation & termination rules',
    partyOneRole: 'Employer',
    partyTwoRole: 'Employee / Intern',
    fields: {
      party1Name: { label: 'Company / Employer Name', placeholder: 'Sepehr Software Group', defaultValue: 'Sepehr Software Group' },
      party1Id: { label: 'Employer Registration ID', placeholder: '14005566778', defaultValue: '14005566778' },
      party2Name: { label: 'Employee Full Name', placeholder: 'Zahra Amini', defaultValue: 'Zahra Amini' },
      party2Id: { label: 'Employee National ID', placeholder: '0077665544', defaultValue: '0077665544' },
      jobTitle: { label: 'Job Title & Work Mode', placeholder: 'Full-Time Sales & Support Specialist', defaultValue: 'Full-Time Customer Success & Sales Specialist (Hybrid)' },
      monthlySalary: { label: 'Monthly Compensation (Toman)', placeholder: '24000000', defaultValue: '24000000' },
      contractPeriod: { label: 'Term & Probation Period', placeholder: '1 Year with 1-month probation', defaultValue: '1 calendar year including a 1-month labor-law compliant probation period' },
    },
    clauses: [
      'Article 1 (Role): The Employee joins the Employer as {{jobTitle}} and agrees to perform assigned duties diligently.',
      'Article 2 (Term & Salary): Duration is {{contractPeriod}} with net monthly pay of {{monthlySalary}} Toman ({{monthlySalaryWords}}), disbursed at month-end.',
      'Article 3 (Confidentiality & Assets): Internal records, customer lists, and issued equipment remain company property and must be returned upon separation.',
    ],
  },
  'nda-confidentiality': {
    title: 'Non-Disclosure Agreement (NDA)',
    subtitle: 'Protection of trade secrets, source code, product specs & client lists',
    partyOneRole: 'Disclosing Party',
    partyTwoRole: 'Receiving Party',
    fields: {
      party1Name: { label: 'Owner / Company Name', placeholder: 'Arman Smart Accelerator', defaultValue: 'Arman Smart Accelerator' },
      party1Id: { label: 'Owner ID / Reg. No.', placeholder: '10320405060', defaultValue: '10320405060' },
      party2Name: { label: 'Recipient Full Name', placeholder: 'Pouya Sharifi', defaultValue: 'Pouya Sharifi' },
      party2Id: { label: 'Recipient National ID', placeholder: '0022334455', defaultValue: '0022334455' },
      secretScope: { label: 'Scope of Confidential Information', placeholder: 'Architecture, source code & roadmap...', defaultValue: 'Technical architecture, source code, customer lists, pricing models, and go-to-market strategy' },
      penaltyAmount: { label: 'Liquidated Damages Penalty (Toman)', placeholder: '300000000', defaultValue: '300000000' },
    },
    clauses: [
      'Article 1 (Confidential Material): All information covering {{secretScope}}, shared in written, oral, or digital form, is strictly confidential.',
      'Article 2 (Non-Disclosure Covenant): The Receiving Party shall keep all confidential material secret for 5 years beyond cooperation end and use it solely for evaluation.',
      'Article 3 (Liquidated Penalty): Any unauthorized disclosure obligates the breaching party to pay {{penaltyAmount}} Toman ({{penaltyAmountWords}}) as liquidated damages.',
    ],
  },
  'official-invoice-doc': {
    title: 'Official Sales & Proforma Invoice',
    subtitle: 'Line-item breakdown, discounts, VAT calculation & verified tracking ID',
    partyOneRole: 'Seller',
    partyTwoRole: 'Buyer',
    fields: {
      party1Name: { label: 'Seller / Store Name', placeholder: 'Ava Commerce & Tech', defaultValue: 'Ava Commerce & Technical Services' },
      party1Id: { label: 'Seller Tax / Economic ID', placeholder: '411122334455', defaultValue: '411122334455' },
      party2Name: { label: 'Buyer / Organization', placeholder: 'Pars Engineering Co.', defaultValue: 'Pars Engineering Co.' },
      party2Id: { label: 'Buyer ID / Tax No.', placeholder: '10109988776', defaultValue: '10109988776' },
      itemsSummary: { label: 'Goods & Services Description', placeholder: 'Enterprise license & onboarding...', defaultValue: '1) Enterprise Platform Licenses (10 seats)  2) Deployment & Team Onboarding Services' },
      invoiceTotal: { label: 'Grand Total incl. VAT (Toman)', placeholder: '44000000', defaultValue: '44000000' },
    },
    clauses: [
      'Itemized Goods & Services: {{itemsSummary}}.',
      'Total payable amount including applicable VAT is {{invoiceTotal}} Toman ({{invoiceTotalWords}}), confirmed upon delivery by the Buyer.',
      'This invoice carries a unique tracking identifier and is valid in both digital and printed formats.',
    ],
  },
  'payment-delivery-receipt': {
    title: 'Payment & Goods Delivery Receipt',
    subtitle: 'Instant printable confirmation of cash, wire, check, or item handover',
    partyOneRole: 'Recipient',
    partyTwoRole: 'Payer / Deliverer',
    fields: {
      party1Name: { label: 'Recipient Name', placeholder: 'Kamran Farhadi', defaultValue: 'Kamran Farhadi' },
      party1Id: { label: 'Recipient National ID', placeholder: '0011223344', defaultValue: '0011223344' },
      party2Name: { label: 'Payer / Deliverer Name', placeholder: 'Elham Kazemi', defaultValue: 'Elham Kazemi' },
      party2Id: { label: 'Payer National ID', placeholder: '0088776655', defaultValue: '0088776655' },
      receiptSubject: { label: 'Purpose / Item Description', placeholder: 'Equipment installment settlement...', defaultValue: 'Settlement for office hardware purchase and sealed laptop handover' },
      receiptAmount: { label: 'Amount Received (Toman)', placeholder: '35000000', defaultValue: '35000000' },
    },
    clauses: [
      'This certifies that the sum of {{receiptAmount}} Toman ({{receiptAmountWords}}) was delivered by {{party2Name}} (ID: {{party2Id}}) for "{{receiptSubject}}" and received in full by {{party1Name}}.',
      'Issued in duplicate and legally valid upon signature of both parties.',
    ],
  },
  'agreement-minutes': {
    title: 'Project Handover & Meeting Minutes',
    subtitle: 'Formal record of meeting resolutions, milestones & acceptance sign-off',
    partyOneRole: 'First Representative',
    partyTwoRole: 'Second Representative',
    fields: {
      party1Name: { label: 'First Representative', placeholder: 'Saeed Jalali', defaultValue: 'Saeed Jalali' },
      party1Id: { label: 'Title / ID', placeholder: 'Project Director', defaultValue: 'Project Executive Director' },
      party2Name: { label: 'Second Representative', placeholder: 'Maryam Bahrami', defaultValue: 'Maryam Bahrami' },
      party2Id: { label: 'Title / ID', placeholder: 'Technical Supervisor', defaultValue: 'Technical Supervisor & Client Rep' },
      meetingAgenda: { label: 'Agenda & Resolutions', placeholder: 'Phase 1 sign-off & Phase 2 schedule...', defaultValue: '1) Full acceptance of Phase 1 deliverables  2) Agreement on Phase 2 timeline and final statement settlement' },
      meetingDate: { label: 'Date & Venue', placeholder: '1405/01/25 - HQ', defaultValue: '1405/01/25 at 11:00 AM at Headquarters' },
    },
    clauses: [
      'On {{meetingDate}}, a formal review meeting was held with {{party1Name}} and {{party2Name}} present, adopting the following resolutions.',
      'Resolutions: {{meetingAgenda}}.',
      'These minutes are binding upon both representatives upon execution below.',
    ],
  },
  'official-letter': {
    title: 'Standard Official Letterhead',
    subtitle: 'Corporate letterhead with reference number, attachments & authorized seal',
    partyOneRole: 'Issuer / Management',
    partyTwoRole: 'Addressee / Recipient',
    fields: {
      party1Name: { label: 'Organization / Sender', placeholder: 'DeskoPlus Admin Office', defaultValue: 'DeskoPlus Executive & Admin Affairs' },
      party1Id: { label: 'Reference / Letter No.', placeholder: '1405/L/102', defaultValue: 'Ref: 1405/L/102' },
      party2Name: { label: 'Recipient / Addressee', placeholder: 'HR & Admin Department', defaultValue: 'Director of Administration & Human Resources' },
      party2Id: { label: 'Enclosure', placeholder: '1 Document', defaultValue: 'Enclosed (1 supporting document)' },
      letterSubject: { label: 'Subject Line', placeholder: 'Authorization & Performance Confirmation', defaultValue: 'Subject: Legal Representative Authorization & Contract Completion Notice' },
      letterBody: { label: 'Letter Body', placeholder: 'Dear Sir/Madam...', defaultValue: 'Dear Colleague, We express our appreciation for your ongoing partnership and hereby confirm that all quarterly deliverables have been completed on schedule. Kindly proceed with the standard administrative clearance.' },
    },
    clauses: [
      '{{letterSubject}}',
      '{{letterBody}}',
      'Sincerely; Issued by {{party1Name}} ({{party1Id}}) — Enclosure: {{party2Id}}.',
    ],
  },
  'property-sale-deed': {
    title: 'Real Estate & Apartment Sale Deed',
    subtitle: 'Title registry details, staged payments, mortgage clearance & notary date',
    partyOneRole: 'Seller',
    partyTwoRole: 'Buyer',
    fields: {
      party1Name: { label: 'Property Seller Name', placeholder: 'Farhad Sharifi', defaultValue: 'Farhad Sharifi' },
      party1Id: { label: 'Seller National ID', placeholder: '0022558899', defaultValue: '0022558899' },
      party2Name: { label: 'Property Buyer Name', placeholder: 'Mahsa Kazemi', defaultValue: 'Mahsa Kazemi' },
      party2Id: { label: 'Buyer National ID', placeholder: '0099443322', defaultValue: '0099443322' },
      propertyDetails: { label: 'Property Registry & Spec Details', placeholder: '115 sqm apartment...', defaultValue: 'Residential apartment of 115 sqm, Registry Plot 1420/86, including deeded parking & storage' },
      saleTotal: { label: 'Total Sale Price (Toman)', placeholder: '8500000000', defaultValue: '8500000000' },
      earnestPaid: { label: 'Earnest Deposit Paid (Toman)', placeholder: '1500000000', defaultValue: '1500000000' },
      notaryDate: { label: 'Notary Transfer Appointment', placeholder: '1405/03/15', defaultValue: '1405/03/15 at 10:00 AM at Notary Public Office #42' },
    },
    clauses: [
      'Article 1 (Property Conveyed): The Seller sells full legal ownership of {{propertyDetails}} with all utilities to the Buyer.',
      'Article 2 (Consideration): Total price is {{saleTotal}} Toman ({{saleTotalWords}}), with {{earnestPaid}} Toman ({{earnestPaidWords}}) paid upon signing and the balance upon deed transfer.',
      'Article 3 (Notary Obligation): The Seller shall clear municipal and tax certificates and transfer formal title on {{notaryDate}}.',
      'Article 4 (Delay Penalty): Either party failing to appear at the notary office owes daily liquidated delay damages.',
    ],
  },
  'construction-partnership': {
    title: 'Construction Joint-Venture Agreement',
    subtitle: 'Landowner vs. developer equity share, relocation bonus & completion timeline',
    partyOneRole: 'Landowner',
    partyTwoRole: 'Developer / Builder',
    fields: {
      party1Name: { label: 'Landowner Name', placeholder: 'Mahmoud Hashemi', defaultValue: 'Mahmoud Hashemi' },
      party1Id: { label: 'Landowner National ID', placeholder: '0014785236', defaultValue: '0014785236' },
      party2Name: { label: 'Developer / Builder Name', placeholder: 'Arash Tehrani Co.', defaultValue: 'Arash Tehrani Construction Group' },
      party2Id: { label: 'Developer Registration ID', placeholder: '10321234567', defaultValue: '10321234567' },
      landSpec: { label: 'Land Specs & Equity Split', placeholder: '350 sqm lot, 60/40 split', defaultValue: '350 sqm urban parcel in Saadat Abad with 60% owner / 40% developer equity ratio' },
      bonusAmount: { label: 'Cash Bonus & Relocation Allowance (Toman)', placeholder: '3000000000', defaultValue: '3000000000' },
      buildMonths: { label: 'Construction Duration', placeholder: '24 Months', defaultValue: '24 solar months from demolition & construction permit issuance' },
    },
    clauses: [
      'Article 1 (Joint Venture): Construction of a compliant residential building on {{landSpec}} on a civil joint-venture basis.',
      'Article 2 (Relocation Bonus): The Developer shall pay {{bonusAmount}} Toman ({{bonusAmountWords}}) across permit and handover milestones.',
      'Article 3 (Timeline & Materials): Construction runs for {{buildMonths}} per the approved engineering material list.',
      'Article 4 (Title Release): Final title transfer of Developer units occurs strictly after structural completion and handover of Owner units.',
    ],
  },
  'full-mortgage-rahn': {
    title: 'Full Security-Deposit Residential Lease (Rahn)',
    subtitle: 'Zero monthly rent lease with simultaneous deposit refund protection upon move-out',
    partyOneRole: 'Landlord',
    partyTwoRole: 'Tenant',
    fields: {
      party1Name: { label: 'Landlord Name', placeholder: 'Reza Karimian', defaultValue: 'Reza Karimian' },
      party1Id: { label: 'Landlord National ID', placeholder: '0021234567', defaultValue: '0021234567' },
      party2Name: { label: 'Tenant Name', placeholder: 'Maryam Saberi', defaultValue: 'Maryam Saberi' },
      party2Id: { label: 'Tenant National ID', placeholder: '0089876543', defaultValue: '0089876543' },
      unitInfo: { label: 'Property Address', placeholder: 'Unit 5, Yousef Abad...', defaultValue: 'Unit 5, 3rd Floor, No. 18, 15th St, Yousef Abad, Tehran' },
      fullRahnAmount: { label: 'Full Refundable Deposit (Toman)', placeholder: '1200000000', defaultValue: '1200000000' },
      termText: { label: 'Lease Term', placeholder: '12 Months', defaultValue: '12 full months from 1405/02/01 to 1406/02/01' },
    },
    clauses: [
      'Article 1 (Premises): The unit at {{unitInfo}} is leased on a full-deposit basis without recurring monthly rent.',
      'Article 2 (Deposit Return): Total refundable deposit of {{fullRahnAmount}} Toman ({{fullRahnAmountWords}}) shall be returned in full at the end of {{termText}} simultaneously with key handover.',
      'Article 3 (Simultaneous Performance): Landlord delay in returning the deposit grants Tenant contractual retention rights until cleared.',
    ],
  },
  'lease-extension-termination': {
    title: 'Lease Renewal or Early Termination Addendum',
    subtitle: 'Official annual deposit/rent renewal amendment or mutual move-out settlement',
    partyOneRole: 'Landlord',
    partyTwoRole: 'Tenant',
    fields: {
      party1Name: { label: 'Landlord Name', placeholder: 'Hassan Ebrahimi', defaultValue: 'Hassan Ebrahimi' },
      party1Id: { label: 'Landlord ID', placeholder: '0034567890', defaultValue: '0034567890' },
      party2Name: { label: 'Tenant Name', placeholder: 'Parisa Naderi', defaultValue: 'Parisa Naderi' },
      party2Id: { label: 'Tenant ID', placeholder: '0065432109', defaultValue: '0065432109' },
      originalRef: { label: 'Original Lease Reference', placeholder: 'Lease dated 1404/01/15', defaultValue: 'Original lease dated 1404/01/15 for Unit 4, No. 12 Shariati Ave' },
      newDeposit: { label: 'Updated Deposit Amount (Toman)', placeholder: '650000000', defaultValue: '650000000' },
      actionSummary: { label: 'Renewal or Move-Out Terms', placeholder: '12-month renewal...', defaultValue: '12-month extension at updated 22,000,000 Toman monthly rent with all original covenants intact' },
    },
    clauses: [
      'Article 1 (Amendment): Referring to {{originalRef}}, both parties mutually agree to {{actionSummary}}.',
      'Article 2 (Updated Deposit): Adjusted security deposit is confirmed at {{newDeposit}} Toman ({{newDepositWords}}).',
      'Article 3 (Continuity): All non-conflicting terms of the underlying agreement remain in full force.',
    ],
  },
  'commercial-store-lease': {
    title: 'Commercial Shop & Office Lease',
    subtitle: 'Business premises lease explicitly excluding goodwill / key-money claims',
    partyOneRole: 'Commercial Landlord',
    partyTwoRole: 'Commercial Tenant',
    fields: {
      party1Name: { label: 'Landlord Name', placeholder: 'Asghar Mansouri', defaultValue: 'Asghar Mansouri' },
      party1Id: { label: 'Landlord ID', placeholder: '0011223300', defaultValue: '0011223300' },
      party2Name: { label: 'Business / Tenant Name', placeholder: 'Parsian Trading Co.', defaultValue: 'Parsian Commercial Trading Co.' },
      party2Id: { label: 'Business Tax / Reg. ID', placeholder: '10105544332', defaultValue: '10105544332' },
      shopSpec: { label: 'Unit Details & Permitted Trade', placeholder: '65 sqm retail unit...', defaultValue: '65 sqm ground-floor retail shop on Mirdamad Blvd for authorized office equipment sales' },
      shopDeposit: { label: 'Commercial Deposit (Toman)', placeholder: '1000000000', defaultValue: '1000000000' },
      shopRent: { label: 'Monthly Commercial Rent (Toman)', placeholder: '65000000', defaultValue: '65000000' },
    },
    clauses: [
      'Article 1 (Commercial Use): {{shopSpec}} leased under the 1376 Lease Act with zero key-money or goodwill rights.',
      'Article 2 (Financial Terms): Security deposit is {{shopDeposit}} Toman ({{shopDepositWords}}) and monthly rent is {{shopRent}} Toman ({{shopRentWords}}).',
      'Article 3 (Taxes & Goodwill Exclusion): The Tenant acquires no goodwill rights and bears business income taxes and staff insurance.',
    ],
  },
  'plate-transfer-poa': {
    title: 'License Plate Release & Transfer Covenant',
    subtitle: 'Deadline guarantee for plate swap, traffic fines, tolls & liability separation',
    partyOneRole: 'Seller (Plate Holder)',
    partyTwoRole: 'Buyer (Transferee)',
    fields: {
      party1Name: { label: 'Seller Name', placeholder: 'Bahram Yousefi', defaultValue: 'Bahram Yousefi' },
      party1Id: { label: 'Seller ID', placeholder: '0045678901', defaultValue: '0045678901' },
      party2Name: { label: 'Buyer Name', placeholder: 'Shahram Kamali', defaultValue: 'Shahram Kamali' },
      party2Id: { label: 'Buyer ID', placeholder: '0089012345', defaultValue: '0089012345' },
      carPlateInfo: { label: 'Vehicle & Plate Details', placeholder: 'Dena Plus 1402...', defaultValue: 'Dena Plus Turbo 1402, Plate 62B914-44, VIN IR94...' },
      deadlineDays: { label: 'Plate Swap Deadline & Penalty', placeholder: '10 business days', defaultValue: 'Within 10 business days of signing subject to 1,000,000 Toman daily delay penalty' },
    },
    clauses: [
      'Article 1 (Plate Swap Obligation): Buyer {{party2Name}} agrees to complete plate release and transfer for {{carPlateInfo}} {{deadlineDays}}.',
      'Article 2 (Liability Cutoff): From handover timestamp forward, all traffic violations, tolls, and accidents rest solely with the Buyer.',
    ],
  },
  'vehicle-rental-agreement': {
    title: 'Vehicle Rental Agreement',
    subtitle: 'Mileage allowance, body condition check, fine deposit & insurance responsibility',
    partyOneRole: 'Vehicle Owner / Agency',
    partyTwoRole: 'Renter',
    fields: {
      party1Name: { label: 'Rental Agency / Owner', placeholder: 'Arsam Rent-a-Car', defaultValue: 'Arsam Executive Car Rental' },
      party1Id: { label: 'Agency Reg. ID', placeholder: '14008877665', defaultValue: '14008877665' },
      party2Name: { label: 'Renter Name', placeholder: 'Hamed Norouzi', defaultValue: 'Hamed Norouzi' },
      party2Id: { label: 'Renter National ID', placeholder: '0023456781', defaultValue: '0023456781' },
      rentalCarSpec: { label: 'Car Model & Odometer', placeholder: 'Tara Automatic 1403...', defaultValue: 'White Tara Automatic 1403, initial mileage 34,200 km, inspected exterior' },
      dailyRate: { label: 'Total Rental Fee (Toman)', placeholder: '18000000', defaultValue: '18000000' },
      carDeposit: { label: 'Security & Fines Deposit (Toman)', placeholder: '15000000', defaultValue: '15000000' },
    },
    clauses: [
      'Article 1 (Handover): {{rentalCarSpec}} delivered with full tank and standard safety kit.',
      'Article 2 (Fee & Deposit): Total rental fee is {{dailyRate}} Toman ({{dailyRateWords}}) plus {{carDeposit}} Toman ({{carDepositWords}}) fine deposit refunded after clearance.',
      'Article 3 (Care & Non-Transfer): Renter may not sub-rent the vehicle and bears uninsured damage costs.',
    ],
  },
  'seo-marketing-contract': {
    title: 'SEO & Digital Marketing Contract',
    subtitle: 'Technical SEO, content strategy, monthly Search Console KPIs & white-hat standards',
    partyOneRole: 'Client',
    partyTwoRole: 'SEO Agency / Consultant',
    fields: {
      party1Name: { label: 'Client Brand Name', placeholder: 'Diba E-Commerce', defaultValue: 'Diba E-Commerce Store' },
      party1Id: { label: 'Client ID', placeholder: '10107766554', defaultValue: '10107766554' },
      party2Name: { label: 'Agency / SEO Lead', placeholder: 'Rad SEO Studio', defaultValue: 'Rad Digital Marketing Agency' },
      party2Id: { label: 'Agency ID', placeholder: '00558877112', defaultValue: '00558877112' },
      seoScope: { label: 'Domain & SEO Scope', placeholder: 'Technical SEO & Core Web Vitals...', defaultValue: 'Technical SEO, Core Web Vitals optimization, keyword research, and content roadmap for primary domain' },
      monthlyRetainer: { label: 'Monthly Retainer Fee (Toman)', placeholder: '22000000', defaultValue: '22000000' },
      seoDuration: { label: 'Contract Duration', placeholder: '6 Months', defaultValue: '6 calendar months with transparent monthly Search Console progress reports' },
    },
    clauses: [
      'Article 1 (SEO Scope): Execution of {{seoScope}} adhering strictly to white-hat search engine guidelines.',
      'Article 2 (Retainer & Term): Duration is {{seoDuration}} at a monthly retainer of {{monthlyRetainer}} Toman ({{monthlyRetainerWords}}) excluding external PR budget.',
      'Article 3 (Data Ownership): Search Console and Analytics accounts remain sole Client property.',
    ],
  },
  'mobile-app-dev-contract': {
    title: 'Mobile App & Software Engineering Contract',
    subtitle: 'iOS / Android / API sprint milestones, Git repository handover & SLA bug warranty',
    partyOneRole: 'Client / Startup',
    partyTwoRole: 'Engineering Team',
    fields: {
      party1Name: { label: 'Client / Startup Name', placeholder: 'Pouyan Smart Tech', defaultValue: 'Pouyan Smart Technologies' },
      party1Id: { label: 'Client Reg. ID', placeholder: '14003210987', defaultValue: '14003210987' },
      party2Name: { label: 'Lead Engineer / Team', placeholder: 'Soheil Radmanesh', defaultValue: 'Soheil Radmanesh & Partners' },
      party2Id: { label: 'Lead National ID', placeholder: '0017896543', defaultValue: '0017896543' },
      appSpec: { label: 'Platforms & Core Modules', placeholder: 'Android, PWA, API & Admin', defaultValue: 'Android app, Progressive Web App (PWA), REST APIs, and admin analytics dashboard' },
      appTotalFee: { label: 'Total Project Budget (Toman)', placeholder: '185000000', defaultValue: '185000000' },
    },
    clauses: [
      'Article 1 (Engineering Scope): Design and build {{appSpec}} per the approved technical specification (SRS).',
      'Article 2 (Budget & Sprints): Total project price is {{appTotalFee}} Toman ({{appTotalFeeWords}}), tied to verified sprint deliverables.',
      'Article 3 (Git Handover & SLA): Full source code merges into Client Git repository upon settlement, backed by a 6-month critical bug SLA.',
    ],
  },
  'content-production-contract': {
    title: 'Content Creation & Social Media Management',
    subtitle: 'Monthly posts, Reels/video production, editorial calendar & brand copyright',
    partyOneRole: 'Brand / Client',
    partyTwoRole: 'Content Creator',
    fields: {
      party1Name: { label: 'Brand Name', placeholder: 'Royal Aesthetics', defaultValue: 'Royal Branding Group' },
      party1Id: { label: 'Brand Phone / ID', placeholder: '09123456789', defaultValue: '09123456789' },
      party2Name: { label: 'Creator / Admin Name', placeholder: 'Narges Farhadi', defaultValue: 'Narges Farhadi' },
      party2Id: { label: 'Creator National ID', placeholder: '0056781234', defaultValue: '0056781234' },
      contentDeliverables: { label: 'Monthly Deliverables', placeholder: '12 posts, 8 Reels...', defaultValue: '12 designed carousel posts, 8 edited Reels videos, and daily DM/comment community management' },
      contentMonthlyFee: { label: 'Monthly Retainer (Toman)', placeholder: '16000000', defaultValue: '16000000' },
    },
    clauses: [
      'Article 1 (Deliverables): Creator delivers {{contentDeliverables}} in compliance with Client brand guidelines.',
      'Article 2 (Fee & IP): Monthly pay of {{contentMonthlyFee}} Toman ({{contentMonthlyFeeWords}}), granting Client full commercial ownership of all assets.',
    ],
  },
  'sales-agency-contract': {
    title: 'Sales Agency & Commission Agreement',
    subtitle: 'Assigned sales territory, net commission rate, guarantee bond & price discipline',
    partyOneRole: 'Principal / Manufacturer',
    partyTwoRole: 'Sales Agent',
    fields: {
      party1Name: { label: 'Supplier Company', placeholder: 'Zagros Foods Co.', defaultValue: 'Zagros Commercial Distribution Co.' },
      party1Id: { label: 'Company Reg. ID', placeholder: '10203040506', defaultValue: '10203040506' },
      party2Name: { label: 'Sales Agent Name', placeholder: 'Shomal Distribution', defaultValue: 'Shomal Goods Distribution' },
      party2Id: { label: 'Agent National / Reg. ID', placeholder: '0098123456', defaultValue: '0098123456' },
      territoryScope: { label: 'Territory & Commission Rate', placeholder: 'Mazandaran, 8% net sales...', defaultValue: 'Authorized sales representation across Mazandaran Province at 8% net collected revenue commission' },
      guaranteeBond: { label: 'Performance Bond Value (Toman)', placeholder: '500000000', defaultValue: '500000000' },
    },
    clauses: [
      'Article 1 (Appointment): Principal grants {{territoryScope}} subject to official price lists.',
      'Article 2 (Bond & Commission): Agent provides {{guaranteeBond}} Toman ({{guaranteeBondWords}}) guarantee bond; commissions settle monthly.',
    ],
  },
  'subcontractor-agreement': {
    title: 'Subcontractor & Construction Execution Contract',
    subtitle: 'Progress billing, 10% performance retention, HSE safety & supervisor sign-off',
    partyOneRole: 'Main Contractor / Client',
    partyTwoRole: 'Subcontractor',
    fields: {
      party1Name: { label: 'Main Contractor Name', placeholder: 'Abnieh Gostar Co.', defaultValue: 'Abnieh Gostar Paydar Co.' },
      party1Id: { label: 'Contractor ID', placeholder: '10101112131', defaultValue: '10101112131' },
      party2Name: { label: 'Subcontractor Name', placeholder: 'Mohsen Jafari', defaultValue: 'Mohsen Jafari' },
      party2Id: { label: 'Subcontractor National ID', placeholder: '0077123456', defaultValue: '0077123456' },
      workPackage: { label: 'Work Package Scope', placeholder: 'MEP piping & electrical...', defaultValue: 'Full mechanical plumbing and electrical installation across 3 residential floors per engineering blueprints' },
      subcontractValue: { label: 'Estimated Contract Value (Toman)', placeholder: '420000000', defaultValue: '420000000' },
    },
    clauses: [
      'Article 1 (Scope & HSE): Execution of {{workPackage}} in full compliance with national building codes and HSE safety rules.',
      'Article 2 (Progress Billing): Estimated sum is {{subcontractValue}} Toman ({{subcontractValueWords}}), subject to supervisor approval and 10% retention.',
    ],
  },
  'employee-settlement-form': {
    title: 'Final Employee Clearance & Severance Release',
    subtitle: 'Full settlement of final wages, Eid bonus, severance pay & company asset return',
    partyOneRole: 'Employer / Company',
    partyTwoRole: 'Departing Employee',
    fields: {
      party1Name: { label: 'Employer Name', placeholder: 'Parto Sanat Shargh', defaultValue: 'Parto Sanat Shargh Co.' },
      party1Id: { label: 'Employer Workshop / Reg. ID', placeholder: '14009876543', defaultValue: '14009876543' },
      party2Name: { label: 'Employee Name', placeholder: 'Sepideh Moradi', defaultValue: 'Sepideh Moradi' },
      party2Id: { label: 'Employee National ID', placeholder: '0031987654', defaultValue: '0031987654' },
      servicePeriod: { label: 'Service Term & Line Items', placeholder: '1403/05/01 to 1405/01/30', defaultValue: 'Employment term 1403/05/01–1405/01/30 covering salary, Eid bonus, severance & unused leave' },
      finalPayAmount: { label: 'Net Settlement Paid (Toman)', placeholder: '68500000', defaultValue: '68500000' },
    },
    clauses: [
      'Article 1 (Full Settlement Acknowledgment): I, {{party2Name}}, confirm receiving all statutory entitlements for {{servicePeriod}} totaling {{finalPayAmount}} Toman ({{finalPayAmountWords}}) from {{party1Name}}.',
      'Article 2 (Mutual Release): All company assets have been returned and both parties release each other from further financial claims.',
    ],
  },
  'mutual-cancellation-iqaleh': {
    title: 'Mutual Contract Cancellation Agreement (Iqaleh)',
    subtitle: 'Amicable termination of an earlier agreement with clear refund settlement terms',
    partyOneRole: 'First Party',
    partyTwoRole: 'Second Party',
    fields: {
      party1Name: { label: 'First Party Name', placeholder: 'Kaveh Rafiei', defaultValue: 'Kaveh Rafiei' },
      party1Id: { label: 'First Party National ID', placeholder: '0041234567', defaultValue: '0041234567' },
      party2Name: { label: 'Second Party Name', placeholder: 'Azadeh Hosseini', defaultValue: 'Azadeh Hosseini' },
      party2Id: { label: 'Second Party National ID', placeholder: '0078654321', defaultValue: '0078654321' },
      priorContractRef: { label: 'Cancelled Contract Reference', placeholder: 'Contract #108 dated...', defaultValue: 'Prior cooperation / sale contract #108 dated 1404/11/20' },
      refundedSum: { label: 'Refunded Settlement Amount (Toman)', placeholder: '100000000', defaultValue: '100000000' },
    },
    clauses: [
      'Article 1 (Mutual Rescission): Pursuant to Civil Code Art. 283, both parties mutually cancel {{priorContractRef}} effective upon signing.',
      'Article 2 (Refund Settlement): The sum of {{refundedSum}} Toman ({{refundedSumWords}}) is refunded in full discharge of all obligations.',
    ],
  },
  'formal-legal-notice': {
    title: 'Formal Pre-Litigation Legal Notice Draft',
    subtitle: 'Structured notice demanding payment, vacation, or contract performance before filing',
    partyOneRole: 'Claimant / Sender',
    partyTwoRole: 'Addressee',
    fields: {
      party1Name: { label: 'Claimant Name', placeholder: 'Sohrab Farzaneh', defaultValue: 'Sohrab Farzaneh' },
      party1Id: { label: 'Claimant National ID', placeholder: '0029876543', defaultValue: '0029876543' },
      party2Name: { label: 'Addressee Name', placeholder: 'Sepand Trading Co.', defaultValue: 'Sepand Commercial Trading Co.' },
      party2Id: { label: 'Addressee ID', placeholder: '10320998877', defaultValue: '10320998877' },
      noticeTopic: { label: 'Notice Subject & Deadline', placeholder: '5-day payment notice...', defaultValue: 'Formal demand for contractual performance or payment of overdue balance within 5 business days' },
      claimAmount: { label: 'Claimed Amount (Toman)', placeholder: '120000000', defaultValue: '120000000' },
    },
    clauses: [
      'Subject: {{noticeTopic}}.',
      'Dear {{party2Name}}, due to overdue maturity, you are formally notified to fulfill your obligation or remit {{claimAmount}} Toman ({{claimAmountWords}}) within 5 business days.',
      'Failure to cure within the notice window will serve as formal evidentiary record in court proceedings plus statutory delay damages.',
    ],
  },
  'local-witness-affidavit': {
    title: 'Witness Affidavit & Local Testimony Form',
    subtitle: 'Formal signed witness statement for residency, possession, solvency, or conduct',
    partyOneRole: 'Applicant',
    partyTwoRole: 'Lead Witness',
    fields: {
      party1Name: { label: 'Applicant Name', placeholder: 'Abbas Zarei', defaultValue: 'Abbas Zarei' },
      party1Id: { label: 'Applicant National ID', placeholder: '0061234567', defaultValue: '0061234567' },
      party2Name: { label: 'First Witness Name', placeholder: 'Javad Mohammadi', defaultValue: 'Javad Mohammadi (First Witness & Neighbor)' },
      party2Id: { label: 'Witness National ID', placeholder: '0051122334', defaultValue: '0051122334' },
      affidavitFact: { label: 'Facts Attested', placeholder: 'Continuous residency since 1400...', defaultValue: 'We, the undersigned witnesses, affirm in full legal awareness that the applicant has resided peacefully at the stated address since 1400' },
    },
    clauses: [
      'Statement of Facts: {{affidavitFact}}.',
      'Witnesses confirm the accuracy of this testimony by affixing their names, national IDs, phone numbers, and signatures below.',
    ],
  },
  'equipment-custody-loan': {
    title: 'Hardware & Asset Custody Handover Form',
    subtitle: 'Tracking laptop, camera, tools, or company gear serial numbers assigned to staff',
    partyOneRole: 'Owner / Company',
    partyTwoRole: 'Custodian (Employee)',
    fields: {
      party1Name: { label: 'Company Name', placeholder: 'Aseman Creative Agency', defaultValue: 'Aseman Creative Studio' },
      party1Id: { label: 'Company Reg. ID', placeholder: '14007654321', defaultValue: '14007654321' },
      party2Name: { label: 'Custodian Name', placeholder: 'Kianoosh Farhadi', defaultValue: 'Kianoosh Farhadi' },
      party2Id: { label: 'Custodian National ID', placeholder: '0073456789', defaultValue: '0073456789' },
      assetSerialSpec: { label: 'Equipment & Serial Numbers', placeholder: 'MacBook Pro 16" C02...', defaultValue: '1) MacBook Pro 16-inch (S/N: C02Z89K)  2) Original Charger & Protective Sleeve valued at 120M Toman' },
    },
    clauses: [
      'Article 1 (Assigned Equipment): The items {{assetSerialSpec}} are entrusted to {{party2Name}} for work duties.',
      'Article 2 (Care & Return): The Custodian accepts full responsibility for safekeeping and prompt return upon project end.',
    ],
  },
  'guarantee-instrument-receipt': {
    title: 'Guarantee Check & Promissory Note Custody Receipt',
    subtitle: 'Record Sayadi check or promissory note serials held as performance or move-out security',
    partyOneRole: 'Holder (Beneficiary)',
    partyTwoRole: 'Issuer (Depositor)',
    fields: {
      party1Name: { label: 'Holder / Company Name', placeholder: 'Mehregan Commerce Co.', defaultValue: 'Mehregan Commerce Co.' },
      party1Id: { label: 'Holder Reg. / National ID', placeholder: '10106655443', defaultValue: '10106655443' },
      party2Name: { label: 'Issuer Full Name', placeholder: 'Amirreza Soleimani', defaultValue: 'Amirreza Soleimani' },
      party2Id: { label: 'Issuer National ID', placeholder: '0049876543', defaultValue: '0049876543' },
      instrumentDetails: { label: 'Sayadi Check / Promissory Serial & Bank', placeholder: '16-digit Sayadi ID / Note Serial...', defaultValue: 'Treasury Promissory Note Serial #458910 issued strictly as non-transferable performance security' },
      guaranteeSum: { label: 'Face Value (Toman)', placeholder: '200000000', defaultValue: '200000000' },
      returnCondition: { label: 'Return Timeline & Condition', placeholder: 'Within 3 business days after clearance...', defaultValue: 'Within 3 business days upon contract completion and final mutual clearance' },
    },
    clauses: [
      'Article 1 (Custody Record): This confirms {{instrumentDetails}} with a face value of {{guaranteeSum}} Toman ({{guaranteeSumWords}}) is deposited in trust with {{party1Name}} solely as contract security.',
      'Article 2 (Non-Transferable Trust): This negotiable instrument is held strictly for security and may not be endorsed or assigned to third parties.',
      'Article 3 (Return Obligation): The original security instrument shall be returned intact to the Issuer {{returnCondition}}.',
    ],
  },
  'freelance-proposal-invoice': {
    title: 'Freelance Project Proposal & Proforma Invoice',
    subtitle: 'Detailed scope for web design, hosting, domain registration, SEO & deposit terms',
    partyOneRole: 'Freelancer / Studio',
    partyTwoRole: 'Client',
    fields: {
      party1Name: { label: 'Freelancer / Studio Name', placeholder: 'Aria Design Studio', defaultValue: 'Aria Design & Development Studio' },
      party1Id: { label: 'National ID / Phone', placeholder: '09123456789', defaultValue: '09123456789' },
      party2Name: { label: 'Client / Brand Name', placeholder: 'Modern Goods Store', defaultValue: 'Modern Goods Online Store' },
      party2Id: { label: 'Client ID / Reg. No.', placeholder: '0045671234', defaultValue: '0045671234' },
      proposalItems: { label: 'Technical Scope (Design, Hosting, Domain, SEO)', placeholder: 'Custom website + hosting & domain...', defaultValue: '1) Custom UI/UX & responsive e-commerce build  2) Domain & high-speed hosting setup  3) Baseline SEO & payment gateway' },
      proposalTotal: { label: 'Total Proposed Fee (Toman)', placeholder: '48000000', defaultValue: '48000000' },
      validityDays: { label: 'Quote Validity & Delivery Window', placeholder: 'Valid 7 days / 25 business days', defaultValue: 'Quote valid for 7 business days; project delivery within 25 business days after deposit' },
    },
    clauses: [
      'Article 1 (Deliverables): Proposed services cover {{proposalItems}} built to modern responsive mobile standards.',
      'Article 2 (Pricing & Deposit): Total fee is {{proposalTotal}} Toman ({{proposalTotalWords}}), payable 50% upfront upon approval and 50% upon final launch.',
      'Article 3 (Validity & Ownership): {{validityDays}}, and domain/hosting credentials are registered directly in the Client’s name.',
    ],
  },
};

export function localizeTemplate(tpl: ContractTemplate, lang: LanguageMode): ContractTemplate {
  if (lang === 'fa') return tpl;
  const en = TEMPLATE_EN_MAP[tpl.id];
  if (!en) {
    return {
      ...tpl,
      defaultTags: tpl.defaultTags.map((t) => localizeTag(t, 'en')),
    };
  }
  return {
    ...tpl,
    title: en.title,
    subtitle: en.subtitle,
    partyOneRole: en.partyOneRole,
    partyTwoRole: en.partyTwoRole,
    defaultTags: tpl.defaultTags.map((t) => localizeTag(t, 'en')),
    fields: tpl.fields.map((f) => {
      const fEn = en.fields[f.key];
      return fEn
        ? { ...f, label: fEn.label, placeholder: fEn.placeholder, defaultValue: fEn.defaultValue }
        : f;
    }),
    clauses: en.clauses,
  };
}

interface BlogEnItem {
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  contentParagraphs: string[];
}

const BLOG_EN_MAP: Record<string, BlogEnItem> = {
  'how-to-write-rental-contract': {
    title: 'Complete Guide to Drafting a Fraud-Proof Lease Agreement in 1405 / 2026',
    excerpt: 'Key checkpoints for title deed verification, tracking codes, vacate clauses, rental tax, and delay penalties.',
    category: 'Legal & Real Estate',
    readTime: '10 min read',
    date: 'Apr 4, 2026',
    contentParagraphs: [
      'Section 1 — Why Unambiguous Lease Terms Matter: Preparing a clear lease agreement is the strongest safeguard before handing over keys or wiring a security deposit. Most disputes arise from vague repair clauses or missing holdover compensation.',
      'Section 2 — Ownership & Identity Verification: Always verify original ownership deeds against national ID records, and inspect notary power-of-attorney clauses when an agent executes the lease.',
      'Section 3 — Separating Security Deposit, Rent & Utilities: Record both numeric and written-word sums cleanly, and specify verified bank IBAN accounts so monthly wire transfers form a verifiable audit trail.',
      'Section 4 — Minor vs. Structural Maintenance: Routine utilities and minor fixtures belong to the tenant, while structural plumbing, heating plants, elevators, and roofing remain landlord obligations.',
      'Section 5 — Holdover Penalty & Handover Minutes: Daily liquidated holdover damages encourage timely vacation, while an attached handover checklist records meter readings and interior condition.',
      'Section 6 — Rental Tax & Commission Transparency: Compute standard 25% statutory maintenance deduction and brokerage tariffs cleanly before signing.',
    ],
  },
  'car-transfer-and-sales-contract-1405': {
    title: '1405 Vehicle Sale Contract, Plate Transfer & Transfer Tax Guide',
    excerpt: 'Clear split of buyer vs. seller fees, plate replacement rates, notary POA risks, and staged payment safety.',
    category: 'Legal & Automotive',
    readTime: '9 min read',
    date: 'Apr 1, 2026',
    contentParagraphs: [
      'Section 1 — Protecting Both Parties in Vehicle Sales: Record VIN, engine number, plate number, and inspection reports inside the sale agreement before any major balance payment.',
      'Section 2 — Official 1405 Fee Allocation: Plate replacement and Green Card fees (2,000,000 Toman baseline) are borne by the buyer, while transfer taxes, prior traffic fines, and tolls belong to the seller.',
      'Section 3 — Safe Staged Payment Milestones: Keep the final balance for simultaneous settlement at the Plate Replacement Center upon plate release.',
    ],
  },
  'freelance-contract-checklist': {
    title: '10 Essential Clauses Every Freelancer & Client Needs in a Web Contract',
    excerpt: 'How to prevent scope creep, structure milestone payments, and lock in IP transfer safely.',
    category: 'Business & Freelance',
    readTime: '9 min read',
    date: 'Mar 29, 2026',
    contentParagraphs: [
      'Section 1 — Defining Project Scope: Software and design projects stall when included revisions and paid change requests share fuzzy boundaries. Itemize deliverables, pages, and integrations explicitly.',
      'Section 2 — Milestone Payment Schedule: Split fees into verifiable milestones—such as 40% upfront deposit, 30% staging sign-off, and 30% final delivery—rather than deferring payment until launch.',
      'Section 3 — Source Code & IP Ownership: Tie full commercial license and source-code handover strictly to final balance settlement.',
      'Section 4 — Review Windows & Acceptance: Grant a 5–7 business day review window per milestone so projects never hang indefinitely without sign-off.',
    ],
  },
  'check-and-number-to-words-rules': {
    title: 'Writing Check & Contract Amounts in Words Without Bank Rejections',
    excerpt: 'Why confusing Toman vs. Rial figures or misspellings invalidates negotiable instruments.',
    category: 'Finance & Admin',
    readTime: '8 min read',
    date: 'Mar 25, 2026',
    contentParagraphs: [
      'Section 1 — Priority of Written Words: Under banking regulations, whenever numeric figures conflict with written-word totals on a check, the written words prevail or trigger dishonor.',
      'Section 2 — Toman vs. Rial Conversion Discipline: Commercial checks are denominated in Rial while contracts frequently quote Toman—multiply Toman figures by 10 before issuing checks.',
      'Section 3 — Zero Corrections & Clean Verification: Always verify exact spelling using the DeskoPlus Number-to-Words converter and attach a signed handover receipt.',
    ],
  },
  'mahriyeh-and-labor-settlement': {
    title: 'How Index-Linked Mahriyeh & Gold Coin Valuation Work Under Central Bank CPI Rules',
    excerpt: 'Step-by-step guide to CPI inflation multipliers (1360–1405) plus gold coin rate calculations.',
    category: 'Legal & Family',
    readTime: '9 min read',
    date: 'Mar 22, 2026',
    contentParagraphs: [
      'Section 1 — Legal Basis for Cash Mahriyeh Indexation: Under Civil Code Note to Article 1082, cash Mahriyeh is adjusted proportionally using official Central Bank annual Consumer Price Index (CPI) ratios between marriage year and settlement year.',
      'Section 2 — Applying the CPI Multiplier: Multiply the nominal contract amount by (Target Year CPI / Marriage Year CPI) to determine today’s indexed value.',
      'Section 3 — Combining Gold Coins & Cash: Gold coins stipulated in marriage deeds are valued at current market coin rates and summed alongside indexed cash totals.',
    ],
  },
  'business-partnership-contract-guide': {
    title: 'Structuring Civil Business Partnerships & Profit Splits Without Disputes',
    excerpt: 'Valuing cash capital vs. operational work, right of first refusal, and binding arbitration clauses.',
    category: 'Business & Freelance',
    readTime: '8 min read',
    date: 'Mar 19, 2026',
    contentParagraphs: [
      'Section 1 — Separating Operational Salary from Equity Dividends: Compensating an active managing partner fairly before quarterly profit splits prevents resentment.',
      'Section 2 — Capital & Profit/Loss Allocation: Document exact cash deposits, intellectual contributions, spending limits, and dual-signature controls.',
      'Section 3 — Exit Rights & Arbitration: Include a right of first refusal and name mutually trusted arbitrators to resolve deadlocks rapidly.',
    ],
  },
  'promissory-note-and-undertaking-guide': {
    title: 'Promissory Notes, Financial Undertakings & Late-Payment Compensation Rules',
    excerpt: 'Safeguarding both creditors and obligors when issuing guarantee promissory notes and debt commitments.',
    category: 'Legal & Finance',
    readTime: '8 min read',
    date: 'Mar 16, 2026',
    contentParagraphs: [
      'Section 1 — Pairing Guarantees with Written Undertakings: Never sign a blank guarantee promissory note; reference the exact underlying agreement and non-transferability clause.',
      'Section 2 — Statutory Delay Compensation: Clear maturity dates and IBAN details enable lawful indexation claims upon default.',
    ],
  },
  'official-invoice-and-vat': {
    title: 'Issuing Compliant Sales Invoices & Applying 10% VAT After Discounts',
    excerpt: 'Mandatory line-item fields, discount ordering before VAT, and vertical POS vs. A4 formats.',
    category: 'Finance & Admin',
    readTime: '8 min read',
    date: 'Mar 14, 2026',
    contentParagraphs: [
      'Section 1 — Essential Invoice Elements: Include full seller/buyer names, issue date, unique invoice ID, itemized quantities, unit prices, discounts, VAT, and grand total.',
      'Section 2 — Discount Ordering Before VAT: Calculate 10% VAT strictly on the net taxable subtotal after line-item and invoice discounts.',
      'Section 3 — Vertical Compact vs. A4 Format: Use DeskoPlus compact vertical slips for mobile messaging and full A4 exports for corporate accounting.',
    ],
  },
  'diyeh-calculation-1405-guide': {
    title: '1405 Official Diyeh Rates (2.1B & 2.8B Toman), Haram Months & Arsh Explained',
    excerpt: 'Complete guide to 1405 Judiciary Diyeh tariffs, sacred-month aggravation rules, and percentage/fraction math.',
    category: 'Legal & Judiciary',
    readTime: '8 min read',
    date: 'Mar 11, 2026',
    contentParagraphs: [
      'Section 1 — Official 1405 Full Diyeh Rates: Standard non-Haram months stand at 2.1 Billion Toman (21B Rial) and Haram months at 2.8 Billion Toman (28B Rial).',
      'Section 2 — Haram Month Aggravation & Arsh Fractions: Understand when the one-third aggravation applies and how forensic medical percentages compute exact compensation.',
    ],
  },
  'employment-and-nda-guide': {
    title: 'Employment Agreements, Probation Rules & Enforcing Startup NDAs',
    excerpt: 'Mandatory labor contract elements, 1–3 month probation terms, and fixed liquidated damages for NDAs.',
    category: 'Business & HR',
    readTime: '8 min read',
    date: 'Mar 9, 2026',
    contentParagraphs: [
      'Section 1 — Essential Employment Clauses: Specify job scope, base salary, insurance, contract duration, and written probation periods.',
      'Section 2 — Four Pillars of Enforceable NDAs: Define confidential assets, survival term, return of files, and fixed liquidated penalties.',
    ],
  },
  'pre-sale-property-contract-guide': {
    title: 'Real Estate Sale Deed & Pre-Sale Checklist for 1405',
    excerpt: 'Auditing single-leaf title deeds, mortgage release obligations, and daily notary delay penalties.',
    category: 'Legal & Real Estate',
    readTime: '9 min read',
    date: 'Mar 7, 2026',
    contentParagraphs: [
      'Section 1 — Title Deed & Lien Audit: Always confirm single-leaf deed authenticity, plot numbers, and active bank mortgages before signing.',
      'Section 2 — Three-Step Safe Payment: Split consideration across signing deposit, handover date, and final notary execution.',
    ],
  },
  'construction-partnership-guide': {
    title: 'Construction Joint-Venture Equity Split, Relocation Bonus & Schedule Guide',
    excerpt: 'Balancing land equity vs. build costs, phased deed transfers, and material quality schedules.',
    category: 'Legal & Real Estate',
    readTime: '10 min read',
    date: 'Mar 5, 2026',
    contentParagraphs: [
      'Section 1 — Equity Ratio & Extras: Specify equity splits alongside penthouse/surplus floor rules and itemized finishing specs.',
      'Section 2 — Staged Deed Release: Release developer title shares strictly after framing, MEP rough-in, and final handover.',
    ],
  },
  'mobile-app-seo-contract-guide': {
    title: 'SEO, Digital Marketing & Mobile App Contracts with Clear KPIs',
    excerpt: 'Separating execution commitments from rank guarantees, Git code handover, and post-launch bug SLA.',
    category: 'Business & Freelance',
    readTime: '7 min read',
    date: 'Mar 3, 2026',
    contentParagraphs: [
      'Section 1 — White-Hat KPIs: Base SEO retainers on transparent Search Console tracking, Core Web Vitals, and content velocity.',
      'Section 2 — Source Code & SLA: Transfer full Git repository control at final invoice settlement with a clear bug-fix SLA.',
    ],
  },
  'labor-settlement-and-severance-1405': {
    title: '1405 Severance Pay, Eid Bonus & Employee Final Release Guide',
    excerpt: 'Step-by-step math for statutory severance, Eid bonus caps, unused leave, and clearance signing.',
    category: 'Business & HR',
    readTime: '7 min read',
    date: 'Mar 1, 2026',
    contentParagraphs: [
      'Section 1 — Statutory Severance & Bonus: Calculate one month base pay per service year plus proportional Eid bonuses.',
      'Section 2 — Mutual Clearance: Document bank transfer reference IDs and asset returns in a signed final release.',
    ],
  },
  'formal-legal-notice-ezharnameh': {
    title: 'Writing a Strong Formal Legal Notice Before Filing Court Claims',
    excerpt: 'Establishing statutory default dates, interest claims, and clear cure deadlines professionally.',
    category: 'Legal & Judiciary',
    readTime: '6 min read',
    date: 'Feb 27, 2026',
    contentParagraphs: [
      'Section 1 — Why Send Formal Notice First: Establish an indisputable cure window and delay-interest start date prior to litigation.',
    ],
  },
  'sales-agency-and-subcontracting-guide': {
    title: 'Sales Agency Commissions & Subcontractor Retention Best Practices',
    excerpt: 'Managing territorial exclusivity, performance bonds, 10% retention holdbacks, and insurance clearance.',
    category: 'Business & Freelance',
    readTime: '12 min read',
    date: 'Feb 24, 2026',
    contentParagraphs: [
      'Section 1 — Agency & Subcontract Safeguards: Specify exclusive territories, collected-revenue commission triggers, 10% retention holdbacks, and Article 38 Social Security clearance.',
      'Section 2 — HSE & Handover Protocols: Allocate workplace safety liability clearly and bind final retention release to formal commissioning sign-off.',
    ],
  },
  'presale-building-law-guide': {
    title: 'Comprehensive Guide to Property Pre-Sale Agreements Under 1405 Law',
    excerpt: 'Verifying building permits, tying stage payments to construction progress, delay penalties, and floor-area variance adjustments.',
    category: 'Legal & Real Estate',
    readTime: '15 min read',
    date: 'Feb 22, 2026',
    contentParagraphs: [
      'Section 1 — Pre-Sale Statutory Safeguards: Verify municipal building permits, landowner development authority, and registry plot identifiers before paying any booking deposit.',
      'Section 2 — Engineering Specs & Staged Installments: Specify floor level, orientation, deeded parking, material schedule, and milestone-linked payments supervised by the project engineer.',
      'Section 3 — Dual Delay Penalties & Assignment Rights: Stipulate separate daily penalties for late physical handover and late notary title deed transfer.',
    ],
  },
  'bounced-sayadi-check-lifting-1405': {
    title: 'Clearing Bounced Sayadi Checks in 1405 & Legal Enforcement Rules',
    excerpt: 'Six statutory methods to lift bounced-check restrictions, direct court writs via Sayadi tracking codes, and installment agreements.',
    category: 'Legal & Finance',
    readTime: '13 min read',
    date: 'Feb 20, 2026',
    contentParagraphs: [
      'Section 1 — Immediate Banking Restrictions: Under the amended Check Issuance Act, dishonored Sayadi checks freeze credit lines and block new checkbooks until formally cleared.',
      'Section 2 — Six Lawful Clearance Paths: Lift restrictions via account funding, surrendering the original bounced check, notarized creditor consent, blocked reserve deposit, or court acquittal.',
      'Section 3 — Direct Enforcement & Installment Settlements: Holders with a Sayadi tracking code can file directly for an enforcement writ while documenting partial or installment payments cleanly.',
    ],
  },
  'equipment-custody-and-trust-agreement': {
    title: 'Drafting Corporate Laptop, Equipment & Vehicle Custody Agreements',
    excerpt: 'Protecting company hardware with serial numbers, IMEI tracking, Civil Code trustee liability boundaries, and exit clearance.',
    category: 'Business & HR',
    readTime: '12 min read',
    date: 'Feb 18, 2026',
    contentParagraphs: [
      'Section 1 — Serial Number & Asset Identification: Record brand, model, S/N or IMEI, original accessories, and current valuation inside a signed custody handover form.',
      'Section 2 — Normal Wear vs. Negligent Damage: Distinguish ordinary depreciation from negligent loss or unauthorized third-party transfer under Civil Code trust provisions.',
      'Section 3 — Mandatory Return Before Final Settlement: Require verified hardware and vehicle return prior to releasing final payroll clearance and guarantee notes.',
    ],
  },
  'iqaleh-and-amicable-rescission-guide': {
    title: 'Mutual Contract Cancellation (Iqaleh) & Peaceful Deal Rescission Guide',
    excerpt: 'Iqaleh vs. unilateral rescission, risks of tearing paper drafts without written Iqaleh, deposit refunds, and broker commission rules.',
    category: 'Legal & Judiciary',
    readTime: '12 min read',
    date: 'Feb 15, 2026',
    contentParagraphs: [
      'Section 1 — Iqaleh Under Civil Code Article 283: Even when no cancellation option exists, both parties may mutually dissolve an existing contract amicably without court litigation.',
      'Section 2 — Never Tear Up Agreements Informally: Always execute a written mutual cancellation document listing refunded transfer receipts and returned guarantee checks.',
      'Section 3 — Broker Fees & Mutual Release: Address real-estate agency fee settlements clearly and include mutual witness-signed release clauses.',
    ],
  },
  'ats-resume-writing-guide-1405': {
    title: 'Complete ATS-Ready Resume Writing Guide for 1405 Hiring Pipelines',
    excerpt: 'How Applicant Tracking Systems parse resumes, quantifiable achievement bullets, QR portfolio links, and key differences between Persian RTL and English LTR CVs.',
    category: 'Business & HR',
    readTime: '14 min read',
    date: 'Apr 07, 2026',
    contentParagraphs: [
      'Section 1 — Why ATS Rejects 90% of Unstructured Resumes: Automated recruiting software strips visual tables and star ratings; clean selectable text and role-matched keywords dramatically improve ranking.',
      'Section 2 — Achievement-Focused Bullets & Structure: Pair an executive summary with reverse-chronological roles featuring measurable percentages and revenue or efficiency metrics.',
      'Section 3 — Bilingual Formatting & Portfolio QR: Tailor Persian RTL vs. international English LTR conventions cleanly and include a scannable QR link to live work samples.',
    ],
  },
  'freelance-proforma-invoice-and-receipt-1405': {
    title: 'Complete Guide to Freelance Proforma Invoices, VAT & Official Receipts (1405)',
    excerpt: 'Proforma vs. final invoice rules, proper discount-before-10%-VAT sequencing, mobile POS receipts, and milestone prepayment terms for freelancers.',
    category: 'Admin & Finance',
    readTime: '13 min read',
    date: 'Apr 06, 2026',
    contentParagraphs: [
      'Section 1 — Start Every Project with a Clear Proforma: Itemizing design, hosting, domain, and milestones eliminates scope arguments and locks down 50/50 or 40/30/30 payment triggers.',
      'Section 2 — Accurate 10% VAT & Discount Order: Deduct agreed discounts from gross subtotals before applying 10% VAT so corporate accounting departments approve your invoice on first review.',
      'Section 3 — Instant Mobile Payment Receipts: Issue compact vertical POS receipts with unique tracking IDs immediately after every transfer or installment.',
    ],
  },
  'remote-work-and-source-code-handover-guide': {
    title: 'Zero-to-One Guide for Remote Work Contracts & Source-Code Handover',
    excerpt: 'Stopping scope creep, gating Git source-code IP transfer until final payment, NDA rules, approval windows, and remote online signing.',
    category: 'Business & Freelance',
    readTime: '15 min read',
    date: 'Apr 05, 2026',
    contentParagraphs: [
      'Section 1 — Controlling Scope Creep & Revision Caps: Clearly distinguish minor bug fixes (up to two included rounds) from paid change requests outside the agreed SRS scope.',
      'Section 2 — Conditional IP & Source-Code Transfer: Explicitly tie Git repository and editable design file ownership to 100% settlement of final milestone payments.',
      'Section 3 — Remote Signing & Equipment Custody: Use digital touch-signature links across cities and pair laptop loans with serial-numbered custody agreements.',
    ],
  },
  'official-letterhead-paper-sizes-and-digital-archive': {
    title: 'Choosing Paper Sizes, Official Letterheads, Signatures & Digital Archiving',
    excerpt: 'When to use A4 Portrait, A4 Landscape, A5, or A3, matching print color modes, comparing PDF vs. layered DOCX, and persistent browser archiving.',
    category: 'Admin & Finance',
    readTime: '13 min read',
    date: 'Apr 05, 2026',
    contentParagraphs: [
      'Section 1 — Selecting Standard Paper Dimensions: Use A4 Portrait for formal letters and legal contracts, A4 Landscape for wide invoice tables, and compact A5 for field delivery slips.',
      'Section 2 — Smart Auto-Fitting Letterheads & B&W Contrast: Ensure full-width headers shift content cleanly downward and preserve ink legibility when printing in grayscale.',
      'Section 3 — PDF vs. Layered Word & Browser Archive: Export PDF for locked distribution, DOCX for offline Word edits, and pin long-term contracts inside IndexedDB.',
    ],
  },
};

export function localizeBlogPost(post: BlogPost, lang: LanguageMode): BlogPost {
  if (lang === 'fa') return post;
  const en = BLOG_EN_MAP[post.id];
  if (!en) return { ...post, author: 'Younes Hayati' };
  return { ...post, ...en, author: 'Younes Hayati', sections: undefined };
}

interface PlanEnItem {
  name: string;
  subtitle: string;
  durationLabel: string;
  badgeText: string;
  features: string[];
}

const PLAN_EN_MAP: Record<string, PlanEnItem> = {
  pro: {
    name: 'Pro Plan',
    subtitle: 'Ideal for freelancers, real-estate agents & growing teams',
    durationLabel: '3-Month Pass (90 Days)',
    badgeText: 'Best Seller',
    features: [
      'Unlimited access to legal, real estate, freelance & office contracts',
      'Watermark-free high-res PNG, PDF & editable Word (.docx) exports',
      'Unlimited watermark-free Freelancer Invoices & Instant Receipts',
      'Smart headers, realistic ink stamps + full custom color wheel picker',
      'Up to 3 Resume Builder exports/month (subtle footer attribution)',
      'Remote Party 2 online signing links & local archive retention',
    ],
  },
  ultra: {
    name: 'Ultra Plan',
    subtitle: 'Best Value for companies, law offices & power freelancers',
    durationLabel: '3-Month Pass (90 Days)',
    badgeText: 'Best Value',
    features: [
      'Everything in Pro + Construction JV, NDA & Software Dev templates',
      'AI Legal Assistant & AI Resume Polisher (Coming Soon)',
      'Unlimited Branding-Free Resumes + all 8 VIP colorful templates',
      '3-Mode Custom Watermarks (Diagonal, Tiled, Brand Logo) + QR Verification',
      'Reusable Client Profiles Vault for 1-click contract autofill',
      'VIP Phone & Telegram priority support + continuous updates',
    ],
  },
};

export function localizePlan(plan: SubscriptionPlan, lang: LanguageMode): SubscriptionPlan {
  if (lang === 'fa') return plan;
  const en = PLAN_EN_MAP[plan.id];
  return en ? { ...plan, ...en } : plan;
}
