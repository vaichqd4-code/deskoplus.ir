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
    title: 'Complete Guide to Drafting a Fraud-Proof Lease Agreement in 2026',
    excerpt: 'Key checkpoints for title deed verification, tracking codes, vacate clauses, and delay penalties.',
    category: 'Legal & Real Estate',
    readTime: '6 min read',
    date: 'Apr 1, 2026',
    contentParagraphs: [
      'Preparing an unambiguous lease agreement is the most important safeguard before handing over keys or wiring a security deposit. Most landlord-tenant disputes arise from unclear maintenance clauses or missing holdover penalties.',
      'Always verify ownership documents against the landlord’s national ID before signing, and specify annual rent adjustment terms cleanly in multi-year or commercial leases.',
      'DeskoPlus automatically embeds essential clauses covering holdover compensation, utility billing, and parking/storage handover directly inside your lease template.',
    ],
  },
  'freelance-contract-checklist': {
    title: '7 Essential Clauses Every Freelancer & Client Needs in a Web Contract',
    excerpt: 'How to prevent scope creep and delayed final milestone payments with clean legal wording.',
    category: 'Business & Freelance',
    readTime: '5 min read',
    date: 'Mar 29, 2026',
    contentParagraphs: [
      'Software and design projects frequently stall when the boundary between included revisions and paid change requests is undefined.',
      'Splitting compensation into three verifiable milestones (40% deposit, 30% staging sign-off, 30% final delivery) protects both cashflow and delivery quality while tying source-code IP transfer to full settlement.',
      'Pairing the DeskoPlus web contract template with an NDA locks in mutual clarity before kickoff.',
    ],
  },
  'check-and-number-to-words-rules': {
    title: 'Writing Check & Contract Amounts in Words Without Bank Rejections',
    excerpt: 'Why confusing Toman vs. Rial figures or misspellings invalidates commercial instruments.',
    category: 'Finance & Admin',
    readTime: '4 min read',
    date: 'Mar 25, 2026',
    contentParagraphs: [
      'When written words differ from numeric figures on negotiable instruments, banking regulations give precedence to the written-word amount.',
      'Verify every milestone figure using the DeskoPlus Number-to-Words utility in both Toman and Rial before filling checks or sale deeds.',
      'Recording exact tracking IDs and instrument serial numbers inside receipts reinforces evidentiary clarity.',
    ],
  },
  'real-estate-commission-formula': {
    title: 'Calculating Official Real-Estate Brokerage Commission & Rent Conversion',
    excerpt: 'Standard brokerage fee percentages for sales and leases plus 10% VAT computation.',
    category: 'Legal & Real Estate',
    readTime: '5 min read',
    date: 'Mar 22, 2026',
    contentParagraphs: [
      'Standard property sales commission typically equals 0.25% of transaction value per side plus 10% VAT on the commission amount.',
      'For leases, deposits convert at the standard ratio (commonly 30M Toman deposit per 1M monthly rent) to compute equivalent monthly rent, with each side paying 25% of one month’s equivalent rent plus VAT.',
      'Use the DeskoPlus Real Estate Calculator anytime to verify both parties’ exact shares instantly.',
    ],
  },
  'nda-importance-startups': {
    title: 'Why Founders Should Execute an NDA Before Pitching Code or Business Models',
    excerpt: 'Structuring enforceable confidentiality terms and liquidated damages for early-stage teams.',
    category: 'Business & Freelance',
    readTime: '4 min read',
    date: 'Mar 18, 2026',
    contentParagraphs: [
      'Early founders routinely share product roadmaps, client lists, and source code with prospective contractors before securing written confidentiality.',
      'An effective NDA precisely defines confidential scope, sets a clear survival term, and specifies liquidated damages payable upon breach without requiring protracted loss calculation.',
    ],
  },
  'official-invoice-and-vat': {
    title: 'Issuing Compliant Sales Invoices & Applying 10% VAT After Discounts',
    excerpt: 'Mandatory line-item fields, discount ordering before VAT, and digital archive readiness.',
    category: 'Finance & Admin',
    readTime: '4 min read',
    date: 'Mar 14, 2026',
    contentParagraphs: [
      'In commercial billing, VAT (10%) must be calculated on the net taxable amount after line-item and invoice-wide discounts rather than gross totals.',
      'The free DeskoPlus Invoice Generator lets you add line items, discounts, and VAT rates, exporting print-ready PDF or PNG files in seconds.',
    ],
  },
  'labor-law-eid-severance': {
    title: 'How Net Salary, 7% Social Insurance, Annual Bonus & Severance Are Computed',
    excerpt: 'Quick breakdown of 60-day year-end bonus formulas, tenure severance, and payroll allowances.',
    category: 'Finance & Admin',
    readTime: '5 min read',
    date: 'Mar 10, 2026',
    contentParagraphs: [
      'Transparent monthly payroll breakdowns help employers and staff avoid year-end settlement disputes.',
      'Worker social insurance share is generally 7% of insurable base wages and allowances, while statutory year-end bonuses equal two months of base pay (up to annual caps) and severance equals one month per year of tenure.',
    ],
  },
};

export function localizeBlogPost(post: BlogPost, lang: LanguageMode): BlogPost {
  if (lang === 'fa') return post;
  const en = BLOG_EN_MAP[post.id];
  if (!en) return post;
  return { ...post, ...en };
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
    durationLabel: '3-Month Pass',
    badgeText: 'Best Seller',
    features: [
      'Unlimited access to all standard legal, lease, and business contracts',
      'Watermark-free high-res PNG Gallery, PDF & valid Word (.docx) exports',
      'Custom letterhead, business logo & branded document tags',
      'Archive and re-edit up to 50 documents in your workspace account',
      'Standard ticketed support on business days',
    ],
  },
  ultra: {
    name: 'Ultra Plan',
    subtitle: 'Built for companies, legal offices & high-volume executives',
    durationLabel: '3-Month Pass',
    badgeText: 'Recommended',
    features: [
      'Full access to specialized partnership, NDA & commercial agreements',
      'Custom digital seal, legal tags & unique tracking code signatures',
      'Unlimited document archive plus upcoming advanced office utilities',
      'Priority access to upcoming smart clause drafting tools',
      'VIP support channel and instant legal template updates',
    ],
  },
};

export function localizePlan(plan: SubscriptionPlan, lang: LanguageMode): SubscriptionPlan {
  if (lang === 'fa') return plan;
  const en = PLAN_EN_MAP[plan.id];
  return en ? { ...plan, ...en } : plan;
}
