export type ContractCategory = 'legal' | 'business' | 'freelance' | 'admin';
export type LanguageMode = 'fa' | 'en';
export type LetterheadStyle = 'classic' | 'modern' | 'minimal' | 'bilingual';
export type StampTier = 'free' | 'pro' | 'ultra';
export type StampInkColor = 'navy' | 'crimson' | 'emerald' | 'gold';

export type SmartHeaderPreset =
  | 'none'
  | 'legal_scales'
  | 'corporate'
  | 'freelance_finance'
  | 'notary_formal'
  | 'payroll_hr'
  | 'official_circular'
  | 'realestate_agency'
  | 'certificate_award';

export type SmartFramePreset =
  | 'none'
  | 'classic_double'
  | 'minimal_corner'
  | 'luxury_gold'
  | 'notary_ornate';

export type WatermarkMode = 'diagonal' | 'tiled' | 'corner';

export interface WatermarkConfig {
  enabled: boolean;
  mode: WatermarkMode;
  text: string;
  logoDataUrl?: string;
  opacity: number;
  rotation: number;
  color?: string;
  x?: number;
  y?: number;
  scale?: number;
}

export type LineStyle = 'solid' | 'dashed';

export interface LineLayer {
  id: string;
  style: LineStyle;
  color: string;
  x: number;
  y: number;
  widthPct: number;
  thicknessPx: number;
  rotation?: number;
}

export interface ExtraSignatureBox {
  id: string;
  label: string;
  sublabel?: string;
  signatureDataUrl?: string;
}

export interface OptionalClauseOption {
  id: string;
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  descriptionEn: string;
  clauseTextFa: string;
  clauseTextEn: string;
}

export interface ClientProfileRecord {
  id: string;
  name: string;
  nationalOrCompanyId: string;
  phone?: string;
  address?: string;
  roleHint?: string;
  updatedAtIso: string;
}

export type UtilityToolId =
  | 'mahriyeh'
  | 'car-transfer'
  | 'realestate'
  | 'diyeh'
  | 'invoice'
  | 'receipt'
  | 'words'
  | 'loan';

export type BlogSvgTopic =
  | 'rental'
  | 'vehicle'
  | 'freelance'
  | 'check'
  | 'mahriyeh'
  | 'partnership'
  | 'undertaking'
  | 'invoice'
  | 'diyeh'
  | 'employment';

export interface BlogArticleCallout {
  title: string;
  body: string;
  tone?: 'warning' | 'tip' | 'law';
}

export interface BlogArticleTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  callout?: BlogArticleCallout;
  table?: BlogArticleTable;
  checklist?: string[];
}

export interface ContractFieldDef {
  key: string;
  label: string;
  placeholder: string;
  type?: 'text' | 'number' | 'date' | 'textarea';
  isCurrency?: boolean;
  defaultValue: string;
}

export interface ContractTemplate {
  id: string;
  category: ContractCategory;
  title: string;
  subtitle: string;
  partyOneRole: string;
  partyTwoRole: string;
  priceToman: number;
  isFree: boolean;
  isPopular?: boolean;
  tier?: StampTier;
  previewStyle?: LetterheadStyle;
  iconKey?: string;
  defaultTags: string[];
  fields: ContractFieldDef[];
  clauses: string[];
}

export type StampShape =
  | 'urgent-rect'
  | 'verified-ring'
  | 'settled-ribbon'
  | 'truecopy-box'
  | 'cancelled-diag'
  | 'gold-rosette'
  | 'vector-emblem'
  | 'circular-sticker'
  | 'box-note'
  | 'box-witness'
  | 'box-attachment'
  | 'box-cheque'
  | 'sticker-badge'
  | 'rect'
  | 'oval'
  | 'ribbon'
  | 'double';

export type StampBoxBorderStyle = 'solid-navy' | 'dashed-gold' | 'double-formal';

export type StickerIconKey =
  | 'handshake'
  | 'verified_shield'
  | 'coins'
  | 'scales'
  | 'invoice_check'
  | 'briefcase';

export type VectorGraphicKey =
  | 'scales_justice'
  | 'gavel'
  | 'quill_ink'
  | 'scroll_deed'
  | 'shield_law'
  | 'pillars'
  | 'law_book'
  | 'fingerprint'
  | 'contract_pen'
  | 'arbitration'
  | 'vault_lock'
  | 'wax_crest'
  | 'cypress_ornament'
  | 'archive_folder'
  | 'briefcase'
  | 'handshake'
  | 'coins'
  | 'invoice_doc'
  | 'check_sayadi'
  | 'vat_percent'
  | 'code_bracket'
  | 'globe_web'
  | 'building_corp'
  | 'house_key'
  | 'car_key'
  | 'calendar_due'
  | 'phone_verified'
  | 'signature_nib'
  | 'award_star'
  | 'truck_delivery'
  | 'chart_growth'
  | 'user_verified';

export interface StampPreset {
  id: string;
  labelFa: string;
  labelEn: string;
  tier: StampTier;
  inkColor: StampInkColor;
  customHex?: string;
  shape: StampShape;
  stampKind?: 'stamp' | 'text' | 'sticker' | 'vector';
  assetGroup?: 'ink_stamp' | 'vector_legal' | 'vector_business' | 'sticker_circle' | 'editable_box';
  borderStyle?: StampBoxBorderStyle;
  stickerKey?: StickerIconKey;
  vectorKey?: VectorGraphicKey;
  defaultSnap?: 'top-center' | 'top-end' | 'bottom-center';
  supportsDualTone?: boolean;
}

export interface StampLayer {
  id: string;
  label: string;
  labelEn?: string;
  inkColor: StampInkColor;
  customHex?: string;
  tier: StampTier;
  x: number;
  y: number;
  rotation?: number;
  scale?: number;
  shape?: StampShape;
  stampKind?: 'stamp' | 'text' | 'sticker' | 'vector';
  borderStyle?: StampBoxBorderStyle;
  stickerKey?: StickerIconKey;
  vectorKey?: VectorGraphicKey;
  dualTone?: boolean;
}

export interface ImageStampLayer {
  id: string;
  dataUrl: string;
  label: string;
  x: number;
  y: number;
  widthPx: number;
  rotation?: number;
}

export interface TrackingRegistryRecord {
  trackingCode: string;
  title: string;
  dateDisplay: string;
  party1Summary?: string;
  party2Summary?: string;
  issuedAtIso: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  author?: string;
  coverImage?: string;
  svgVariant: 'scale' | 'invoice' | 'shield' | 'pen';
  svgTopic?: BlogSvgTopic;
  linkedTool?: UtilityToolId;
  linkedTemplate?: string;
  contentParagraphs: string[];
  sections?: BlogSection[];
}

export interface SubscriptionPlan {
  id: 'pro' | 'ultra';
  name: string;
  subtitle: string;
  durationLabel: string;
  priceToman: number;
  originalPriceToman: number;
  badgeText: string;
  recommended: boolean;
  features: string[];
}

export interface HeroSlide {
  id: string;
  badgeFa: string;
  badgeEn: string;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  ctaFa: string;
  ctaEn: string;
  targetUrl: string;
  image: string;
}

export interface SiteSettings {
  siteTitle: string;
  logoDataUrl: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementUrl: string;
  heroBannerImage: string;
  heroBannerTitle: string;
  heroBannerSubtitle: string;
  heroBannerLink: string;
  heroSlides: HeroSlide[];
  blogAdEnabled: boolean;
  blogAdTitle: string;
  blogAdText: string;
  blogAdLink: string;
  gatewayDemoMode: boolean;
  supportPhone: string;
  supportTelegram: string;
  paymentCardNumber: string;
  paymentCardHolder: string;
  enamadCode: string;
  samandehiCode: string;
  popularToolIds?: string[];
}

export interface SheetPos {
  x: number;
  y: number;
}

export interface SavedDocument {
  id: string;
  templateId: string;
  title: string;
  trackingCode: string;
  createdAt: string;
  savedAtIso: string;
  expiresAtIso: string;
  isPermanent: boolean;
  dateLabel?: string;
  values: Record<string, string>;
  clauses: string[];
  letterheadStyle?: LetterheadStyle;
  smartHeaderPreset?: SmartHeaderPreset;
  smartFramePreset?: SmartFramePreset;
  watermarkConfig?: WatermarkConfig;
  lineLayers?: LineLayer[];
  extraSignatureBoxes?: ExtraSignatureBox[];
  qrVerificationEnabled?: boolean;
  selectedTags?: string[];
  stampPos?: SheetPos;
  tagsPos?: SheetPos;
  customStampText?: string;
  customStampPos?: SheetPos;
  stampLayers?: StampLayer[];
  imageStamps?: ImageStampLayer[];
  showStampBadge?: boolean;
  signaturesEnabled?: boolean;
  party1Sig?: string;
  party2Sig?: string;
  party1SigLabel?: string;
  party2SigLabel?: string;
  mobileVerifiedParty1?: string;
  mobileVerifiedParty2?: string;
  businessLogoUrl?: string;
  showPartiesBox?: boolean;
  showExtraWitnessBlock?: boolean;
  extraWitnessLabel?: string;
}

export interface UserAccount {
  phoneOrEmail: string;
  fullName: string;
  plan: 'free' | 'pro' | 'ultra';
  planStartedAt?: string;
  planDurationDays?: 30 | 90;
  planExpiresAt?: string;
  monthlyResumeCount?: number;
  monthlyResumeMonth?: string;
  unlockedResumeIds?: string[];
  unlockedToolExports?: string[];
  freeToolExportsUsed?: number;
  clientProfiles?: ClientProfileRecord[];
  unlockedDocIds: string[];
  savedDocs: SavedDocument[];
}

export interface PersistedUserRecord {
  phone: string;
  fullName: string;
  createdAt: string;
  lastLoginAt: string;
  plan: 'free' | 'pro' | 'ultra';
  planDurationMonths: 1 | 3 | null;
  planStartedAt: string | null;
  planExpiresAt: string | null;
  monthlyResumeCount: number;
  monthlyResumeMonth: string;
  unlockedResumeIds: string[];
  unlockedToolExports: string[];
  freeToolExportsUsed: number;
  unlockedDocIds: string[];
  archiveDocuments: SavedDocument[];
  trackingCodes: TrackingRegistryRecord[];
}

export interface ManagedSubscriberRecord {
  id: string;
  phoneOrEmail: string;
  fullName: string;
  plan: 'free' | 'pro' | 'ultra';
  planStartedAt: string;
  planDurationDays: 30 | 90;
  planExpiresAt: string;
  totalSpentToman: number;
}

export interface SalesTransactionRecord {
  id: string;
  dateIso: string;
  buyer: string;
  itemTitle: string;
  kind: 'single_doc' | 'single_resume' | 'single_tool' | 'pro' | 'ultra';
  amountToman: number;
  durationDays?: 30 | 90;
}

export interface CheckoutTarget {
  type: 'single_doc' | 'single_resume' | 'single_tool' | 'pro' | 'ultra';
  id: string;
  title: string;
  priceToman: number;
  durationDays?: 30 | 90;
}

export interface RemoteSignPayload {
  trackingCode: string;
  title: string;
  dateLabel: string;
  partyOneRole: string;
  partyOneName: string;
  partyTwoRole: string;
  partyTwoName: string;
  summaryClauses: string[];
  party1Sig?: string;
  party2Sig?: string;
  party1Mobile?: string;
  party2Mobile?: string;
  createdAt: string;
}

export type PaperSize = 'A4' | 'A3' | 'A5' | 'Letter' | 'Custom';
export type PaperSizeUnit = 'mm' | 'cm';

export interface CustomPaperDimensions {
  width: number;
  height: number;
  unit: PaperSizeUnit;
}

export type PaperOrientation = 'portrait' | 'landscape';
export type ThemeMode = 'light' | 'dark';
export type LegalModalType = 'terms' | 'privacy' | 'refund' | 'faq' | 'contact' | null;

export interface PrintPortalDocumentState {
  template: ContractTemplate;
  documentTitle: string;
  trackingCode: string;
  dateLabel: string;
  tags: string[];
  siteTitle: string;
  logoUrl: string;
  partyOneName: string;
  partyOneId: string;
  partyTwoName: string;
  partyTwoId: string;
  clauses: string[];
  party1Sig?: string;
  party2Sig?: string;
  party1SigLabel?: string;
  party2SigLabel?: string;
  mobileVerifiedParty1?: string;
  mobileVerifiedParty2?: string;
  signaturesEnabled: boolean;
  letterheadStyle: LetterheadStyle;
  smartHeaderPreset?: SmartHeaderPreset;
  smartFramePreset?: SmartFramePreset;
  watermarkConfig?: WatermarkConfig;
  lineLayers?: LineLayer[];
  extraSignatureBoxes?: ExtraSignatureBox[];
  qrVerificationEnabled?: boolean;
  paperSize: PaperSize;
  orientation: PaperOrientation;
  customPaper: CustomPaperDimensions;
  unlocked: boolean;
  grayscale: boolean;
  showStampBadge: boolean;
  stampPos: SheetPos;
  tagsPos?: SheetPos;
  customStampText?: string;
  customStampPos?: SheetPos;
  stampLayers?: StampLayer[];
  imageStamps?: ImageStampLayer[];
  showPartiesBox?: boolean;
  showExtraWitnessBlock?: boolean;
  extraWitnessLabel?: string;
  copies: number;
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'tool'; toolId: UtilityToolId }
  | { name: 'plan'; planId: 'pro' | 'ultra' }
  | { name: 'blog'; slug: string }
  | { name: 'legal'; legalType: Exclude<LegalModalType, null> }
  | { name: 'sign'; trackingCode: string; payloadEncoded?: string }
  | { name: 'sign_return'; trackingCode: string; tokenEncoded?: string }
  | { name: 'archive' }
  | { name: 'resume_builder' };
