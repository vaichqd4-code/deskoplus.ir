export type ContractCategory = 'legal' | 'business' | 'admin';
export type LanguageMode = 'fa' | 'en';
export type LetterheadStyle = 'classic' | 'modern' | 'minimal' | 'bilingual';
export type StampTier = 'free' | 'pro' | 'ultra';
export type StampInkColor = 'navy' | 'crimson' | 'emerald' | 'gold';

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
  tier?: StampTier;
  previewStyle?: LetterheadStyle;
  defaultTags: string[];
  fields: ContractFieldDef[];
  clauses: string[];
}

export interface StampPreset {
  id: string;
  labelFa: string;
  labelEn: string;
  tier: StampTier;
  inkColor: StampInkColor;
  shape: 'rect' | 'oval' | 'ribbon' | 'double';
}

export interface StampLayer {
  id: string;
  label: string;
  labelEn?: string;
  inkColor: StampInkColor;
  tier: StampTier;
  x: number;
  y: number;
  shape?: 'rect' | 'oval' | 'ribbon' | 'double';
  stampKind?: 'stamp' | 'text';
}

export interface ImageStampLayer {
  id: string;
  dataUrl: string;
  label: string;
  x: number;
  y: number;
  widthPx: number;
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
}

export interface UserAccount {
  phoneOrEmail: string;
  fullName: string;
  plan: 'free' | 'pro' | 'ultra';
  unlockedDocIds: string[];
  savedDocs: SavedDocument[];
}

export interface CheckoutTarget {
  type: 'single_doc' | 'pro' | 'ultra';
  id: string;
  title: string;
  priceToman: number;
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
  | { name: 'archive' };
