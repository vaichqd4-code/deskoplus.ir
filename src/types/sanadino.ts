export type ContractCategory = 'legal' | 'business' | 'admin';
export type LanguageMode = 'fa' | 'en';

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
  defaultTags: string[];
  fields: ContractFieldDef[];
  clauses: string[];
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  coverImage?: string;
  svgVariant: 'scale' | 'invoice' | 'shield' | 'pen';
  contentParagraphs: string[];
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
  blogAdEnabled: boolean;
  blogAdTitle: string;
  blogAdText: string;
  blogAdLink: string;
  gatewayDemoMode: boolean;
  enamadCode: string;
  samandehiCode: string;
}

export interface SavedDocument {
  id: string;
  templateId: string;
  title: string;
  trackingCode: string;
  createdAt: string;
  values: Record<string, string>;
  clauses: string[];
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
