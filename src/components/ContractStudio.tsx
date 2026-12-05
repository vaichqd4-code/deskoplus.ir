import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  BookmarkCheck,
  Briefcase,
  Building,
  Building2,
  Car,
  CarFront,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Code2,
  CreditCard,
  Crown,
  Download,
  FileCheck2,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  FileX2,
  Handshake,
  HardHat,
  Home,
  ImageDown,
  ImagePlus,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  Maximize2,
  Megaphone,
  PackageCheck,
  Pencil,
  PenTool,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  RotateCcw,
  Scale,
  ScrollText,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  SquarePen,
  Stamp,
  Store,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  Wrench,
} from 'lucide-react';
import { AVAILABLE_HEADER_TAGS } from '../data/defaultData';
import { getOptionalFeaturesForTemplate } from '../data/contractExtrasData';
import {
  BORDER_FRAME_PRESETS,
  BUSINESS_VECTOR_PRESETS,
  CIRCULAR_STICKER_PRESETS,
  EDITABLE_BOX_PRESETS,
  LEGAL_VECTOR_PRESETS,
  LINE_PRESETS,
  SIGNATURE_BLOCK_PRESETS,
  SignatureBlockOption,
  SMART_HEADER_PRESETS,
  STAMP_PRESETS,
  STICKER_PRESETS,
} from '../data/stampsData';
import { localizeTag, localizeTemplate } from '../data/translations';
import { handleSheenMouseMove, useSanadino } from '../context/SanadinoContext';
import {
  ContractCategory,
  CustomPaperDimensions,
  ExtraSignatureBox,
  ImageStampLayer,
  LanguageMode,
  LetterheadStyle,
  LineLayer,
  LineStyle,
  PaperOrientation,
  PaperSize,
  PrintPortalDocumentState,
  SheetPos,
  SmartFramePreset,
  SmartHeaderPreset,
  StampBoxBorderStyle,
  StampInkColor,
  StampLayer,
  StampPreset,
  StampTier,
  WatermarkConfig,
} from '../types/sanadino';
import {
  downloadContractAsDocx,
  downloadElementAsJpg,
  downloadElementAsPdf,
  downloadElementAsPng,
} from '../utils/exporters';
import {
  formatLocaleDigits,
  formatNumberWithCommas,
  numberToEnglishWords,
  numberToPersianWords,
  toPersianDigits,
} from '../utils/numberToPersianWords';
import {
  clampCustomDimensionMm,
  formatPaperSizeLabel,
  getEffectivePaperDimensionsMm,
} from '../utils/paperSizes';
import {
  encodeRemoteSignPayload,
  readLocalRemoteSignaturePayload,
} from '../utils/remoteSign';
import { filterAndSortTemplates, TemplateCategoryFilter } from '../utils/catalogHelpers';
import { DocumentSheet } from './DocumentSheet';
import { FullscreenPreviewModal } from './FullscreenPreviewModal';
import { ScaledPaperFrame } from './ScaledPaperFrame';
import { SignaturePad } from './SignaturePad';
import { ScalesOfJusticeEmblem, StampGraphic } from './StampGraphic';
import { VectorGlyphSvg } from './VectorGlyphSvg';

function generateTrackingCode(lang: LanguageMode): string {
  const num = Math.floor(10000 + Math.random() * 89999);
  return lang === 'en' ? `DSK-2026-${num}` : `DSK-1405-${toPersianDigits(num)}`;
}

function interpolateClause(
  templateStr: string,
  values: Record<string, string>,
  lang: LanguageMode
): string {
  const isEn = lang === 'en';
  return templateStr.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    if (key.endsWith('Words')) {
      const baseKey = key.slice(0, -5);
      const rawVal = values[baseKey] ?? '';
      const words = isEn ? numberToEnglishWords(rawVal) : numberToPersianWords(rawVal);
      return words || '—';
    }
    const val = values[key];
    if (!val || val.trim() === '') return '........';
    if (/^\d+$/.test(val.trim()) && val.length >= 4) {
      return formatNumberWithCommas(val, !isEn);
    }
    return val;
  });
}

type StudioStep = 1 | 2 | 3;

const INK_SWATCHES: { id: StampInkColor; labelFa: string; labelEn: string; hex: string }[] = [
  { id: 'navy', labelFa: 'سرمه‌ای رسمی', labelEn: 'Official Navy', hex: '#0F1E3D' },
  { id: 'crimson', labelFa: 'زرشکی قضایی', labelEn: 'Crimson Seal', hex: '#991B1B' },
  { id: 'emerald', labelFa: 'سبز تایید', labelEn: 'Emerald Verified', hex: '#047857' },
  { id: 'gold', labelFa: 'طلایی ویژه', labelEn: 'Imperial Gold', hex: '#B45309' },
];

const TEMPLATE_PAGE_SIZE = 6;
const STUDIO_DRAFT_KEY = 'deskoplus_studio_draft_v2';

interface StudioPersistedDraft {
  templateId: string;
  currentStep?: StudioStep;
  fieldValues?: Record<string, string>;
  customTitle?: string;
  customClauses?: string[];
  selectedTags?: string[];
  trackingCode?: string;
  dateLabel?: string;
  businessLogoUrl?: string;
  party1Sig?: string;
  party2Sig?: string;
  signaturesEnabled?: boolean;
  party1SigLabel?: string;
  party2SigLabel?: string;
  mobileVerifiedParty1?: string;
  mobileVerifiedParty2?: string;
  showPartiesBox?: boolean;
  showExtraWitnessBlock?: boolean;
  extraWitnessLabel?: string;
  letterheadStyle?: LetterheadStyle;
  smartHeaderPreset?: SmartHeaderPreset;
  smartFramePreset?: SmartFramePreset;
  watermarkConfig?: WatermarkConfig;
  lineLayers?: LineLayer[];
  extraSignatureBoxes?: ExtraSignatureBox[];
  qrVerificationEnabled?: boolean;
  stampPos?: SheetPos;
  showStampBadge?: boolean;
  tagsPos?: SheetPos;
  customStampText?: string;
  customStampPos?: SheetPos;
  stampLayers?: StampLayer[];
  imageStamps?: ImageStampLayer[];
}

function readPersistedStudioDraft(): StudioPersistedDraft | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(STUDIO_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StudioPersistedDraft;
  } catch {
    return null;
  }
}

export const ContractStudio: React.FC = () => {
  const {
    lang,
    templates,
    plans,
    user,
    selectedTemplateId,
    setSelectedTemplateId,
    isTemplateUnlocked,
    setCheckoutTarget,
    saveDocumentToUser,
    registerIssuedTrackingRecord,
    copyDeepLink,
    loadedDraft,
    clearLoadedDraft,
    openPrintModalWithDoc,
    setPrintPortalState,
    showToast,
    settings,
  } = useSanadino();

  const isEn = lang === 'en';
  const studioTopRef = useRef<HTMLElement | null>(null);
  const formCardRef = useRef<HTMLDivElement | null>(null);
  const finalSheetRef = useRef<HTMLDivElement | null>(null);
  const hydratingDraftRef = useRef(false);
  const lastTemplateIdRef = useRef<string | null>(null);

  const rawActiveTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) ?? templates[0],
    [templates, selectedTemplateId]
  );

  const activeTemplate = useMemo(
    () => localizeTemplate(rawActiveTemplate, lang),
    [rawActiveTemplate, lang]
  );

  const [initialDraft] = useState<StudioPersistedDraft | null>(() => {
    const saved = readPersistedStudioDraft();
    if (saved && saved.templateId === rawActiveTemplate.id) {
      lastTemplateIdRef.current = rawActiveTemplate.id;
      return saved;
    }
    return null;
  });

  const [currentStep, setCurrentStep] = useState<StudioStep>(initialDraft?.currentStep ?? 1);
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategoryFilter>('all');
  const [templateSearch, setTemplateSearch] = useState<string>('');
  const [templatePage, setTemplatePage] = useState<number>(0);
  const [formPulseHighlight, setFormPulseHighlight] = useState<boolean>(false);
  const [showOptionalClauses, setShowOptionalClauses] = useState<boolean>(false);
  const [newExtraSigLabel, setNewExtraSigLabel] = useState<string>('');

  // Document Data State
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(() => {
    if (initialDraft?.fieldValues) return initialDraft.fieldValues;
    const defaults: Record<string, string> = {};
    for (const f of activeTemplate.fields) defaults[f.key] = f.defaultValue;
    return defaults;
  });
  const [customTitle, setCustomTitle] = useState<string>(
    initialDraft?.customTitle || activeTemplate.title
  );
  const [customClauses, setCustomClauses] = useState<string[]>(
    initialDraft?.customClauses?.length ? initialDraft.customClauses : activeTemplate.clauses
  );
  const [newClauseText, setNewClauseText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialDraft?.selectedTags ?? rawActiveTemplate.defaultTags
  );
  const [trackingCode, setTrackingCode] = useState<string>(
    () => initialDraft?.trackingCode || generateTrackingCode(lang)
  );
  const [dateLabel, setDateLabel] = useState<string>(
    () => initialDraft?.dateLabel || (lang === 'en' ? '2026/04/14' : '۱۴۰۵/۰۱/۲۵')
  );
  const [businessLogoUrl, setBusinessLogoUrl] = useState<string>(
    initialDraft?.businessLogoUrl || ''
  );
  const [party1Sig, setParty1Sig] = useState<string>(initialDraft?.party1Sig || '');
  const [party2Sig, setParty2Sig] = useState<string>(initialDraft?.party2Sig || '');
  // Drawn digital signature MUST be OFF by default
  const [signaturesEnabled, setSignaturesEnabled] = useState<boolean>(
    Boolean(initialDraft?.signaturesEnabled)
  );
  const [party1SigLabel, setParty1SigLabel] = useState<string>(
    initialDraft?.party1SigLabel || ''
  );
  const [party2SigLabel, setParty2SigLabel] = useState<string>(
    initialDraft?.party2SigLabel || ''
  );
  const [mobileVerifiedParty1, setMobileVerifiedParty1] = useState<string>(
    initialDraft?.mobileVerifiedParty1 || ''
  );
  const [mobileVerifiedParty2, setMobileVerifiedParty2] = useState<string>(
    initialDraft?.mobileVerifiedParty2 || ''
  );

  // Modular Document Blocks, Smart Headers/Frames, Watermarks, Lines, Extra Signatures & QR State
  const [showPartiesBox, setShowPartiesBox] = useState<boolean>(
    initialDraft?.showPartiesBox !== false
  );
  const [showExtraWitnessBlock, setShowExtraWitnessBlock] = useState<boolean>(
    Boolean(initialDraft?.showExtraWitnessBlock)
  );
  const [extraWitnessLabel, setExtraWitnessLabel] = useState<string>(
    initialDraft?.extraWitnessLabel || ''
  );
  const [deskTab, setDeskTab] = useState<'paper' | 'stamps' | 'sign' | 'gallery'>('paper');

  // Letterhead, Smart Presets, Free-Drag & Tiered Stamps State
  const [letterheadStyle, setLetterheadStyle] = useState<LetterheadStyle>(
    initialDraft?.letterheadStyle || rawActiveTemplate.previewStyle || 'classic'
  );
  const [smartHeaderPreset, setSmartHeaderPreset] = useState<SmartHeaderPreset>(
    initialDraft?.smartHeaderPreset || 'none'
  );
  const [smartFramePreset, setSmartFramePreset] = useState<SmartFramePreset>(
    initialDraft?.smartFramePreset || 'none'
  );
  const [watermarkConfig, setWatermarkConfig] = useState<WatermarkConfig>(
    initialDraft?.watermarkConfig || {
      enabled: false,
      mode: 'diagonal',
      text: '',
      opacity: 0.14,
      rotation: -25,
      color: '#0F1E3D',
    }
  );
  const [lineLayers, setLineLayers] = useState<LineLayer[]>(initialDraft?.lineLayers || []);
  const [extraSignatureBoxes, setExtraSignatureBoxes] = useState<ExtraSignatureBox[]>(
    initialDraft?.extraSignatureBoxes || []
  );
  const [qrVerificationEnabled, setQrVerificationEnabled] = useState<boolean>(
    Boolean(initialDraft?.qrVerificationEnabled)
  );
  const [stampPos, setStampPos] = useState<SheetPos>(initialDraft?.stampPos || { x: 50, y: 74 });
  const [showStampBadge, setShowStampBadge] = useState<boolean>(
    initialDraft?.showStampBadge !== false
  );
  const [tagsPos, setTagsPos] = useState<SheetPos | undefined>(initialDraft?.tagsPos);
  const [customStampText, setCustomStampText] = useState<string>(
    initialDraft?.customStampText || ''
  );
  const [customStampPos, setCustomStampPos] = useState<SheetPos>(
    initialDraft?.customStampPos || { x: 76, y: 74 }
  );
  const [stampLayers, setStampLayers] = useState<StampLayer[]>(initialDraft?.stampLayers || []);
  const [imageStamps, setImageStamps] = useState<ImageStampLayer[]>(
    initialDraft?.imageStamps || []
  );
  const [stampSearch, setStampSearch] = useState<string>('');
  const [stampTierFilter, setStampTierFilter] = useState<'all' | StampTier>('all');
  const [customStampInk, setCustomStampInk] = useState<StampInkColor>('navy');
  const [customStampHex, setCustomStampHex] = useState<string>('');
  const [customDualTone, setCustomDualTone] = useState<boolean>(false);
  const [customBoxBorderStyle, setCustomBoxBorderStyle] =
    useState<StampBoxBorderStyle>('solid-navy');

  // Paper & Desk Configuration
  const [woodenDeskMode, setWoodenDeskMode] = useState<boolean>(true);
  const [paperSize, setPaperSize] = useState<PaperSize>('A4');
  const [orientation, setOrientation] = useState<PaperOrientation>('portrait');
  const [customPaper, setCustomPaper] = useState<CustomPaperDimensions>({
    width: 210,
    height: 297,
    unit: 'mm',
  });
  const [printColorMode, setPrintColorMode] = useState<'color' | 'bw'>('color');
  const [isFullscreenOpen, setFullscreenOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const userPlan = user?.plan ?? 'free';
  const canUseTier = useCallback(
    (tier: StampTier): boolean => {
      if (tier === 'free') return true;
      if (tier === 'pro') return userPlan === 'pro' || userPlan === 'ultra';
      return userPlan === 'ultra';
    },
    [userPlan]
  );

  const promptPlanCheckout = useCallback(
    (tier: 'pro' | 'ultra', featureLabelFa: string, featureLabelEn: string) => {
      const targetPlan = plans.find((p) => p.id === tier) ?? plans[0];
      setCheckoutTarget({
        type: tier,
        id: tier,
        title: isEn
          ? `${targetPlan?.name || tier.toUpperCase()} — ${featureLabelEn}`
          : `${targetPlan?.name || (tier === 'ultra' ? 'اشتراک اولترا' : 'اشتراک پرو')} — ${featureLabelFa}`,
        priceToman: targetPlan?.priceToman ?? (tier === 'ultra' ? 290000 : 129000),
      });
    },
    [isEn, plans, setCheckoutTarget]
  );

  // Sync template fields ONLY when user genuinely switches to a different template ID (prevents step-reset / state-loss bug on lang toggle!)
  useEffect(() => {
    if (hydratingDraftRef.current) {
      hydratingDraftRef.current = false;
      lastTemplateIdRef.current = activeTemplate.id;
      return;
    }
    if (lastTemplateIdRef.current === activeTemplate.id) {
      return;
    }
    lastTemplateIdRef.current = activeTemplate.id;

    const defaults: Record<string, string> = {};
    for (const f of activeTemplate.fields) {
      defaults[f.key] = f.defaultValue;
    }
    setFieldValues(defaults);
    setCustomTitle(activeTemplate.title);
    setCustomClauses(activeTemplate.clauses);
    setSelectedTags(rawActiveTemplate.defaultTags);
    setParty1SigLabel('');
    setParty2SigLabel('');
    if (rawActiveTemplate.previewStyle) {
      setLetterheadStyle(rawActiveTemplate.previewStyle);
    }
  }, [activeTemplate, rawActiveTemplate.defaultTags, rawActiveTemplate.previewStyle]);

  // Persist current draft continuously to localStorage so reload or section navigation never loses work
  useEffect(() => {
    try {
      const payload: StudioPersistedDraft = {
        templateId: activeTemplate.id,
        currentStep,
        fieldValues,
        customTitle,
        customClauses,
        selectedTags,
        trackingCode,
        dateLabel,
        businessLogoUrl,
        party1Sig,
        party2Sig,
        signaturesEnabled,
        party1SigLabel,
        party2SigLabel,
        mobileVerifiedParty1,
        mobileVerifiedParty2,
        showPartiesBox,
        showExtraWitnessBlock,
        extraWitnessLabel,
        letterheadStyle,
        smartHeaderPreset,
        smartFramePreset,
        watermarkConfig,
        lineLayers,
        extraSignatureBoxes,
        qrVerificationEnabled,
        stampPos,
        showStampBadge,
        tagsPos,
        customStampText,
        customStampPos,
        stampLayers,
        imageStamps,
      };
      localStorage.setItem(STUDIO_DRAFT_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota overflow for large logos
    }
  }, [
    activeTemplate.id,
    currentStep,
    fieldValues,
    customTitle,
    customClauses,
    selectedTags,
    trackingCode,
    dateLabel,
    businessLogoUrl,
    party1Sig,
    party2Sig,
    signaturesEnabled,
    party1SigLabel,
    party2SigLabel,
    mobileVerifiedParty1,
    mobileVerifiedParty2,
    showPartiesBox,
    showExtraWitnessBlock,
    extraWitnessLabel,
    letterheadStyle,
    smartHeaderPreset,
    smartFramePreset,
    watermarkConfig,
    lineLayers,
    extraSignatureBoxes,
    qrVerificationEnabled,
    stampPos,
    showStampBadge,
    tagsPos,
    customStampText,
    customStampPos,
    stampLayers,
    imageStamps,
  ]);

  // Hydrate archived draft when opened from ArchivePage or AuthOtpModal
  useEffect(() => {
    if (!loadedDraft) return;
    hydratingDraftRef.current = true;
    lastTemplateIdRef.current = loadedDraft.templateId || activeTemplate.id;
    setFieldValues(loadedDraft.values || {});
    setCustomTitle(loadedDraft.title || activeTemplate.title);
    setCustomClauses(
      loadedDraft.clauses && loadedDraft.clauses.length > 0
        ? loadedDraft.clauses
        : activeTemplate.clauses
    );
    setTrackingCode(loadedDraft.trackingCode || generateTrackingCode(lang));
    if (loadedDraft.dateLabel) setDateLabel(loadedDraft.dateLabel);
    if (loadedDraft.selectedTags) setSelectedTags(loadedDraft.selectedTags);
    if (loadedDraft.letterheadStyle) setLetterheadStyle(loadedDraft.letterheadStyle);
    setSmartHeaderPreset(loadedDraft.smartHeaderPreset || 'none');
    setSmartFramePreset(loadedDraft.smartFramePreset || 'none');
    if (loadedDraft.watermarkConfig) setWatermarkConfig(loadedDraft.watermarkConfig);
    setLineLayers(loadedDraft.lineLayers || []);
    setExtraSignatureBoxes(loadedDraft.extraSignatureBoxes || []);
    setQrVerificationEnabled(Boolean(loadedDraft.qrVerificationEnabled));
    if (loadedDraft.stampPos) setStampPos(loadedDraft.stampPos);
    setTagsPos(loadedDraft.tagsPos);
    setCustomStampText(loadedDraft.customStampText || '');
    if (loadedDraft.customStampPos) setCustomStampPos(loadedDraft.customStampPos);
    setStampLayers(loadedDraft.stampLayers || []);
    setImageStamps(loadedDraft.imageStamps || []);
    if (typeof loadedDraft.showStampBadge === 'boolean') {
      setShowStampBadge(loadedDraft.showStampBadge);
    }
    setSignaturesEnabled(Boolean(loadedDraft.signaturesEnabled));
    setParty1Sig(loadedDraft.party1Sig || '');
    setParty2Sig(loadedDraft.party2Sig || '');
    setParty1SigLabel(loadedDraft.party1SigLabel || '');
    setParty2SigLabel(loadedDraft.party2SigLabel || '');
    setMobileVerifiedParty1(loadedDraft.mobileVerifiedParty1 || '');
    setMobileVerifiedParty2(loadedDraft.mobileVerifiedParty2 || '');
    setBusinessLogoUrl(loadedDraft.businessLogoUrl || '');
    setShowPartiesBox(loadedDraft.showPartiesBox !== false);
    setShowExtraWitnessBlock(Boolean(loadedDraft.showExtraWitnessBlock));
    setExtraWitnessLabel(loadedDraft.extraWitnessLabel || '');
    setCurrentStep(2);
    clearLoadedDraft();
  }, [loadedDraft, activeTemplate, lang, clearLoadedDraft]);

  useEffect(() => {
    setDateLabel((prev) => {
      if (isEn && prev === '۱۴۰۵/۰۱/۲۵') return '2026/04/14';
      if (!isEn && prev === '2026/04/14') return '۱۴۰۵/۰۱/۲۵';
      return prev;
    });
    setTrackingCode((prev) => {
      const numMatch = prev.match(/\d+|[\u06F0-\u06F9]+/g);
      const suffix = numMatch ? numMatch[numMatch.length - 1] : '10428';
      return isEn
        ? `DSK-2026-${formatLocaleDigits(suffix, 'en')}`
        : `DSK-1405-${formatLocaleDigits(suffix, 'fa')}`;
    });
  }, [isEn]);

  // Auto-sync Party 2 remote signature + mobile stored in localStorage
  useEffect(() => {
    const syncRemote = () => {
      const payload = readLocalRemoteSignaturePayload(trackingCode);
      if (payload?.party2Sig && payload.party2Sig !== party2Sig) {
        setParty2Sig(payload.party2Sig);
      }
      if (payload?.party2Mobile && payload.party2Mobile !== mobileVerifiedParty2) {
        setMobileVerifiedParty2(payload.party2Mobile);
      }
    };
    syncRemote();
    window.addEventListener('focus', syncRemote);
    window.addEventListener('storage', syncRemote);
    return () => {
      window.removeEventListener('focus', syncRemote);
      window.removeEventListener('storage', syncRemote);
    };
  }, [trackingCode, party2Sig, mobileVerifiedParty2]);

  const resolvedClauses = useMemo(
    () => customClauses.map((c) => interpolateClause(c, fieldValues, lang)),
    [customClauses, fieldValues, lang]
  );

  const localizedTemplates = useMemo(
    () => templates.map((t) => localizeTemplate(t, lang)),
    [templates, lang]
  );

  const filteredTemplates = useMemo(
    () => filterAndSortTemplates(localizedTemplates, categoryFilter, templateSearch),
    [localizedTemplates, categoryFilter, templateSearch]
  );

  const matchesAssetFilter = useCallback(
    (tier: StampTier, textA: string, textB: string) => {
      if (stampTierFilter !== 'all' && tier !== stampTierFilter) return false;
      const q = stampSearch.trim().toLowerCase();
      if (!q) return true;
      return textA.toLowerCase().includes(q) || textB.toLowerCase().includes(q);
    },
    [stampSearch, stampTierFilter]
  );

  const unifiedAssets = useMemo(() => {
    const headers = SMART_HEADER_PRESETS.filter((h) =>
      matchesAssetFilter(h.tier, `${h.labelFa} ${h.subtitleFa} سربرگ`, `${h.labelEn} ${h.subtitleEn} header`)
    );
    const inkStamps = STAMP_PRESETS.filter((s) =>
      matchesAssetFilter(s.tier, `${s.labelFa} مهر جوهری`, `${s.labelEn} ink stamp`)
    );
    const vectors = [
      ...LEGAL_VECTOR_PRESETS,
      ...BUSINESS_VECTOR_PRESETS,
      ...CIRCULAR_STICKER_PRESETS,
      ...STICKER_PRESETS,
    ].filter((v) =>
      matchesAssetFilter(v.tier, `${v.labelFa} وکتور نشان برچسب`, `${v.labelEn} vector emblem sticker`)
    );
    const frames = BORDER_FRAME_PRESETS.filter((f) =>
      matchesAssetFilter(f.tier, `${f.labelFa} قاب حاشیه`, `${f.labelEn} border frame`)
    );
    const signatures = SIGNATURE_BLOCK_PRESETS.filter((sb) =>
      matchesAssetFilter('free', `${sb.labelFa} ${sb.descFa} امضا`, `${sb.labelEn} ${sb.descEn} signature`)
    );
    const boxes = EDITABLE_BOX_PRESETS.filter((b) =>
      matchesAssetFilter(b.tier, `${b.labelFa} کادر متنی تبصره`, `${b.labelEn} text box note`)
    );
    const lines = LINE_PRESETS.filter((l) =>
      matchesAssetFilter('free', `${l.labelFa} خط جداکننده`, `${l.labelEn} divider line`)
    );
    const totalCount =
      headers.length +
      inkStamps.length +
      vectors.length +
      frames.length +
      signatures.length +
      boxes.length +
      lines.length;
    return { headers, inkStamps, vectors, frames, signatures, boxes, lines, totalCount };
  }, [matchesAssetFilter]);

  const totalTemplatePages = Math.max(1, Math.ceil(filteredTemplates.length / TEMPLATE_PAGE_SIZE));
  const safeTemplatePage = Math.min(templatePage, totalTemplatePages - 1);
  const pagedTemplates = useMemo(
    () =>
      filteredTemplates.slice(
        safeTemplatePage * TEMPLATE_PAGE_SIZE,
        (safeTemplatePage + 1) * TEMPLATE_PAGE_SIZE
      ),
    [filteredTemplates, safeTemplatePage]
  );

  // Sync template gallery page when search/filter resets or active template changes
  useEffect(() => {
    setTemplatePage(0);
  }, [categoryFilter, templateSearch]);

  useEffect(() => {
    const idx = filteredTemplates.findIndex((t) => t.id === selectedTemplateId);
    if (idx >= 0) {
      setTemplatePage(Math.floor(idx / TEMPLATE_PAGE_SIZE));
    }
  }, [selectedTemplateId, filteredTemplates]);

  const unlocked = isTemplateUnlocked(activeTemplate.id);
  const partyOneName = fieldValues.party1Name || activeTemplate.partyOneRole;
  const partyOneId = fieldValues.party1Id || '—';
  const partyTwoName = fieldValues.party2Name || activeTemplate.partyTwoRole;
  const partyTwoId = fieldValues.party2Id || '—';

  // Documents only display a logo if the user explicitly attached their own business logo
  const effectiveLogo = businessLogoUrl;

  const buildPrintPortalDoc = useCallback(
    (): PrintPortalDocumentState => ({
      template: activeTemplate,
      documentTitle: customTitle,
      trackingCode,
      dateLabel,
      tags: selectedTags,
      siteTitle: settings.siteTitle,
      logoUrl: effectiveLogo,
      partyOneName,
      partyOneId,
      partyTwoName,
      partyTwoId,
      clauses: resolvedClauses,
      party1Sig,
      party2Sig,
      party1SigLabel,
      party2SigLabel,
      mobileVerifiedParty1,
      mobileVerifiedParty2,
      signaturesEnabled,
      letterheadStyle,
      smartHeaderPreset,
      smartFramePreset,
      watermarkConfig,
      lineLayers,
      extraSignatureBoxes,
      qrVerificationEnabled,
      paperSize,
      orientation,
      customPaper,
      unlocked,
      grayscale: printColorMode === 'bw',
      showStampBadge,
      stampPos,
      tagsPos,
      customStampText,
      customStampPos,
      stampLayers,
      imageStamps,
      showPartiesBox,
      showExtraWitnessBlock,
      extraWitnessLabel: extraWitnessLabel || undefined,
      copies: 1,
    }),
    [
      activeTemplate,
      customTitle,
      trackingCode,
      dateLabel,
      selectedTags,
      settings.siteTitle,
      effectiveLogo,
      partyOneName,
      partyOneId,
      partyTwoName,
      partyTwoId,
      resolvedClauses,
      party1Sig,
      party2Sig,
      party1SigLabel,
      party2SigLabel,
      mobileVerifiedParty1,
      mobileVerifiedParty2,
      signaturesEnabled,
      letterheadStyle,
      smartHeaderPreset,
      smartFramePreset,
      watermarkConfig,
      lineLayers,
      extraSignatureBoxes,
      qrVerificationEnabled,
      paperSize,
      orientation,
      customPaper,
      unlocked,
      printColorMode,
      showStampBadge,
      stampPos,
      tagsPos,
      customStampText,
      customStampPos,
      stampLayers,
      imageStamps,
      showPartiesBox,
      showExtraWitnessBlock,
      extraWitnessLabel,
    ]
  );

  // Sync printPortalState + dynamic @page CSS passively so native Ctrl+P & Print modal match Landscape/Portrait sizes
  useEffect(() => {
    setPrintPortalState((prev) => ({
      ...buildPrintPortalDoc(),
      copies: prev?.copies ?? 1,
    }));
    const { widthMm, heightMm } = getEffectivePaperDimensionsMm(
      paperSize,
      orientation,
      customPaper
    );
    const styleId = 'deskoplus-dynamic-page-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    const orientToken = orientation === 'landscape' ? ' landscape' : '';
    styleEl.textContent = `@media print { @page { size: ${widthMm}mm ${heightMm}mm${orientToken}; margin: 5mm; } }`;
  }, [buildPrintPortalDoc, setPrintPortalState, paperSize, orientation, customPaper]);

  const promptUnlockCheckout = useCallback(() => {
    setCheckoutTarget({
      type: 'single_doc',
      id: activeTemplate.id,
      title: isEn
        ? `Unlock Final File: ${activeTemplate.title}`
        : `دریافت نسخه نهایی «${activeTemplate.title}»`,
      priceToman: activeTemplate.priceToman,
    });
  }, [activeTemplate.id, activeTemplate.priceToman, activeTemplate.title, isEn, setCheckoutTarget]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        if (!unlocked) {
          promptUnlockCheckout();
          return;
        }
        openPrintModalWithDoc(buildPrintPortalDoc());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unlocked, promptUnlockCheckout, openPrintModalWithDoc, buildPrintPortalDoc]);

  const goToStep = (step: StudioStep) => {
    setCurrentStep(step);
    if (studioTopRef.current) {
      studioTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddClause = () => {
    const trimmed = newClauseText.trim();
    if (!trimmed) return;
    setCustomClauses((prev) => [...prev, trimmed]);
    setNewClauseText('');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBusinessLogoUrl(reader.result);
        showToast(isEn ? 'Business logo added to document.' : 'لوگوی اختصاصی روی سند قرار گرفت.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInsertPresetStamp = (preset: StampPreset) => {
    if (!canUseTier(preset.tier)) {
      const targetTier: 'pro' | 'ultra' = preset.tier === 'ultra' ? 'ultra' : 'pro';
      showToast(
        isEn
          ? `This item requires the ${targetTier.toUpperCase()} subscription.`
          : `این مورد ویژه اشتراک ${targetTier === 'ultra' ? 'اولترا' : 'پرو'} است.`
      );
      promptPlanCheckout(targetTier, preset.labelFa, preset.labelEn);
      return;
    }

    const offsetIdx = stampLayers.length % 5;
    const isTopCenter = preset.defaultSnap === 'top-center';
    const isVector = preset.stampKind === 'vector' || preset.shape === 'vector-emblem' || preset.shape === 'circular-sticker';
    const nextLayer: StampLayer = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: preset.labelFa,
      labelEn: preset.labelEn,
      inkColor: preset.inkColor,
      customHex: customStampHex || preset.customHex || undefined,
      tier: preset.tier,
      shape: preset.shape,
      x: isTopCenter ? 50 : 28 + (offsetIdx % 3) * 22,
      y: isTopCenter ? 6 : 54 - Math.floor(stampLayers.length / 3) * 8,
      rotation: isVector ? 0 : undefined,
      stampKind: preset.stampKind || 'stamp',
      stickerKey: preset.stickerKey,
      vectorKey: preset.vectorKey,
      dualTone: preset.supportsDualTone ? customDualTone : false,
    };
    setStampLayers((prev) => [...prev, nextLayer]);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }
    showToast(
      isTopCenter
        ? isEn
          ? `"${preset.labelEn}" snapped cleanly to top-center.`
          : `«${preset.labelFa}» به‌صورت خودکار در بالا-وسط برگه تراز شد.`
        : isEn
          ? `"${preset.labelEn}" added — drag anywhere on the sheet.`
          : `«${preset.labelFa}» روی برگه قرار گرفت؛ می‌توانید آن را جابجا کنید.`
    );
  };

  const handleApplySignatureBlockPreset = (presetId: SignatureBlockOption['id']) => {
    if (presetId === 'sig-2party') {
      setShowExtraWitnessBlock(false);
      setExtraSignatureBoxes([]);
    } else if (presetId === 'sig-3party-witness') {
      setShowExtraWitnessBlock(true);
      setExtraWitnessLabel('');
      setExtraSignatureBoxes([]);
    } else if (presetId === 'sig-4party-corp') {
      setShowExtraWitnessBlock(false);
      setExtraSignatureBoxes([
        {
          id: 'corp-ceo',
          label: isEn ? 'Managing Director / CEO' : 'امضا و مهر مدیرعامل شرکت',
          sublabel: isEn ? 'Official Corporate Seal' : 'مهر و امضای رسمی',
        },
        {
          id: 'corp-auditor',
          label: isEn ? 'Technical Supervisor / Counsel' : 'ناظر فنی / مشاور حقوقی',
          sublabel: isEn ? 'Verification & Fingerprint' : 'تأییدیه و اثر انگشت',
        },
      ]);
    } else if (presetId === 'sig-1party-fingerprint') {
      setShowExtraWitnessBlock(true);
      setExtraWitnessLabel(
        isEn
          ? 'Sole Signatory Fingerprint (Right Thumbprint) & Official Seal:'
          : 'محل اثر انگشت (شست دست راست) و مهر تأیید متعهد / رسید:'
      );
      setExtraSignatureBoxes([]);
    }
    showToast(
      isEn ? 'Signature block layout applied.' : 'الگوی کادر امضا روی انتهای برگه اعمال شد.'
    );
  };

  const handleInsertLineDivider = (style: LineStyle, color: string) => {
    const newLine: LineLayer = {
      id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      style,
      color: customStampHex || color,
      x: 50,
      y: 52 + (lineLayers.length % 4) * 6,
      widthPct: 68,
      thicknessPx: 2,
      rotation: 0,
    };
    setLineLayers((prev) => [...prev, newLine]);
    showToast(
      isEn
        ? 'Divider line added — drag, resize, or rotate on the sheet.'
        : 'خط جداکننده روی برگه درج شد؛ می‌توانید اندازه و جای آن را تغییر دهید.'
    );
  };

  const handleAddExtraSignatureBox = () => {
    const label =
      newExtraSigLabel.trim() ||
      (isEn ? 'Authorized Signatory / Witness' : 'امضا و مهر تاییدکننده / مدیرعامل');
    setExtraSignatureBoxes((prev) => [
      ...prev,
      {
        id: `exsig-${Date.now()}`,
        label,
      },
    ]);
    setNewExtraSigLabel('');
    showToast(isEn ? 'Extra signature box added.' : 'کادر امضای اضافی به انتهای سند اضافه شد.');
  };

  const handleInsertEditableBoxPreset = (preset: StampPreset) => {
    const offsetIdx = stampLayers.length % 4;
    const nextLayer: StampLayer = {
      id: `box-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: preset.labelFa,
      labelEn: preset.labelEn,
      inkColor: customStampInk || preset.inkColor,
      customHex: customStampHex || undefined,
      tier: 'free',
      shape: preset.shape,
      borderStyle: customBoxBorderStyle || preset.borderStyle || 'solid-navy',
      x: 50,
      y: 62 + offsetIdx * 7,
      rotation: 0,
      stampKind: 'text',
    };
    setStampLayers((prev) => [...prev, nextLayer]);
    showToast(
      isEn
        ? 'Editable text frame added — double-click or tap Edit on the sheet to type inside.'
        : 'کادر متنی قابل ویرایش روی برگه درج شد؛ با دابل‌کلیک یا دکمه مداد متن آن را تغییر دهید.'
    );
  };

  const handleAddCustomTextBox = () => {
    const trimmed = customStampText.trim();
    if (!trimmed) return;
    const nextLayer: StampLayer = {
      id: `txt-${Date.now()}`,
      label: trimmed,
      labelEn: trimmed,
      inkColor: customStampInk,
      customHex: customStampHex || undefined,
      tier: 'free',
      shape: 'box-note',
      borderStyle: customBoxBorderStyle,
      x: 50,
      y: 68,
      rotation: 0,
      stampKind: 'text',
    };
    setStampLayers((prev) => [...prev, nextLayer]);
    setCustomStampText('');
    showToast(
      isEn
        ? 'Custom editable text box added to document.'
        : 'کادر متنی اختصاصی روی سند درج شد و مستقیماً روی برگه قابل ویرایش است.'
    );
  };

  const handleGallerySealUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!canUseTier('ultra')) {
      showToast(
        isEn
          ? 'Custom gallery image/seal layers require the Ultra subscription.'
          : 'افزودن تصویر یا مهر/لوگوی آماده از گالری مخصوص اشتراک اولترا است.'
      );
      promptPlanCheckout('ultra', 'لایه تصویر و مهر گالری', 'Custom Gallery Seal Layer');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const rawUrl = reader.result;
      const imgEl = new Image();
      imgEl.onload = () => {
        const natW = imgEl.naturalWidth || imgEl.width || 240;
        const natH = imgEl.naturalHeight || imgEl.height || 240;
        const maxDim = 560;
        const scale = Math.min(1, maxDim / Math.max(natW, natH));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(natW * scale));
        canvas.height = Math.max(1, Math.round(natH * scale));
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(imgEl, 0, 0, canvas.width, canvas.height);
        const compressedUrl = ctx ? canvas.toDataURL('image/png') : rawUrl;
        const newImg: ImageStampLayer = {
          id: `img-${Date.now()}`,
          dataUrl: compressedUrl,
          label: file.name.replace(/\.[^.]+$/, '') || 'Gallery Seal',
          x: 24,
          y: 72,
          widthPx: 112,
          rotation: 0,
        };
        setImageStamps((prev) => [...prev, newImg]);
        showToast(
          isEn
            ? 'Gallery image placed on sheet — drag, rotate, or resize freely.'
            : 'تصویر مهر باکیفیت بالا و بدون تاخیر روی سند درج شد.'
        );
      };
      imgEl.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleUnitChange = (nextUnit: 'mm' | 'cm') => {
    if (nextUnit === customPaper.unit) return;
    const factor = nextUnit === 'cm' ? 0.1 : 10;
    setCustomPaper({
      unit: nextUnit,
      width: Math.round(customPaper.width * factor * 10) / 10,
      height: Math.round(customPaper.height * factor * 10) / 10,
    });
  };

  const handleCustomDimChange = (axis: 'width' | 'height', rawVal: string) => {
    const num = Number(rawVal);
    if (!Number.isFinite(num)) return;
    setCustomPaper((prev) => ({
      ...prev,
      [axis]: num,
    }));
  };

  const normalizeCustomOnBlur = () => {
    setCustomPaper((prev) => {
      const wMm = clampCustomDimensionMm(prev.width, prev.unit);
      const hMm = clampCustomDimensionMm(prev.height, prev.unit);
      return {
        ...prev,
        width: prev.unit === 'cm' ? Math.round((wMm / 10) * 10) / 10 : wMm,
        height: prev.unit === 'cm' ? Math.round((hMm / 10) * 10) / 10 : hMm,
      };
    });
  };

  const handleResetDragLayout = () => {
    setStampPos({ x: 50, y: 74 });
    setTagsPos(undefined);
    setCustomStampPos({ x: 76, y: 74 });
    setStampLayers((prev) =>
      prev.map((sl, idx) => ({
        ...sl,
        x: 24 + (idx % 3) * 26,
        y: 64 - Math.floor(idx / 3) * 8,
      }))
    );
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }
    showToast(
      isEn
        ? 'Badge & stamp positions reset to default layout.'
        : 'چینش برچسب‌ها و مهرها به حالت پیش‌فرض بازنشانی شد.'
    );
  };

  const handleGenerateRemoteSigningLink = () => {
    const encoded = encodeRemoteSignPayload({
      trackingCode,
      title: customTitle,
      dateLabel,
      partyOneRole: activeTemplate.partyOneRole,
      partyOneName,
      partyTwoRole: activeTemplate.partyTwoRole,
      partyTwoName,
      summaryClauses: resolvedClauses,
      party1Sig: party1Sig || undefined,
      party1Mobile: mobileVerifiedParty1 || undefined,
      party2Mobile: mobileVerifiedParty2 || undefined,
      createdAt: new Date().toISOString(),
    });
    const base =
      typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
    return `${base}#sign/${encodeURIComponent(trackingCode)}?p=${encoded}`;
  };

  const handleSelectTemplateCard = (tplId: string) => {
    setSelectedTemplateId(tplId);
    setFormPulseHighlight(true);
    setTimeout(() => setFormPulseHighlight(false), 1100);
    setTimeout(() => {
      formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const getTemplateIconAndStyle = (tplId: string, cat: ContractCategory) => {
    const iconMap: Record<
      string,
      { Icon: React.ComponentType<{ className?: string }>; badgeClass: string }
    > = {
      'rent-residential': {
        Icon: Home,
        badgeClass: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/25',
      },
      'vehicle-sale': {
        Icon: Car,
        badgeClass: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sky-500/25',
      },
      'promissory-undertaking': {
        Icon: ScrollText,
        badgeClass: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/25',
      },
      'freelance-web-content': {
        Icon: Code2,
        badgeClass: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-500/25',
      },
      'business-partnership': {
        Icon: Handshake,
        badgeClass: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25',
      },
      'employment-internship': {
        Icon: UserCheck,
        badgeClass: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-cyan-500/25',
      },
      'nda-confidentiality': {
        Icon: ShieldAlert,
        badgeClass: 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-rose-500/25',
      },
      'official-invoice-doc': {
        Icon: FileSpreadsheet,
        badgeClass: 'bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-teal-500/25',
      },
      'payment-delivery-receipt': {
        Icon: Receipt,
        badgeClass: 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-green-500/25',
      },
      'agreement-minutes': {
        Icon: ClipboardCheck,
        badgeClass: 'bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-indigo-500/25',
      },
      'official-letter': {
        Icon: FileText,
        badgeClass: 'bg-gradient-to-br from-slate-600 to-slate-800 text-white shadow-slate-500/25',
      },
      'property-sale-deed': {
        Icon: Building,
        badgeClass: 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-blue-500/25',
      },
      'construction-partnership': {
        Icon: HardHat,
        badgeClass: 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-orange-500/25',
      },
      'full-mortgage-rahn': {
        Icon: KeyRound,
        badgeClass: 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-emerald-500/25',
      },
      'lease-extension-termination': {
        Icon: FilePlus2,
        badgeClass: 'bg-gradient-to-br from-sky-600 to-cyan-700 text-white shadow-sky-500/25',
      },
      'commercial-store-lease': {
        Icon: Store,
        badgeClass: 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-purple-500/25',
      },
      'plate-transfer-poa': {
        Icon: CarFront,
        badgeClass: 'bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-blue-500/25',
      },
      'vehicle-rental-agreement': {
        Icon: CreditCard,
        badgeClass: 'bg-gradient-to-br from-cyan-600 to-teal-600 text-white shadow-cyan-500/25',
      },
      'seo-marketing-contract': {
        Icon: Megaphone,
        badgeClass: 'bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white shadow-fuchsia-500/25',
      },
      'mobile-app-dev-contract': {
        Icon: Smartphone,
        badgeClass: 'bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-indigo-500/25',
      },
      'content-production-contract': {
        Icon: PenTool,
        badgeClass: 'bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-pink-500/25',
      },
      'sales-agency-contract': {
        Icon: Award,
        badgeClass: 'bg-gradient-to-br from-amber-600 to-yellow-600 text-white shadow-amber-500/25',
      },
      'subcontractor-agreement': {
        Icon: Wrench,
        badgeClass: 'bg-gradient-to-br from-slate-600 to-zinc-700 text-white shadow-slate-500/25',
      },
      'employee-settlement-form': {
        Icon: UserMinus,
        badgeClass: 'bg-gradient-to-br from-teal-600 to-cyan-700 text-white shadow-teal-500/25',
      },
      'mutual-cancellation-iqaleh': {
        Icon: FileX2,
        badgeClass: 'bg-gradient-to-br from-rose-600 to-pink-700 text-white shadow-rose-500/25',
      },
      'formal-legal-notice': {
        Icon: Scale,
        badgeClass: 'bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-red-500/25',
      },
      'local-witness-affidavit': {
        Icon: Users,
        badgeClass: 'bg-gradient-to-br from-blue-600 to-sky-700 text-white shadow-blue-500/25',
      },
      'equipment-custody-loan': {
        Icon: PackageCheck,
        badgeClass: 'bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-emerald-500/25',
      },
      'guarantee-instrument-receipt': {
        Icon: BadgeCheck,
        badgeClass: 'bg-gradient-to-br from-violet-600 to-indigo-700 text-white shadow-violet-500/25',
      },
    };
    if (iconMap[tplId]) return iconMap[tplId];
    if (cat === 'legal') {
      return {
        Icon: Scale,
        badgeClass: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/25',
      };
    }
    if (cat === 'business') {
      return {
        Icon: Briefcase,
        badgeClass: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-500/25',
      };
    }
    return {
      Icon: Building2,
      badgeClass: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25',
    };
  };

  const recordIssuedDocumentTracking = useCallback(() => {
    registerIssuedTrackingRecord({
      trackingCode,
      title: customTitle,
      dateDisplay: dateLabel,
      party1Summary: partyOneName,
      party2Summary: partyTwoName,
      issuedAtIso: new Date().toISOString(),
    });
  }, [
    customTitle,
    dateLabel,
    partyOneName,
    partyTwoName,
    registerIssuedTrackingRecord,
    trackingCode,
  ]);

  const handleSaveGallery = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    if (!finalSheetRef.current) return;
    setIsExporting('png');
    try {
      recordIssuedDocumentTracking();
      await downloadElementAsPng(
        finalSheetRef.current,
        `deskoplus-${trackingCode}-${activeTemplate.id}.png`,
        printColorMode === 'bw',
        { paperSize, orientation, customPaper }
      );
      showToast(
        isEn
          ? 'High-resolution PNG document saved.'
          : 'تصویر باکیفیت PNG سند در گالری / دستگاه ذخیره شد.'
      );
    } catch {
      showToast(
        isEn ? 'Could not generate PNG image; please retry.' : 'خطا در تولید تصویر PNG؛ لطفاً مجدد تلاش کنید.'
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handleSaveJpg = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    if (!finalSheetRef.current) return;
    setIsExporting('jpg');
    try {
      recordIssuedDocumentTracking();
      await downloadElementAsJpg(
        finalSheetRef.current,
        `deskoplus-${trackingCode}-${activeTemplate.id}.jpg`,
        printColorMode === 'bw',
        { paperSize, orientation, customPaper }
      );
      showToast(
        isEn
          ? 'High-resolution JPG document saved.'
          : 'تصویر باکیفیت JPG سند در گالری / دستگاه ذخیره شد.'
      );
    } catch {
      showToast(
        isEn ? 'Could not generate JPG image; please retry.' : 'خطا در تولید تصویر JPG؛ لطفاً مجدد تلاش کنید.'
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handleShare = () => {
    void copyDeepLink('template', activeTemplate.id);
  };

  const handlePdf = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    if (!finalSheetRef.current) return;
    setIsExporting('pdf');
    try {
      recordIssuedDocumentTracking();
      await downloadElementAsPdf(
        finalSheetRef.current,
        `deskoplus-${trackingCode}-${activeTemplate.id}.pdf`,
        paperSize,
        orientation,
        customPaper,
        printColorMode === 'bw',
        { paperSize, orientation, customPaper }
      );
      showToast(
        isEn
          ? `PDF downloaded (${formatPaperSizeLabel(paperSize, orientation, customPaper, lang)}).`
          : `فایل PDF (${formatPaperSizeLabel(paperSize, orientation, customPaper, lang)}) دانلود شد.`
      );
    } catch {
      showToast(isEn ? 'Failed to generate PDF.' : 'خطا در تولید فایل PDF.');
    } finally {
      setIsExporting(null);
    }
  };

  const handleDocx = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    setIsExporting('docx');
    try {
      recordIssuedDocumentTracking();
      const allStampLabels = [
        ...(customStampText.trim() ? [customStampText.trim()] : []),
        ...stampLayers.map((sl) => (isEn && sl.labelEn ? sl.labelEn : sl.label)),
      ];

      await downloadContractAsDocx({
        title: customTitle,
        trackingCode,
        dateLabel,
        tags: selectedTags.map((t) => localizeTag(t, lang)),
        partyOneRole: activeTemplate.partyOneRole,
        partyOneName,
        partyOneId,
        partyTwoRole: activeTemplate.partyTwoRole,
        partyTwoName,
        partyTwoId,
        party1SigLabel: party1SigLabel || undefined,
        party2SigLabel: party2SigLabel || undefined,
        mobileVerifiedParty1: mobileVerifiedParty1 || undefined,
        mobileVerifiedParty2: mobileVerifiedParty2 || undefined,
        clauses: resolvedClauses,
        filename: `deskoplus-${trackingCode}-${activeTemplate.id}.docx`,
        lang,
        paperSize,
        orientation,
        customPaper,
        logoUrl: effectiveLogo || undefined,
        party1SigUrl: party1Sig,
        party2SigUrl: party2Sig,
        galleryImages: imageStamps.map((img) => ({
          dataUrl: img.dataUrl,
          label: img.label,
          widthPx: img.widthPx,
          x: img.x,
          y: img.y,
          rotation: img.rotation,
        })),
        stampLayers,
        customStampText,
        customStampColor: customStampInk,
        customStampPos,
        stampPos,
        stampLabels: allStampLabels,
        signaturesEnabled,
        showStampBadge,
        showPartiesBox,
        showExtraWitnessBlock,
        extraWitnessLabel: extraWitnessLabel || undefined,
        smartHeaderPreset,
        smartFramePreset,
        watermarkConfig,
        lineLayers,
        extraSignatureBoxes,
        qrVerificationEnabled,
      });
      showToast(
        isEn
          ? 'Standard layered Microsoft Word (.docx) file downloaded.'
          : 'فایل Word (.docx) لایه‌باز و استاندارد با موفقیت دانلود شد.'
      );
    } catch {
      showToast(isEn ? 'Failed to build Word document.' : 'خطا در تولید فایل Word.');
    } finally {
      setIsExporting(null);
    }
  };

  const handleOpenPrintSettings = () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    recordIssuedDocumentTracking();
    openPrintModalWithDoc(buildPrintPortalDoc());
  };

  const handleArchiveSave = () => {
    const nowIso = new Date().toISOString();
    const expiresAtIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    saveDocumentToUser({
      id: `doc-${Date.now()}`,
      templateId: activeTemplate.id,
      title: customTitle,
      trackingCode,
      createdAt: dateLabel,
      savedAtIso: nowIso,
      expiresAtIso,
      isPermanent: false,
      dateLabel,
      values: fieldValues,
      clauses: customClauses,
      letterheadStyle,
      smartHeaderPreset,
      smartFramePreset,
      watermarkConfig,
      lineLayers,
      extraSignatureBoxes,
      qrVerificationEnabled,
      selectedTags,
      stampPos,
      tagsPos,
      customStampText,
      customStampPos,
      stampLayers,
      imageStamps,
      showStampBadge,
      signaturesEnabled,
      party1Sig,
      party2Sig,
      party1SigLabel,
      party2SigLabel,
      mobileVerifiedParty1,
      mobileVerifiedParty2,
      businessLogoUrl,
      showPartiesBox,
      showExtraWitnessBlock,
      extraWitnessLabel: extraWitnessLabel || undefined,
    });
  };

  const steps: { id: StudioStep; title: string; short: string }[] = isEn
    ? [
        { id: 1, title: 'Template Gallery & Details', short: 'Templates' },
        { id: 2, title: 'Desk, Stamps & Signatures', short: 'Desk & Stamps' },
        { id: 3, title: 'Preview, Export & Print', short: 'Export' },
      ]
    : [
        { id: 1, title: 'گالری قالب‌ها و اطلاعات سند', short: 'قالب و متن' },
        { id: 2, title: 'میز کار، مهرها و امضا', short: 'میز کار' },
        { id: 3, title: 'پیش‌نمایش نهایی، دانلود و چاپ', short: 'خروجی نهایی' },
      ];

  const letterheadOptions: { id: LetterheadStyle; labelFa: string; labelEn: string }[] = [
    { id: 'classic', labelFa: 'کلاسیک حقوقی', labelEn: 'Classic Legal' },
    { id: 'modern', labelFa: 'مدرن اداری', labelEn: 'Modern Navy' },
    { id: 'minimal', labelFa: 'مینیمال فین‌تک', labelEn: 'Minimal' },
    { id: 'bilingual', labelFa: 'رسمی دوزبانه', labelEn: 'Bilingual' },
  ];

  const NextArrow = isEn ? ArrowRight : ArrowLeft;
  const PrevArrow = isEn ? ArrowLeft : ArrowRight;

  return (
    <section
      id="studio"
      ref={studioTopRef}
      className="scroll-mt-24 py-12 sm:py-16 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Section Title & Clean 3-Step Wizard Progress Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
              {isEn
                ? 'DeskoPlus Smart Document Studio'
                : 'قراردادساز و تنظیم اسناد رسمی دسکو پلاس'}
            </p>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">
              {isEn ? 'Step-by-Step Document Studio' : 'تنظیم گام‌به‌گام سند روی میز کار'}
            </h2>
          </div>

          <nav
            aria-label={isEn ? 'Document setup steps' : 'مراحل تنظیم سند'}
            className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl liquid-glass-card"
          >
            {steps.map((st) => {
              const isActive = currentStep === st.id;
              const isCompleted = currentStep > st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => goToStep(st.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-[#0F1E3D] text-white'
                      : isCompleted
                        ? 'text-[#0F1E3D] dark:text-blue-300 bg-slate-50/80 dark:bg-[#0E1525]'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : isCompleted
                          ? 'bg-[#0F1E3D]/10 text-[#0F1E3D] dark:bg-blue-400/20 dark:text-blue-200'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : formatLocaleDigits(st.id, lang)}
                  </span>
                  <span className="hidden sm:inline truncate">{st.title}</span>
                  <span className="sm:hidden truncate">{st.short}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* ============================================================
            STEP 1: PROFESSIONAL TEMPLATE & LETTERHEAD GALLERY + FORM INPUTS
        ============================================================ */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="rounded-3xl liquid-glass-card p-4 sm:p-6 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white block">
                    {isEn
                      ? `1. Professional Templates & Letterheads Gallery (${templates.length} Ready Docs)`
                      : `۱. گالری قالب‌ها و سربرگ‌های حرفه‌ای (${formatLocaleDigits(templates.length, lang)} سند آماده)`}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn
                      ? 'Filter by category or search any contract, affidavit, notice, or business agreement'
                      : 'بر اساس موضوع فیلتر کنید یا نام قرارداد، مبایعه‌نامه، تعهدنامه یا صورتجلسه را جستجو نمایید'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Search Input */}
                  <div className="relative flex-1 sm:flex-none min-w-[210px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                    <input
                      type="search"
                      value={templateSearch}
                      onChange={(e) => setTemplateSearch(e.target.value)}
                      placeholder={
                        isEn
                          ? `Search ${templates.length} templates...`
                          : `جستجو در بین ${formatLocaleDigits(templates.length, lang)} قالب قرارداد...`
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] ps-8 pe-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                    />
                  </div>

                  {/* Category Tabs */}
                  <div
                    role="tablist"
                    aria-label={isEn ? 'Contract template categories' : 'دسته‌بندی قالب‌های قرارداد'}
                    className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800"
                  >
                    {(isEn
                      ? [
                          { id: 'all', label: 'All Docs' },
                          { id: 'popular', label: 'Popular' },
                          { id: 'freelance', label: 'Freelance & Online' },
                          { id: 'legal', label: 'Legal & Property' },
                          { id: 'business', label: 'Business' },
                          { id: 'admin', label: 'Admin & Finance' },
                        ]
                      : [
                          { id: 'all', label: 'همه اسناد' },
                          { id: 'popular', label: 'پرطرفدارها' },
                          { id: 'freelance', label: 'فریلنسری و آنلاین' },
                          { id: 'legal', label: 'حقوقی و ملکی' },
                          { id: 'business', label: 'کسب‌وکار' },
                          { id: 'admin', label: 'اداری و مالی' },
                        ]
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={categoryFilter === tab.id}
                        onClick={() => setCategoryFilter(tab.id as TemplateCategoryFilter)}
                        data-testid={`studio-category-tab-${tab.id}`}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          categoryFilter === tab.id
                            ? 'bg-[#0F1E3D] text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#1E293B]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Compact 2-Row × 3-Col Gallery (6 Templates Per Page) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {pagedTemplates.map((tpl) => {
                  const { Icon, badgeClass } = getTemplateIconAndStyle(tpl.id, tpl.category);
                  const active = tpl.id === activeTemplate.id;
                  const tplUnlocked = isTemplateUnlocked(tpl.id);

                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onMouseMove={handleSheenMouseMove}
                      onClick={() => handleSelectTemplateCard(tpl.id)}
                      className={`sheen-card ${isEn ? 'text-left' : 'text-right'} p-3 rounded-2xl transition-all cursor-pointer flex flex-col justify-between gap-2 min-h-[86px] ${
                        active
                          ? 'border-2 border-[#0F1E3D] dark:border-blue-400 bg-white dark:bg-[#182238] shadow-sm'
                          : 'bg-[#F8FAFC]/85 dark:bg-[#0E1525] border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs transition-transform ${
                            active ? 'scale-105' : ''
                          } ${badgeClass}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px] font-bold tabular-nums">
                          {tpl.isPopular && (
                            <span className="text-amber-600 dark:text-amber-400">
                              {isEn ? 'Popular' : 'پرطرفدار'}
                            </span>
                          )}
                          {tpl.isPopular && <span className="text-slate-300 dark:text-slate-600">·</span>}
                          <span
                            className={`${
                              tpl.isFree || tpl.priceToman === 0
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : tplUnlocked
                                  ? 'text-sky-700 dark:text-sky-300'
                                  : tpl.tier === 'ultra'
                                    ? 'text-violet-700 dark:text-violet-300'
                                    : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {tpl.isFree || tpl.priceToman === 0
                              ? isEn
                                ? 'Free'
                                : 'رایگان'
                              : tplUnlocked
                                ? isEn
                                  ? 'Active'
                                  : 'فعال'
                                : isEn
                                  ? `${tpl.priceToman.toLocaleString('en-US')} T`
                                  : `${tpl.priceToman.toLocaleString('fa-IR')} ت`}
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          {tpl.title}
                        </h3>
                        <p className="text-[11px] mt-0.5 text-slate-500 dark:text-slate-400 truncate">
                          {tpl.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {filteredTemplates.length === 0 ? (
                <div className="text-center py-4 text-xs text-slate-500 dark:text-slate-400">
                  {isEn
                    ? 'No matching template found. Try clearing your search query.'
                    : 'قالبی با این عنوان یافت نشد. عبارت جستجو را تغییر دهید.'}
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 pt-1 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {isEn
                      ? `Showing ${pagedTemplates.length} of ${filteredTemplates.length} templates`
                      : `نمایش ${formatLocaleDigits(pagedTemplates.length, lang)} از ${formatLocaleDigits(filteredTemplates.length, lang)} قالب`}
                  </span>

                  {totalTemplatePages > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={safeTemplatePage === 0}
                        onClick={() => setTemplatePage((p) => Math.max(0, p - 1))}
                        aria-label={isEn ? 'Previous templates page' : 'صفحه قبلی قالب‌ها'}
                        className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1525] flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                      >
                        {isEn ? (
                          <ChevronLeft className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>

                      <span className="px-2.5 font-bold text-[#0F1E3D] dark:text-blue-200 tabular-nums">
                        {formatLocaleDigits(safeTemplatePage + 1, lang)} /{' '}
                        {formatLocaleDigits(totalTemplatePages, lang)}
                      </span>

                      <button
                        type="button"
                        disabled={safeTemplatePage >= totalTemplatePages - 1}
                        onClick={() =>
                          setTemplatePage((p) => Math.min(totalTemplatePages - 1, p + 1))
                        }
                        aria-label={isEn ? 'Next templates page' : 'صفحه بعدی قالب‌ها'}
                        className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1525] flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                      >
                        {isEn ? (
                          <ChevronRight className="w-4 h-4" />
                        ) : (
                          <ChevronLeft className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Clean Focused Liquid Glass Form Card */}
            <div
              id="template-customization-form"
              ref={formCardRef}
              className={`scroll-mt-24 rounded-3xl liquid-glass-card p-5 sm:p-7 space-y-6 transition-all duration-500 ${
                formPulseHighlight
                  ? 'ring-2 ring-[#0F1E3D]/70 dark:ring-sky-400/70 shadow-xl'
                  : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    {isEn
                      ? `2. Parties & Terms — ${activeTemplate.title}`
                      : `۲. مشخصات و مفاد «${activeTemplate.title}»`}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isEn
                      ? 'Complete the parties and clauses below, then continue to the studio desk'
                      : 'اطلاعات طرفین و بندها را تکمیل کنید و به میز کار بروید'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void copyDeepLink('template', activeTemplate.id)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-[#0E1525] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Share Link' : 'اشتراک‌گذاری'}</span>
                  </button>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                    {unlocked
                      ? isEn
                        ? 'Active Template'
                        : 'قالب فعال'
                      : isEn
                        ? `Final export fee: ${activeTemplate.priceToman.toLocaleString('en-US')} Toman`
                        : `هزینه فایل نهایی: ${activeTemplate.priceToman.toLocaleString('fa-IR')} تومان`}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2 lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {isEn ? 'Document Title on Letterhead' : 'عنوان سند روی سربرگ'}
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {isEn ? 'Document Date' : 'تاریخ تنظیم سند'}
                  </label>
                  <input
                    type="text"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#0F1E3D]"
                  />
                </div>

                {activeTemplate.fields.map((field) => {
                  const val = fieldValues[field.key] ?? '';
                  const wordsPreview =
                    field.isCurrency && val
                      ? isEn
                        ? numberToEnglishWords(val, 'toman')
                        : numberToPersianWords(val, 'toman')
                      : '';
                  const isWide =
                    field.key.includes('Address') ||
                    field.key.includes('Spec') ||
                    field.key.includes('Scope') ||
                    field.key.includes('Summary') ||
                    field.key.includes('Agenda') ||
                    field.key.includes('Body') ||
                    field.key.includes('Subject');

                  return (
                    <div key={field.key} className={isWide ? 'sm:col-span-2' : ''}>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={val}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setFieldValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#0F1E3D]"
                      />
                      {wordsPreview && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          {isEn ? `In words: ${wordsPreview}` : `به حروف: ${wordsPreview}`}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Optional Extras Row: Logo Thumbnail Upload, Header Tags, Expandable Legal Features, AI Assistant & Custom Clause */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-4 space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {isEn ? 'Business Logo (Optional)' : 'لوگوی کسب‌وکار (اختیاری)'}
                  </label>

                  {businessLogoUrl ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] p-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={businessLogoUrl}
                          alt={isEn ? 'Uploaded business logo' : 'پیش‌نمایش لوگوی کسب‌وکار'}
                          className="w-11 h-11 rounded-lg object-contain bg-white border border-slate-200 p-0.5 shrink-0"
                        />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                          {isEn ? 'Logo attached' : 'لوگو ثبت شد'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <label className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-[11px] font-bold text-[#0F1E3D] dark:text-blue-200 cursor-pointer">
                          {isEn ? 'Change' : 'تغییر'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="sr-only"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setBusinessLogoUrl('')}
                          aria-label={isEn ? 'Remove logo' : 'حذف لوگو'}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-rose-500 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3 py-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] cursor-pointer">
                      <ImagePlus className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                      <span>{isEn ? 'Upload Business Logo' : 'بارگذاری تصویر لوگو'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>

                <div className="lg:col-span-8 space-y-2">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {isEn ? 'Header Stamp Tags (Optional)' : 'برچسب‌های سربرگ (اختیاری)'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {AVAILABLE_HEADER_TAGS.map((tag) => {
                      const selected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleToggleTag(tag)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                              : 'bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {localizeTag(tag, lang)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Expandable Smart Optional Features & Clauses + AI Legal Assistant */}
                <div className="lg:col-span-12 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowOptionalClauses((v) => !v)}
                      className="min-h-[40px] px-4 py-2 rounded-xl border border-[#0F1E3D]/25 dark:border-blue-400/35 bg-white dark:bg-[#0E1525] text-xs font-extrabold text-[#0F1E3D] dark:text-blue-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Layers className="w-4 h-4" />
                      <span>
                        {showOptionalClauses
                          ? isEn
                            ? 'Hide Optional Clauses'
                            : 'بستن ویژگی‌ها و بندهای بیشتر'
                          : isEn
                            ? 'More Features & Optional Clauses'
                            : 'ویژگی‌ها و بندهای بیشتر'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      data-testid="studio-ai-coming-soon-btn"
                      title={
                        isEn
                          ? 'AI Legal Assistant will launch soon in Ultra'
                          : 'دستیار هوشمند به زودی در پلن اولترا فعال می‌شود'
                      }
                      className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-[#0E1525] text-xs font-extrabold text-slate-500 dark:text-slate-400 flex items-center gap-2 cursor-not-allowed opacity-85"
                    >
                      <Sparkles className="w-4 h-4 text-violet-500/75" />
                      <span>
                        {isEn
                          ? 'AI Legal Clause Assistant (Ultra)'
                          : 'دستیار هوشمند تنظیم بند حقوقی (اولترا)'}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-black">
                        {isEn ? 'Coming Soon' : 'به‌زودی'}
                      </span>
                    </button>
                  </div>

                  {showOptionalClauses && (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0E1525] p-3.5 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {getOptionalFeaturesForTemplate(activeTemplate).map((opt) => {
                        const targetText = isEn ? opt.clauseTextEn : opt.clauseTextFa;
                        const added = customClauses.includes(targetText);
                        return (
                          <div
                            key={opt.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] p-3 flex flex-col justify-between gap-2"
                          >
                            <div>
                              <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                                {isEn ? opt.titleEn : opt.titleFa}
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                                {isEn ? opt.descriptionEn : opt.descriptionFa}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (added) {
                                  setCustomClauses((prev) => prev.filter((c) => c !== targetText));
                                } else {
                                  setCustomClauses((prev) => [...prev, targetText]);
                                }
                              }}
                              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                                added
                                  ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                                  : 'bg-[#0F1E3D] text-white'
                              }`}
                            >
                              {added ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Added (Click to Remove)' : 'افزوده شد (حذف)'}</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Add Clause to Contract' : 'افزودن به متن قرارداد'}</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-12 space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {isEn ? 'Add Custom Clause or Condition' : 'افزودن بند یا شرط اختصاصی جدید'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newClauseText}
                      onChange={(e) => setNewClauseText(e.target.value)}
                      placeholder={
                        isEn
                          ? 'e.g., Title transfer fees shall be shared equally between both parties...'
                          : 'مثلاً: هزینه انتقال سند به صورت مساوی بین طرفین تقسیم می‌شود...'
                      }
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                    />
                    <button
                      type="button"
                      onClick={handleAddClause}
                      className="btn-navy-tactile text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isEn ? 'Add Clause' : 'افزودن بند'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Step 1 Next Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  data-testid="studio-next-step-2"
                  className="btn-navy-tactile text-white font-bold text-sm px-6 py-3.5 rounded-xl flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {isEn
                      ? 'Next: Desk, Stamps & Signatures'
                      : 'مرحله بعدی: میز کار، مهرها و امضا'}
                  </span>
                  <NextArrow className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 2: WOODEN DESK, INLINE EDIT, 30+ STAMPS, GALLERY SEAL & SIGNATURES
        ============================================================ */}
        {currentStep === 2 && (
          <div className="space-y-5">
            <div className="rounded-2xl liquid-glass-card p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {/* Paper Size Picker */}
                  <div
                    role="group"
                    aria-label={isEn ? 'Paper size selection' : 'انتخاب سایز کاغذ'}
                    className="flex flex-wrap items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 gap-0.5"
                  >
                    {(
                      [
                        { id: 'A4', label: 'A4' },
                        { id: 'A3', label: 'A3' },
                        { id: 'A5', label: 'A5' },
                        { id: 'Letter', label: isEn ? 'Letter' : 'Letter (نامه)' },
                        { id: 'Custom', label: isEn ? 'Custom' : 'سایز دستی' },
                      ] as const
                    ).map((ps) => (
                      <button
                        key={ps.id}
                        type="button"
                        onClick={() => setPaperSize(ps.id)}
                        className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          paperSize === ps.id
                            ? 'bg-[#0F1E3D] text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                        }`}
                      >
                        {ps.label}
                      </button>
                    ))}
                  </div>

                  {/* Orientation */}
                  <div className="flex items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setOrientation('portrait')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                        orientation === 'portrait'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'Portrait' : 'عمودی'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrientation('landscape')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                        orientation === 'landscape'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'Landscape' : 'افقی'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWoodenDeskMode((v) => !v)}
                    className={`px-3 py-2 rounded-xl font-semibold border transition-colors cursor-pointer ${
                      woodenDeskMode
                        ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                        : 'bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {woodenDeskMode
                      ? isEn
                        ? 'Wooden Desk'
                        : 'نمای میز چوبی'
                      : isEn
                        ? 'Clean Canvas'
                        : 'صفحه سفید'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  className="px-3.5 py-2 rounded-xl border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-white dark:bg-[#0E1525] text-[#0F1E3D] dark:text-blue-200 hover:bg-[#0F1E3D]/5 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>{isEn ? 'Fullscreen Preview' : 'پیش‌نمایش تمام‌صفحه'}</span>
                </button>
              </div>

              {/* 4 Letterhead Template Styles */}
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    {isEn ? 'Letterhead Style:' : 'طرح سربرگ:'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {letterheadOptions.map((lh) => (
                      <button
                        key={lh.id}
                        type="button"
                        onClick={() => setLetterheadStyle(lh.id)}
                        data-testid={`letterhead-style-${lh.id}`}
                        className={`px-3 py-1.5 rounded-xl font-semibold border transition-colors cursor-pointer ${
                          letterheadStyle === lh.id
                            ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                            : 'bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isEn ? lh.labelEn : lh.labelFa}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResetDragLayout}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Reset Drag Layout' : 'چینش پیش‌فرض مهر و برچسب'}</span>
                </button>
              </div>

              {paperSize === 'Custom' && (
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {isEn ? 'Custom Dimensions:' : 'ابعاد دستی کاغذ:'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <label htmlFor="custom-paper-w" className="text-slate-500">
                      {isEn ? 'Width:' : 'عرض:'}
                    </label>
                    <input
                      id="custom-paper-w"
                      type="number"
                      step={customPaper.unit === 'cm' ? '0.5' : '1'}
                      value={customPaper.width}
                      onChange={(e) => handleCustomDimChange('width', e.target.value)}
                      onBlur={normalizeCustomOnBlur}
                      className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-2.5 py-1.5 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label htmlFor="custom-paper-h" className="text-slate-500">
                      {isEn ? 'Height:' : 'ارتفاع:'}
                    </label>
                    <input
                      id="custom-paper-h"
                      type="number"
                      step={customPaper.unit === 'cm' ? '0.5' : '1'}
                      value={customPaper.height}
                      onChange={(e) => handleCustomDimChange('height', e.target.value)}
                      onBlur={normalizeCustomOnBlur}
                      className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-2.5 py-1.5 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex items-center p-0.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => handleUnitChange('mm')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        customPaper.unit === 'mm'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'mm' : 'میلی‌متر (mm)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUnitChange('cm')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        customPaper.unit === 'cm'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'cm' : 'سانتی‌متر (cm)'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 min-w-0 space-y-3">
                {/* Unmistakable Direct Inline Editing Banner */}
                <div className="rounded-2xl bg-sky-50/90 dark:bg-sky-950/35 border border-sky-200/80 dark:border-sky-800/70 px-4 py-2.5 text-xs font-bold text-[#0F1E3D] dark:text-sky-200 flex items-center gap-2">
                  <Pencil className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0" />
                  <span>
                    {isEn
                      ? 'Direct inline editing is active: Click any title, party name/ID, clause, or signature frame label right on the sheet to edit directly.'
                      : 'ویرایش مستقیم فعال است: روی هر بند، عنوان، نام طرفین یا کادر امضا داخل برگه کلیک کنید تا متن را مستقیماً تغییر دهید.'}
                  </span>
                </div>

                <div
                  className={`rounded-3xl p-3 sm:p-6 border min-w-0 transition-colors ${
                    woodenDeskMode
                      ? 'wooden-desk-surface border-[#8C6239]/35 dark:border-[#1E150F] shadow-inner'
                      : 'liquid-glass-card'
                  }`}
                >
                  <ScaledPaperFrame
                    paperSize={paperSize}
                    orientation={orientation}
                    customPaper={customPaper}
                  >
                    <DocumentSheet
                      dataTestId="contract-paper-sheet"
                      template={activeTemplate}
                      documentTitle={customTitle}
                      onChangeTitle={setCustomTitle}
                      trackingCode={trackingCode}
                      dateLabel={dateLabel}
                      tags={selectedTags}
                      siteTitle={settings.siteTitle}
                      logoUrl={effectiveLogo}
                      partyOneName={partyOneName}
                      partyOneId={partyOneId}
                      partyTwoName={partyTwoName}
                      partyTwoId={partyTwoId}
                      onChangeFieldValue={(key, value) =>
                        setFieldValues((prev) => ({ ...prev, [key]: value }))
                      }
                      clauses={resolvedClauses}
                      rawClauses={customClauses}
                      onChangeRawClause={(idx, value) => {
                        const updated = [...customClauses];
                        updated[idx] = value;
                        setCustomClauses(updated);
                      }}
                      onDeleteClause={(idx) =>
                        setCustomClauses((prev) => prev.filter((_, i) => i !== idx))
                      }
                      party1Sig={party1Sig}
                      party2Sig={party2Sig}
                      party1SigLabel={party1SigLabel}
                      party2SigLabel={party2SigLabel}
                      onChangeParty1SigLabel={setParty1SigLabel}
                      onChangeParty2SigLabel={setParty2SigLabel}
                      mobileVerifiedParty1={mobileVerifiedParty1}
                      mobileVerifiedParty2={mobileVerifiedParty2}
                      signaturesEnabled={signaturesEnabled}
                      letterheadStyle={letterheadStyle}
                      smartHeaderPreset={smartHeaderPreset}
                      smartFramePreset={smartFramePreset}
                      watermarkConfig={watermarkConfig}
                      onWatermarkConfigChange={setWatermarkConfig}
                      lineLayers={lineLayers}
                      onLineLayersChange={setLineLayers}
                      extraSignatureBoxes={extraSignatureBoxes}
                      onChangeExtraSignatureBoxLabel={(id, label) =>
                        setExtraSignatureBoxes((prev) =>
                          prev.map((box) => (box.id === id ? { ...box, label } : box))
                        )
                      }
                      onRemoveExtraSignatureBox={(id) =>
                        setExtraSignatureBoxes((prev) => prev.filter((box) => box.id !== id))
                      }
                      qrVerificationEnabled={qrVerificationEnabled}
                      paperSize={paperSize}
                      orientation={orientation}
                      customPaper={customPaper}
                      editable={true}
                      unlocked={true}
                      showStampBadge={showStampBadge}
                      stampPos={stampPos}
                      onStampPosChange={setStampPos}
                      tagsPos={tagsPos}
                      onTagsPosChange={setTagsPos}
                      onRemoveTag={(tag) => handleToggleTag(tag)}
                      customStampText={customStampText}
                      customStampPos={customStampPos}
                      onCustomStampPosChange={setCustomStampPos}
                      onClearCustomStamp={() => setCustomStampText('')}
                      stampLayers={stampLayers}
                      onStampLayersChange={setStampLayers}
                      imageStamps={imageStamps}
                      onImageStampsChange={setImageStamps}
                      showPartiesBox={showPartiesBox}
                      showExtraWitnessBlock={showExtraWitnessBlock}
                      extraWitnessLabel={extraWitnessLabel}
                      onChangeExtraWitnessLabel={setExtraWitnessLabel}
                    />
                  </ScaledPaperFrame>
                </div>
              </div>

              <div className="lg:col-span-4 min-w-0 space-y-4">
                <div className="rounded-2xl liquid-glass-card p-4 space-y-4">
                  {/* Tracking Code Header */}
                  <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                      {isEn ? `Tracking ID: ${trackingCode}` : `کد رهگیری: ${trackingCode}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTrackingCode(generateTrackingCode(lang))}
                      aria-label={isEn ? 'Generate new tracking ID' : 'تولید کد رهگیری جدید'}
                      className="min-h-[40px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0F1E3D] flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{isEn ? 'New ID' : 'کد جدید'}</span>
                    </button>
                  </div>

                  {/* Clean 4-Tab Studio Controls (>=44px touch targets) */}
                  <div
                    role="tablist"
                    aria-label={isEn ? 'Desk customization tabs' : 'بخش‌های تنظیمات میز کار'}
                    className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800"
                  >
                    {(
                      [
                        { id: 'paper', labelFa: 'سایز و قالب', labelEn: 'Blocks & Layout', Icon: Layers },
                        { id: 'stamps', labelFa: 'مهر و برچسب', labelEn: 'Graphic Stamps', Icon: Stamp },
                        { id: 'sign', labelFa: 'امضا و تاییدیه', labelEn: 'Signatures', Icon: PenTool },
                        { id: 'gallery', labelFa: 'تصویر گالری', labelEn: 'Gallery Seal', Icon: ImagePlus },
                      ] as const
                    ).map((t) => {
                      const active = deskTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setDeskTab(t.id)}
                          className={`min-h-[44px] px-2.5 py-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0F1E3D] text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                          }`}
                        >
                          <t.Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{isEn ? t.labelEn : t.labelFa}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* TAB 1: LAYOUT, SMART HEADERS/FRAMES, WATERMARKS, LINES & BLOCKS */}
                  {deskTab === 'paper' && (
                    <div className="space-y-3.5 max-h-[600px] overflow-y-auto pe-1">
                      <label className="min-h-[44px] flex items-start justify-between gap-3 p-2.5 rounded-xl bg-slate-50/90 dark:bg-[#0E1525] border border-slate-200/80 dark:border-slate-800 cursor-pointer">
                        <div>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                            {isEn ? 'Digital Verification Seal' : 'مهر تایید دیجیتال روی برگه'}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                            {isEn
                              ? 'Draggable SVG seal proving document authenticity.'
                              : 'نشان دایره‌ای و گرافیکی اصالت سند'}
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={showStampBadge}
                          onChange={(e) => setShowStampBadge(e.target.checked)}
                          className="accent-[#0F1E3D] w-4 h-4 mt-0.5 shrink-0"
                        />
                      </label>

                      {showStampBadge && (
                        <button
                          type="button"
                          onClick={() => setStampPos({ x: 50, y: 74 })}
                          className="min-h-[40px] w-full rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 flex items-center justify-center gap-1.5 hover:border-[#0F1E3D] cursor-pointer"
                        >
                          <AlignCenter className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Center seal horizontally' : 'تراز خودکار وسط برگه'}</span>
                        </button>
                      )}

                      {/* Smart Header Preset (All 8+ Presets) */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                          {isEn ? 'Smart Auto-Fitting Header (8 Designs)' : 'سربرگ هوشمند و رسمی (۸ طرح)'}
                        </p>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                          <button
                            type="button"
                            onClick={() => setSmartHeaderPreset('none')}
                            className={`min-h-[36px] px-2 py-1.5 rounded-lg border cursor-pointer ${
                              smartHeaderPreset === 'none'
                                ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                                : 'bg-white dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {isEn ? 'None (Default)' : 'ساده (بدون سربرگ)'}
                          </button>
                          {SMART_HEADER_PRESETS.slice(0, 7).map((hp) => {
                            const allowed = canUseTier(hp.tier);
                            return (
                              <button
                                key={hp.id}
                                type="button"
                                onClick={() => {
                                  if (!allowed) {
                                    promptPlanCheckout(hp.tier === 'ultra' ? 'ultra' : 'pro', hp.labelFa, hp.labelEn);
                                    return;
                                  }
                                  setSmartHeaderPreset(hp.id);
                                }}
                                className={`min-h-[36px] px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 cursor-pointer ${
                                  smartHeaderPreset === hp.id
                                    ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                                    : 'bg-white dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <span className="truncate">{isEn ? hp.labelEn : hp.labelFa}</span>
                                {!allowed && <Lock className="w-3 h-3 text-amber-500 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Smart Frame Preset */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                          {isEn ? 'Paper Frame Border' : 'قاب و حاشیه دور برگه'}
                        </p>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                          <button
                            type="button"
                            onClick={() => setSmartFramePreset('none')}
                            className={`min-h-[36px] px-2 py-1.5 rounded-lg border cursor-pointer ${
                              smartFramePreset === 'none'
                                ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                                : 'bg-white dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {isEn ? 'Auto' : 'خودکار سربرگ'}
                          </button>
                          {BORDER_FRAME_PRESETS.map((fp) => {
                            const allowed = canUseTier(fp.tier);
                            return (
                              <button
                                key={fp.id}
                                type="button"
                                onClick={() => {
                                  if (!allowed) {
                                    promptPlanCheckout(fp.tier === 'ultra' ? 'ultra' : 'pro', fp.labelFa, fp.labelEn);
                                    return;
                                  }
                                  setSmartFramePreset(fp.id);
                                }}
                                className={`min-h-[36px] px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 cursor-pointer ${
                                  smartFramePreset === fp.id
                                    ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                                    : 'bg-white dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <span className="truncate">{isEn ? fp.labelEn : fp.labelFa}</span>
                                {!allowed && <Lock className="w-3 h-3 text-amber-500 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Solid & Dashed Divider Lines */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                          {isEn ? 'Insert Divider Lines' : 'افزودن خط صاف و خط‌چین'}
                        </p>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                          {LINE_PRESETS.map((lp) => (
                            <button
                              key={lp.id}
                              type="button"
                              onClick={() => handleInsertLineDivider(lp.style, lp.defaultColor)}
                              className="min-h-[40px] px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] cursor-pointer"
                            >
                              + {isEn ? lp.labelEn : lp.labelFa}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Modular Sheet Blocks & Extra Signature Boxes */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          <span>{isEn ? 'Modular Sheet Blocks' : 'مدیریت کادرهای ساختار برگه'}</span>
                        </p>

                        <label className="min-h-[44px] flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/90 dark:bg-[#0E1525] border border-slate-200/80 dark:border-slate-800 cursor-pointer">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                            {isEn ? 'Show Parties Info Box' : 'نمایش جدول مشخصات طرفین'}
                          </span>
                          <input
                            type="checkbox"
                            checked={showPartiesBox}
                            onChange={(e) => setShowPartiesBox(e.target.checked)}
                            className="accent-[#0F1E3D] w-4 h-4 shrink-0"
                          />
                        </label>

                        <label className="min-h-[44px] flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/90 dark:bg-[#0E1525] border border-slate-200/80 dark:border-slate-800 cursor-pointer">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                            {isEn ? 'Add Witness / Guarantor Frame' : 'افزودن کادر امضای شهود / ضامن'}
                          </span>
                          <input
                            type="checkbox"
                            checked={showExtraWitnessBlock}
                            onChange={(e) => setShowExtraWitnessBlock(e.target.checked)}
                            className="accent-[#0F1E3D] w-4 h-4 shrink-0"
                          />
                        </label>

                        {/* Add Custom Extra Signature Box */}
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={newExtraSigLabel}
                            onChange={(e) => setNewExtraSigLabel(e.target.value)}
                            placeholder={
                              isEn ? 'Extra signer title (e.g. CFO)' : 'عنوان کادر امضای جدید...'
                            }
                            className="flex-1 min-w-0 min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1525] px-2.5 text-xs text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={handleAddExtraSignatureBox}
                            className="min-h-[38px] px-2.5 rounded-lg bg-[#0F1E3D] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                          >
                            {isEn ? '+ Box' : '+ کادر امضا'}
                          </button>
                        </div>

                        {/* Ultra QR Verification Toggle */}
                        <label className="min-h-[44px] flex items-center justify-between gap-2 p-2.5 rounded-xl bg-violet-50/60 dark:bg-violet-950/20 border border-violet-200/80 dark:border-violet-800/70 cursor-pointer">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                            <span>
                              {isEn ? 'QR Verification Code (Ultra)' : 'رمزینه QR اصالت سند (اولترا)'}
                            </span>
                            {!canUseTier('ultra') && <Lock className="w-3 h-3 text-amber-500" />}
                          </span>
                          <input
                            type="checkbox"
                            checked={qrVerificationEnabled}
                            onChange={(e) => {
                              if (e.target.checked && !canUseTier('ultra')) {
                                promptPlanCheckout(
                                  'ultra',
                                  'رمزینه استعلام QR روی سند',
                                  'QR Verification Badge'
                                );
                                return;
                              }
                              setQrVerificationEnabled(e.target.checked);
                            }}
                            className="accent-[#0F1E3D] w-4 h-4 shrink-0"
                          />
                        </label>
                      </div>

                      {/* 3-Mode Custom Watermark Tool (Pro/Ultra) */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                        <label className="min-h-[40px] flex items-center justify-between gap-2 cursor-pointer">
                          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                            <span>
                              {isEn ? '3-Mode Watermark (Pro/Ultra)' : 'واترمارک اختصاصی ۳ حالته (پرو)'}
                            </span>
                            {!canUseTier('pro') && <Lock className="w-3 h-3 text-amber-500" />}
                          </span>
                          <input
                            type="checkbox"
                            checked={watermarkConfig.enabled}
                            onChange={(e) => {
                              if (e.target.checked && !canUseTier('pro')) {
                                promptPlanCheckout('pro', 'واترمارک اختصاصی ۳ حالته', 'Custom Watermark');
                                return;
                              }
                              setWatermarkConfig((prev) => ({
                                ...prev,
                                enabled: e.target.checked,
                                text: prev.text || (isEn ? 'CONFIDENTIAL' : 'نسخه محرمانه'),
                              }));
                            }}
                            className="accent-[#0F1E3D] w-4 h-4 shrink-0"
                          />
                        </label>

                        {watermarkConfig.enabled && (
                          <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0E1525] p-2.5">
                            <div className="grid grid-cols-3 gap-1 text-[10px] font-bold">
                              {(
                                [
                                  { id: 'diagonal', fa: 'مورب', en: 'Diagonal' },
                                  { id: 'tiled', fa: 'سراسری', en: 'Tiled' },
                                  { id: 'corner', fa: 'گوشه برگه', en: 'Corner' },
                                ] as const
                              ).map((wm) => (
                                <button
                                  key={wm.id}
                                  type="button"
                                  onClick={() =>
                                    setWatermarkConfig((prev) => ({ ...prev, mode: wm.id }))
                                  }
                                  className={`py-1.5 rounded-lg border cursor-pointer ${
                                    watermarkConfig.mode === wm.id
                                      ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                                      : 'bg-white dark:bg-[#131B2E] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                                  }`}
                                >
                                  {isEn ? wm.en : wm.fa}
                                </button>
                              ))}
                            </div>

                            <input
                              type="text"
                              value={watermarkConfig.text}
                              onChange={(e) =>
                                setWatermarkConfig((prev) => ({ ...prev, text: e.target.value }))
                              }
                              placeholder={
                                isEn ? 'Watermark text...' : 'متن واترمارک (مثلاً: محرمانه)'
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                            />

                            <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                              <span>{isEn ? 'Opacity' : 'شفافیت'}</span>
                              <input
                                type="range"
                                min={0.05}
                                max={0.4}
                                step={0.02}
                                value={watermarkConfig.opacity}
                                onChange={(e) =>
                                  setWatermarkConfig((prev) => ({
                                    ...prev,
                                    opacity: Number(e.target.value),
                                  }))
                                }
                                className="w-28 accent-[#0F1E3D]"
                              />
                              <input
                                type="color"
                                value={watermarkConfig.color || '#0F1E3D'}
                                onChange={(e) =>
                                  setWatermarkConfig((prev) => ({ ...prev, color: e.target.value }))
                                }
                                aria-label={isEn ? 'Watermark color' : 'رنگ واترمارک'}
                                className="w-6 h-6 rounded border border-slate-300 cursor-pointer"
                              />
                            </div>

                            <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                              <span>{isEn ? 'Size Scale' : 'اندازه واترمارک'}</span>
                              <input
                                type="range"
                                min={0.5}
                                max={2.2}
                                step={0.05}
                                value={watermarkConfig.scale ?? 1}
                                onChange={(e) =>
                                  setWatermarkConfig((prev) => ({
                                    ...prev,
                                    scale: Number(e.target.value),
                                  }))
                                }
                                className="w-28 accent-[#0F1E3D]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setWatermarkConfig((prev) => ({
                                    ...prev,
                                    x: prev.mode === 'corner' ? 82 : 50,
                                    y: prev.mode === 'corner' ? 88 : 50,
                                    scale: 1,
                                    rotation: prev.mode === 'corner' ? 0 : -25,
                                  }))
                                }
                                className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-[10px] font-bold cursor-pointer"
                              >
                                {isEn ? 'Reset' : 'بازنشانی'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: ONE UNIFIED VISUAL THUMBNAIL GRID FOR ALL 74+ HEADERS, STAMPS, VECTORS, BORDERS, SIGNATURES & EDITABLE BOXES */}
                  {deskTab === 'stamps' && (
                    <div className="space-y-3 max-h-[640px] overflow-y-auto pe-1">
                      {/* Search + Unified Header */}
                      <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#0F1E3D] dark:text-white">
                        <span>
                          {isEn
                            ? `All Stamps, Headers & Frames (${unifiedAssets.totalCount})`
                            : `مجموعه یکپارچه مهر، سربرگ و حاشیه (${formatLocaleDigits(unifiedAssets.totalCount, lang)})`}
                        </span>
                        <div className="flex items-center gap-2">
                          {smartHeaderPreset !== 'none' && (
                            <button
                              type="button"
                              onClick={() => setSmartHeaderPreset('none')}
                              className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                            >
                              {isEn ? 'Clear Header' : 'حذف سربرگ'}
                            </button>
                          )}
                          {smartFramePreset !== 'none' && (
                            <button
                              type="button"
                              onClick={() => setSmartFramePreset('none')}
                              className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                            >
                              {isEn ? 'Clear Frame' : 'حذف قاب'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
                        <input
                          type="search"
                          data-testid="unified-stamps-search"
                          value={stampSearch}
                          onChange={(e) => setStampSearch(e.target.value)}
                          placeholder={
                            isEn
                              ? 'Search 70+ stamps, headers, borders & boxes...'
                              : 'جستجو در بین ۷۰+ مهر، سربرگ، وکتور، قاب و کادر...'
                          }
                          className="w-full min-h-[36px] rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] ps-8 pe-3 py-1.5 text-xs text-slate-900 dark:text-white"
                        />
                      </div>

                      {/* Tier Filter Pills: All / Free / Pro / Ultra */}
                      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 text-[10px] font-extrabold">
                        {(
                          [
                            { id: 'all', fa: 'همه', en: 'All' },
                            { id: 'free', fa: 'معمولی', en: 'Free' },
                            { id: 'pro', fa: 'پرو', en: 'Pro' },
                            { id: 'ultra', fa: 'اولترا', en: 'Ultra' },
                          ] as const
                        ).map((tf) => (
                          <button
                            key={tf.id}
                            type="button"
                            data-testid={`stamp-tier-filter-${tf.id}`}
                            onClick={() => setStampTierFilter(tf.id)}
                            className={`min-h-[32px] py-1 rounded-lg transition-colors cursor-pointer ${
                              stampTierFilter === tf.id
                                ? 'bg-[#0F1E3D] text-white shadow-xs'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                            }`}
                          >
                            {isEn ? tf.en : tf.fa}
                          </button>
                        ))}
                      </div>

                      {/* Compact Ink Swatches + Dual-Tone Toggle */}
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50/90 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 px-3 py-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                            {isEn ? 'Ink:' : 'رنگ:'}
                          </span>
                          {INK_SWATCHES.map((sw) => (
                            <button
                              key={sw.id}
                              type="button"
                              onClick={() => {
                                setCustomStampInk(sw.id);
                                setCustomStampHex('');
                              }}
                              title={isEn ? sw.labelEn : sw.labelFa}
                              style={{ backgroundColor: sw.hex }}
                              className={`w-5 h-5 rounded-md border-2 cursor-pointer transition-transform ${
                                !customStampHex && customStampInk === sw.id
                                  ? 'border-sky-400 scale-110'
                                  : 'border-white/60 opacity-85'
                              }`}
                            />
                          ))}
                          <button
                            type="button"
                            onClick={() => setCustomStampHex('#0F172A')}
                            title={isEn ? 'Pure Black' : 'مشکی خالص'}
                            style={{ backgroundColor: '#0F172A' }}
                            className={`w-5 h-5 rounded-md border-2 cursor-pointer ${
                              customStampHex === '#0F172A'
                                ? 'border-sky-400 scale-110'
                                : 'border-white/60 opacity-85'
                            }`}
                          />
                          <input
                            type="color"
                            value={customStampHex || '#0F1E3D'}
                            onChange={(e) => setCustomStampHex(e.target.value)}
                            aria-label={isEn ? 'Custom ink color wheel' : 'انتخاب رنگ آزاد'}
                            className="w-6 h-6 rounded-md border border-slate-300 cursor-pointer"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => setCustomDualTone((v) => !v)}
                          className={`px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer ${
                            customDualTone
                              ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
                              : 'bg-white dark:bg-[#131B2E] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {customDualTone
                            ? isEn
                              ? 'Dual-Tone'
                              : 'دورنگ'
                            : isEn
                              ? 'Mono Color'
                              : 'تک‌رنگ'}
                        </button>
                      </div>

                      {/* ONE Unified Visual Thumbnail Preview Grid (All 74+ items) */}
                      <div
                        data-testid="unified-stamps-grid"
                        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2"
                      >
                        {/* 1. Smart Official Headers with Visual Miniature Previews */}
                        {unifiedAssets.headers.map((hp) => {
                          const allowed = canUseTier(hp.tier);
                          const active = smartHeaderPreset === hp.id;
                          return (
                            <button
                              key={`hdr-${hp.id}`}
                              type="button"
                              data-testid={`smart-header-btn-${hp.id}`}
                              onClick={() => {
                                if (!allowed) {
                                  promptPlanCheckout(hp.tier === 'ultra' ? 'ultra' : 'pro', hp.labelFa, hp.labelEn);
                                  return;
                                }
                                setSmartHeaderPreset(hp.id);
                              }}
                              className={`p-2 rounded-xl border text-[9.5px] font-bold flex flex-col justify-between gap-1.5 transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#0F1E3D]/10 dark:bg-blue-950/50 border-2 border-[#0F1E3D] dark:border-sky-400'
                                  : allowed
                                    ? 'bg-white dark:bg-[#0E1525] border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D]'
                                    : 'bg-slate-100/80 dark:bg-[#0E1525]/60 border-slate-200/70 dark:border-slate-800 opacity-90'
                              }`}
                            >
                              <div className="w-full flex items-center justify-between text-[8.5px]">
                                <span
                                  className={`px-1.5 py-0.5 rounded font-extrabold ${
                                    hp.tier === 'ultra'
                                      ? 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/70 dark:text-fuchsia-300'
                                      : hp.tier === 'pro'
                                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300'
                                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                                  }`}
                                >
                                  {hp.tier === 'ultra' ? (isEn ? 'Ultra' : 'اولترا') : hp.tier === 'pro' ? (isEn ? 'Pro' : 'پرو') : isEn ? 'Free' : 'رایگان'}
                                </span>
                                {!allowed ? (
                                  <Lock className="w-3 h-3 text-amber-500" />
                                ) : active ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <span className="text-[8px] text-slate-400">{isEn ? 'Header' : 'سربرگ'}</span>
                                )}
                              </div>

                              {/* Miniature visual header banner thumbnail */}
                              <div
                                className={`w-full h-11 rounded-lg px-2 flex items-center justify-between pointer-events-none ${
                                  hp.id === 'corporate'
                                    ? 'bg-[#0F1E3D] text-white'
                                    : hp.id === 'payroll_hr'
                                      ? 'bg-slate-900 text-white'
                                      : hp.id === 'freelance_finance'
                                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                                        : hp.id === 'realestate_agency'
                                          ? 'bg-amber-50 border border-amber-300 text-[#0F1E3D]'
                                          : hp.id === 'certificate_award'
                                            ? 'bg-amber-50/80 border-2 border-amber-500/60 text-amber-900'
                                            : hp.id === 'notary_formal'
                                              ? 'bg-slate-50 border-2 border-double border-[#0F1E3D]/50 text-[#0F1E3D]'
                                              : 'bg-white border-b-2 border-[#0F1E3D] text-[#0F1E3D]'
                                }`}
                              >
                                {hp.id === 'legal_scales' ? (
                                  <ScalesOfJusticeEmblem color="#0F1E3D" size={18} />
                                ) : (
                                  <VectorGlyphSvg
                                    vectorKey={
                                      hp.id === 'corporate'
                                        ? 'building_corp'
                                        : hp.id === 'freelance_finance'
                                          ? 'code_bracket'
                                          : hp.id === 'payroll_hr'
                                            ? 'user_verified'
                                            : hp.id === 'realestate_agency'
                                              ? 'house_key'
                                              : hp.id === 'certificate_award'
                                                ? 'award_star'
                                                : hp.id === 'notary_formal'
                                                  ? 'scroll_deed'
                                                  : 'pillars'
                                    }
                                    primaryColor={
                                      hp.id === 'corporate' || hp.id === 'payroll_hr'
                                        ? '#FFFFFF'
                                        : hp.id === 'certificate_award'
                                          ? '#B45309'
                                          : hp.id === 'freelance_finance'
                                            ? '#047857'
                                            : '#0F1E3D'
                                    }
                                    size={16}
                                  />
                                )}
                                <div className="flex-1 px-1.5 space-y-1">
                                  <div className="h-1.5 w-3/4 rounded-full bg-current opacity-70" />
                                  <div className="h-1 w-1/2 rounded-full bg-current opacity-35" />
                                </div>
                              </div>

                              <span className="truncate w-full text-center text-slate-800 dark:text-slate-100">
                                {isEn ? hp.labelEn : hp.labelFa}
                              </span>
                            </button>
                          );
                        })}

                        {/* 2. Realistic Ink Stamps */}
                        {unifiedAssets.inkStamps.map((st) => {
                          const allowed = canUseTier(st.tier);
                          return (
                            <button
                              key={st.id}
                              type="button"
                              data-testid={`ink-stamp-${st.id}`}
                              onClick={() => handleInsertPresetStamp(st)}
                              className={`p-2 rounded-xl border text-[9.5px] font-bold flex flex-col items-center justify-between gap-1 transition-colors cursor-pointer ${
                                allowed
                                  ? 'bg-white dark:bg-[#0E1525] border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D]'
                                  : 'bg-slate-100/80 dark:bg-[#0E1525]/60 border-slate-200/70 dark:border-slate-800 opacity-90'
                              }`}
                            >
                              <div className="w-full flex items-center justify-between text-[8.5px]">
                                <span
                                  className={`px-1.5 py-0.5 rounded font-extrabold ${
                                    st.tier === 'ultra'
                                      ? 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/70 dark:text-fuchsia-300'
                                      : st.tier === 'pro'
                                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300'
                                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                                  }`}
                                >
                                  {st.tier === 'ultra' ? (isEn ? 'Ultra' : 'اولترا') : st.tier === 'pro' ? (isEn ? 'Pro' : 'پرو') : isEn ? 'Free' : 'رایگان'}
                                </span>
                                {!allowed && <Lock className="w-3 h-3 text-amber-500" />}
                              </div>
                              <div className="py-0.5 flex items-center justify-center pointer-events-none scale-90">
                                <StampGraphic
                                  label={isEn ? st.labelEn : st.labelFa}
                                  inkColor={st.inkColor}
                                  customHex={customStampHex || undefined}
                                  shape={st.shape}
                                  compact
                                  isEn={isEn}
                                />
                              </div>
                              <span className="truncate w-full text-center text-slate-800 dark:text-slate-100">
                                {isEn ? st.labelEn : st.labelFa}
                              </span>
                            </button>
                          );
                        })}

                        {/* 3. All 46 Legal, Business, Circular Vectors & Stickers */}
                        {unifiedAssets.vectors.map((vec) => {
                          const allowed = canUseTier(vec.tier);
                          return (
                            <button
                              key={vec.id}
                              type="button"
                              data-testid={`vector-asset-${vec.id}`}
                              onClick={() => handleInsertPresetStamp(vec)}
                              className={`p-2 rounded-xl border text-[9.5px] font-bold flex flex-col items-center justify-between gap-1 transition-colors cursor-pointer ${
                                allowed
                                  ? 'bg-white dark:bg-[#0E1525] border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D]'
                                  : 'bg-slate-100/80 dark:bg-[#0E1525]/60 border-slate-200/70 dark:border-slate-800 opacity-90'
                              }`}
                            >
                              <div className="w-full flex items-center justify-between text-[8.5px]">
                                <span
                                  className={`px-1.5 py-0.5 rounded font-extrabold ${
                                    vec.tier === 'ultra'
                                      ? 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/70 dark:text-fuchsia-300'
                                      : vec.tier === 'pro'
                                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300'
                                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                                  }`}
                                >
                                  {vec.tier === 'ultra' ? (isEn ? 'Ultra' : 'اولترا') : vec.tier === 'pro' ? (isEn ? 'Pro' : 'پرو') : isEn ? 'Free' : 'رایگان'}
                                </span>
                                <span className="flex items-center gap-0.5">
                                  {vec.defaultSnap === 'top-center' && (
                                    <span className="text-[8.5px] text-sky-600">▲</span>
                                  )}
                                  {!allowed && <Lock className="w-3 h-3 text-amber-500" />}
                                </span>
                              </div>
                              <div className="pointer-events-none flex items-center justify-center py-0.5">
                                <StampGraphic
                                  label={isEn ? vec.labelEn : vec.labelFa}
                                  inkColor={customStampInk || vec.inkColor}
                                  customHex={customStampHex || vec.customHex}
                                  shape={vec.shape}
                                  stampKind={vec.stampKind}
                                  stickerKey={vec.stickerKey}
                                  vectorKey={vec.vectorKey}
                                  dualTone={customDualTone}
                                  compact
                                  isEn={isEn}
                                />
                              </div>
                              <span className="truncate w-full text-center text-slate-800 dark:text-slate-100">
                                {isEn ? vec.labelEn : vec.labelFa}
                              </span>
                            </button>
                          );
                        })}

                        {/* 4. Page Borders / Frames with Miniature Frame Thumbnails */}
                        {unifiedAssets.frames.map((fp) => {
                          const allowed = canUseTier(fp.tier);
                          const active = smartFramePreset === fp.id;
                          return (
                            <button
                              key={`frm-${fp.id}`}
                              type="button"
                              data-testid={`border-frame-btn-${fp.id}`}
                              onClick={() => {
                                if (!allowed) {
                                  promptPlanCheckout(fp.tier === 'ultra' ? 'ultra' : 'pro', fp.labelFa, fp.labelEn);
                                  return;
                                }
                                setSmartFramePreset(fp.id);
                              }}
                              className={`p-2 rounded-xl border text-[9.5px] font-bold flex flex-col items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#0F1E3D]/10 dark:bg-blue-950/50 border-2 border-[#0F1E3D] dark:border-sky-400'
                                  : allowed
                                    ? 'bg-white dark:bg-[#0E1525] border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D]'
                                    : 'bg-slate-100/80 dark:bg-[#0E1525]/60 border-slate-200/70 dark:border-slate-800 opacity-90'
                              }`}
                            >
                              <div className="w-full flex items-center justify-between text-[8.5px]">
                                <span
                                  className={`px-1.5 py-0.5 rounded font-extrabold ${
                                    fp.tier === 'ultra'
                                      ? 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/70 dark:text-fuchsia-300'
                                      : fp.tier === 'pro'
                                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300'
                                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                                  }`}
                                >
                                  {fp.tier === 'ultra' ? (isEn ? 'Ultra' : 'اولترا') : fp.tier === 'pro' ? (isEn ? 'Pro' : 'پرو') : isEn ? 'Free' : 'رایگان'}
                                </span>
                                {!allowed ? (
                                  <Lock className="w-3 h-3 text-amber-500" />
                                ) : active ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <span className="text-[8px] text-slate-400">{isEn ? 'Frame' : 'قاب'}</span>
                                )}
                              </div>

                              <div className="relative w-14 h-10 bg-white rounded-sm flex items-center justify-center pointer-events-none">
                                {fp.id === 'classic_double' && (
                                  <div className="absolute inset-0.5 border-2 border-double border-[#0F1E3D]/60 rounded-sm" />
                                )}
                                {fp.id === 'minimal_corner' && (
                                  <>
                                    <div className="absolute top-0.5 start-0.5 w-2.5 h-2.5 border-t-2 border-s-2 border-[#0F1E3D]" />
                                    <div className="absolute top-0.5 end-0.5 w-2.5 h-2.5 border-t-2 border-e-2 border-[#0F1E3D]" />
                                    <div className="absolute bottom-0.5 start-0.5 w-2.5 h-2.5 border-b-2 border-s-2 border-[#0F1E3D]" />
                                    <div className="absolute bottom-0.5 end-0.5 w-2.5 h-2.5 border-b-2 border-e-2 border-[#0F1E3D]" />
                                  </>
                                )}
                                {fp.id === 'luxury_gold' && (
                                  <>
                                    <div className="absolute inset-0.5 border-2 border-[#B45309] rounded-sm" />
                                    <div className="absolute inset-1.5 border border-[#D97706]/60 rounded-sm" />
                                  </>
                                )}
                                {fp.id === 'notary_ornate' && (
                                  <>
                                    <div className="absolute inset-0.5 border-2 border-double border-[#0F1E3D] rounded-sm" />
                                    <div className="absolute top-0 start-0 w-2 h-2 border border-[#0F1E3D] bg-white" />
                                    <div className="absolute top-0 end-0 w-2 h-2 border border-[#0F1E3D] bg-white" />
                                  </>
                                )}
                                <span className="w-6 h-0.5 bg-slate-200 rounded" />
                              </div>

                              <span className="truncate w-full text-center text-slate-800 dark:text-slate-100">
                                {isEn ? fp.labelEn : fp.labelFa}
                              </span>
                            </button>
                          );
                        })}

                        {/* 5. Signature Block Layouts with Visual Wireframe Previews */}
                        {unifiedAssets.signatures.map((sb) => (
                          <button
                            key={sb.id}
                            type="button"
                            data-testid={`sig-block-preset-${sb.id}`}
                            onClick={() => handleApplySignatureBlockPreset(sb.id)}
                            className="p-2 rounded-xl border bg-white dark:bg-[#0E1525] border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D] text-[9.5px] font-bold flex flex-col items-center justify-between gap-1.5 transition-colors cursor-pointer"
                          >
                            <div className="w-full flex items-center justify-between text-[8.5px]">
                              <span className="px-1.5 py-0.5 rounded font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                                {isEn ? 'Free' : 'رایگان'}
                              </span>
                              <span className="text-[8px] text-slate-400">{isEn ? 'Sig Box' : 'کادر امضا'}</span>
                            </div>

                            <div className="w-full h-10 px-1.5 flex items-center justify-center gap-1 pointer-events-none">
                              {sb.id === 'sig-2party' && (
                                <div className="grid grid-cols-2 gap-1 w-full">
                                  <div className="h-7 rounded border border-slate-300 bg-slate-50" />
                                  <div className="h-7 rounded border border-slate-300 bg-slate-50" />
                                </div>
                              )}
                              {sb.id === 'sig-3party-witness' && (
                                <div className="grid grid-cols-3 gap-1 w-full">
                                  <div className="h-7 rounded border border-slate-300 bg-slate-50" />
                                  <div className="h-7 rounded border border-slate-300 bg-slate-50" />
                                  <div className="h-7 rounded border border-dashed border-sky-400 bg-sky-50/50" />
                                </div>
                              )}
                              {sb.id === 'sig-4party-corp' && (
                                <div className="grid grid-cols-2 gap-0.5 w-full">
                                  <div className="h-3.5 rounded-xs border border-slate-300 bg-slate-50" />
                                  <div className="h-3.5 rounded-xs border border-slate-300 bg-slate-50" />
                                  <div className="h-3.5 rounded-xs border border-[#0F1E3D]/40 bg-slate-100" />
                                  <div className="h-3.5 rounded-xs border border-[#0F1E3D]/40 bg-slate-100" />
                                </div>
                              )}
                              {sb.id === 'sig-1party-fingerprint' && (
                                <div className="flex items-center justify-center gap-1.5 w-full h-7 rounded border border-slate-300 bg-slate-50 px-2">
                                  <div className="h-0.5 flex-1 bg-slate-300" />
                                  <VectorGlyphSvg vectorKey="fingerprint" primaryColor="#0F1E3D" size={14} />
                                </div>
                              )}
                            </div>

                            <span className="truncate w-full text-center text-slate-800 dark:text-slate-100">
                              {isEn ? sb.labelEn : sb.labelFa}
                            </span>
                          </button>
                        ))}

                        {/* 6. Editable Boxed Text Callouts with Framed Previews */}
                        {unifiedAssets.boxes.map((boxPreset) => (
                          <button
                            key={boxPreset.id}
                            type="button"
                            data-testid={`editable-box-btn-${boxPreset.id}`}
                            onClick={() => handleInsertEditableBoxPreset(boxPreset)}
                            className="p-2 rounded-xl border bg-white dark:bg-[#0E1525] border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D] text-[9.5px] font-bold flex flex-col items-center justify-between gap-1.5 transition-colors cursor-pointer"
                          >
                            <div className="w-full flex items-center justify-between text-[8.5px]">
                              <span className="px-1.5 py-0.5 rounded font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                                {isEn ? 'Free' : 'رایگان'}
                              </span>
                              <span className="text-[8px] text-slate-400">{isEn ? 'Text Box' : 'کادر متنی'}</span>
                            </div>

                            <div
                              className={`w-full h-10 px-2 py-1 rounded flex items-center justify-center text-[8.5px] leading-tight text-center pointer-events-none ${
                                boxPreset.borderStyle === 'dashed-gold'
                                  ? 'border-2 border-dashed border-amber-600/70 bg-amber-50/40 text-amber-900'
                                  : boxPreset.borderStyle === 'double-formal'
                                    ? 'border-[3px] border-double border-[#0F1E3D]/70 bg-slate-50 text-[#0F1E3D]'
                                    : 'border-2 border-[#0F1E3D]/70 bg-slate-50 text-[#0F1E3D]'
                              }`}
                            >
                              <span className="line-clamp-2">
                                {(isEn ? boxPreset.labelEn : boxPreset.labelFa).split('\n')[0]}
                              </span>
                            </div>

                            <span className="truncate w-full text-center text-slate-800 dark:text-slate-100">
                              {(isEn ? boxPreset.labelEn : boxPreset.labelFa).split('\n')[0].slice(0, 22)}
                            </span>
                          </button>
                        ))}

                        {/* 7. Solid & Dashed Divider Lines */}
                        {unifiedAssets.lines.map((lp) => (
                          <button
                            key={lp.id}
                            type="button"
                            data-testid={`divider-line-btn-${lp.id}`}
                            onClick={() => handleInsertLineDivider(lp.style, lp.defaultColor)}
                            className="p-2 rounded-xl border bg-white dark:bg-[#0E1525] border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D] text-[9.5px] font-bold flex flex-col items-center justify-between gap-1.5 transition-colors cursor-pointer"
                          >
                            <div className="w-full flex items-center justify-between text-[8.5px]">
                              <span className="px-1.5 py-0.5 rounded font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                                {isEn ? 'Free' : 'رایگان'}
                              </span>
                              <span className="text-[8px] text-slate-400">{isEn ? 'Divider' : 'خط'}</span>
                            </div>

                            <div className="w-full h-10 flex items-center justify-center px-2 pointer-events-none">
                              <div
                                className="w-full"
                                style={{
                                  borderTop:
                                    lp.style === 'dashed'
                                      ? `2px dashed ${customStampHex || lp.defaultColor}`
                                      : `2px solid ${customStampHex || lp.defaultColor}`,
                                }}
                              />
                            </div>

                            <span className="truncate w-full text-center text-slate-800 dark:text-slate-100">
                              {isEn ? lp.labelEn : lp.labelFa}
                            </span>
                          </button>
                        ))}
                      </div>

                      {unifiedAssets.totalCount === 0 && (
                        <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-5 text-center text-xs text-slate-500">
                          {isEn ? 'No matching stamps or headers found.' : 'موردی با این فیلتر یافت نشد.'}
                        </div>
                      )}

                      {/* Custom Editable Box Composer */}
                      <div className="rounded-xl bg-slate-50/90 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
                        <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F1E3D] dark:text-white">
                          <SquarePen className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                          <span>
                            {isEn ? 'Custom Editable Text Box' : 'ساخت کادر متنی قابل ویرایش'}
                          </span>
                        </span>

                        <div className="flex items-center gap-1 text-[10px] font-bold">
                          {(
                            [
                              { id: 'solid-navy', fa: 'خط صاف', en: 'Solid' },
                              { id: 'dashed-gold', fa: 'خط چین', en: 'Dashed' },
                              { id: 'double-formal', fa: 'قاب دوخطی', en: 'Double' },
                            ] as const
                          ).map((bs) => (
                            <button
                              key={bs.id}
                              type="button"
                              onClick={() => setCustomBoxBorderStyle(bs.id)}
                              className={`px-2 py-1 rounded-lg border cursor-pointer ${
                                customBoxBorderStyle === bs.id
                                  ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                                  : 'bg-white dark:bg-[#131B2E] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              {isEn ? bs.en : bs.fa}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={customStampText}
                            onChange={(e) => setCustomStampText(e.target.value)}
                            placeholder={
                              isEn
                                ? 'Type note/box text to drop on sheet...'
                                : 'متن کادر دلخواه را بنویسید...'
                            }
                            className="flex-1 min-w-0 min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={handleAddCustomTextBox}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0F1E3D] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                          >
                            {isEn ? 'Insert Box' : 'درج کادر'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: TOUCH SIGNATURES, MOBILE VERIFY & REMOTE SIGN */}
                  {deskTab === 'sign' && (
                    <SignaturePad
                      partyOneRole={activeTemplate.partyOneRole}
                      partyTwoRole={activeTemplate.partyTwoRole}
                      onApplySignature={(party, url) => {
                        if (party === 'party1') setParty1Sig(url);
                        else setParty2Sig(url);
                        showToast(
                          isEn ? 'Signature placed onto the document.' : 'امضا با موفقیت روی سند درج شد.'
                        );
                      }}
                      party1Sig={party1Sig}
                      party2Sig={party2Sig}
                      onClearSavedSignature={(party) => {
                        if (party === 'party1') setParty1Sig('');
                        else setParty2Sig('');
                      }}
                      signaturesEnabled={signaturesEnabled}
                      onToggleSignaturesEnabled={setSignaturesEnabled}
                      trackingCode={trackingCode}
                      onGenerateRemoteLink={handleGenerateRemoteSigningLink}
                      mobileVerifiedParty1={mobileVerifiedParty1}
                      onChangeMobileParty1={setMobileVerifiedParty1}
                      mobileVerifiedParty2={mobileVerifiedParty2}
                      onChangeMobileParty2={setMobileVerifiedParty2}
                      onSyncRemoteMobile={(m) => setMobileVerifiedParty2(m)}
                    />
                  )}

                  {/* TAB 4: ULTRA GALLERY SEAL UPLOAD, RESIZE & ROTATE */}
                  {deskTab === 'gallery' && (
                    <div className="rounded-xl bg-violet-50/70 dark:bg-violet-950/25 border border-violet-200/80 dark:border-violet-800/70 p-3 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          <ImagePlus className="w-4 h-4 text-violet-600 dark:text-violet-300" />
                          <span>
                            {isEn
                              ? 'Insert Seal/Image from Gallery (Ultra)'
                              : 'درج مهر یا امضا از گالری (اولترا)'}
                          </span>
                        </span>
                        {!canUseTier('ultra') && (
                          <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        )}
                      </div>

                      {canUseTier('ultra') ? (
                        <label className="min-h-[44px] flex items-center justify-center gap-1.5 w-full rounded-lg border border-dashed border-violet-300 dark:border-violet-700 bg-white dark:bg-[#131B2E] px-3 py-2.5 text-xs font-bold text-violet-700 dark:text-violet-200 cursor-pointer hover:border-violet-500">
                          <ImagePlus className="w-4 h-4" />
                          <span>
                            {isEn
                              ? 'Upload PNG/JPG Stamp or Logo Layer'
                              : 'انتخاب تصویر مهر / امضای اسکن‌شده از گالری'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleGallerySealUpload}
                            className="sr-only"
                          />
                        </label>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            promptPlanCheckout(
                              'ultra',
                              'درج تصویر و مهر آماده از گالری',
                              'Custom Gallery Image Layer'
                            )
                          }
                          className="min-h-[44px] w-full rounded-lg border border-violet-300 dark:border-violet-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs font-bold text-violet-700 dark:text-violet-200 flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Crown className="w-4 h-4 text-amber-500" />
                          <span>
                            {isEn
                              ? 'Unlock Gallery Seal Upload with Ultra'
                              : 'فعال‌سازی با اشتراک اولترا'}
                          </span>
                        </button>
                      )}

                      {imageStamps.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {imageStamps.map((img) => (
                            <div
                              key={img.id}
                              className="space-y-2 text-[11px] bg-white dark:bg-[#131B2E] rounded-xl p-2.5 border border-slate-200 dark:border-slate-700"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-bold text-slate-700 dark:text-slate-200">
                                  {img.label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setImageStamps((prev) => prev.filter((item) => item.id !== img.id))
                                  }
                                  className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] text-slate-500">{isEn ? 'Size' : 'اندازه'}</span>
                                <input
                                  type="range"
                                  min={55}
                                  max={240}
                                  value={img.widthPx}
                                  onChange={(e) =>
                                    setImageStamps((prev) =>
                                      prev.map((item) =>
                                        item.id === img.id
                                          ? { ...item, widthPx: Number(e.target.value) }
                                          : item
                                      )
                                    )
                                  }
                                  className="w-28 accent-[#0F1E3D]"
                                />
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] text-slate-500">{isEn ? 'Rotate' : 'چرخش'}</span>
                                <input
                                  type="range"
                                  min={-180}
                                  max={180}
                                  value={img.rotation ?? 0}
                                  onChange={(e) =>
                                    setImageStamps((prev) =>
                                      prev.map((item) =>
                                        item.id === img.id
                                          ? { ...item, rotation: Number(e.target.value) }
                                          : item
                                      )
                                    )
                                  }
                                  className="w-28 accent-[#0F1E3D]"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    data-testid="studio-next-step-3"
                    className="btn-navy-tactile w-full text-white font-bold text-sm py-3.5 px-5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>{isEn ? 'Confirm & Next Step' : 'تایید و مرحله بعدی'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="w-full py-3 px-4 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <PrevArrow className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Previous: Edit Details' : 'مرحله قبلی: ویرایش اطلاعات'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 3: DISTRACTION-FREE FINAL SCREEN, ARCHIVE & EXPORTS
        ============================================================ */}
        {currentStep === 3 && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="no-print rounded-2xl liquid-glass-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/12 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-300 shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    {isEn ? `${customTitle} is ready` : `${customTitle} آماده دریافت است`}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {isEn ? `Tracking ID: ${trackingCode}` : `کد رهگیری: ${trackingCode}`} ·{' '}
                    {formatPaperSizeLabel(paperSize, orientation, customPaper, lang)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  className="px-3.5 py-2 rounded-xl border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-white dark:bg-[#0E1525] text-[#0F1E3D] dark:text-blue-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>{isEn ? 'Fullscreen' : 'پیش‌نمایش تمام‌صفحه'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleArchiveSave}
                  data-testid="save-archive-btn"
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
                >
                  <BookmarkCheck className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  <span>{isEn ? 'Save to Archive' : 'ذخیره در بایگانی'}</span>
                </button>
              </div>
            </div>

            {!unlocked && (
              <div className="no-print rounded-2xl liquid-glass-card p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-[#0F1E3D] dark:text-blue-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {isEn
                        ? 'Preview ready — unlock to export watermark-free files'
                        : 'نسخه پیش‌نمایش آماده است — برای خروجی بدون واترمارک سند را باز کنید'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {isEn
                        ? `Single document unlock (${activeTemplate.priceToman.toLocaleString('en-US')} Toman) or Pro/Ultra pass`
                        : `خرید تکی این سند (${activeTemplate.priceToman.toLocaleString('fa-IR')} تومان) یا اشتراک پرو/اولترا`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={promptUnlockCheckout}
                  className="btn-navy-tactile text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isEn ? 'Unlock & Export' : 'پرداخت و دریافت فایل نهایی'}
                </button>
              </div>
            )}

            <div className="rounded-3xl bg-slate-100/80 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 p-4 sm:p-7 min-w-0">
              <ScaledPaperFrame
                paperSize={paperSize}
                orientation={orientation}
                customPaper={customPaper}
              >
                <DocumentSheet
                  id="printable-document-sheet"
                  sheetRef={finalSheetRef}
                  template={activeTemplate}
                  documentTitle={customTitle}
                  trackingCode={trackingCode}
                  dateLabel={dateLabel}
                  tags={selectedTags}
                  siteTitle={settings.siteTitle}
                  logoUrl={effectiveLogo}
                  partyOneName={partyOneName}
                  partyOneId={partyOneId}
                  partyTwoName={partyTwoName}
                  partyTwoId={partyTwoId}
                  clauses={resolvedClauses}
                  party1Sig={party1Sig}
                  party2Sig={party2Sig}
                  party1SigLabel={party1SigLabel}
                  party2SigLabel={party2SigLabel}
                  mobileVerifiedParty1={mobileVerifiedParty1}
                  mobileVerifiedParty2={mobileVerifiedParty2}
                  signaturesEnabled={signaturesEnabled}
                  letterheadStyle={letterheadStyle}
                  smartHeaderPreset={smartHeaderPreset}
                  smartFramePreset={smartFramePreset}
                  watermarkConfig={watermarkConfig}
                  lineLayers={lineLayers}
                  extraSignatureBoxes={extraSignatureBoxes}
                  qrVerificationEnabled={qrVerificationEnabled}
                  paperSize={paperSize}
                  orientation={orientation}
                  customPaper={customPaper}
                  editable={false}
                  unlocked={unlocked}
                  grayscale={printColorMode === 'bw'}
                  showStampBadge={showStampBadge}
                  stampPos={stampPos}
                  tagsPos={tagsPos}
                  customStampText={customStampText}
                  customStampPos={customStampPos}
                  stampLayers={stampLayers}
                  imageStamps={imageStamps}
                  showPartiesBox={showPartiesBox}
                  showExtraWitnessBlock={showExtraWitnessBlock}
                  extraWitnessLabel={extraWitnessLabel}
                />
              </ScaledPaperFrame>
            </div>

            <div className="no-print rounded-2xl liquid-glass-card p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {isEn ? 'Color Mode (PNG/PDF/Print):' : 'حالت رنگ (تصویر / PDF / چاپ):'}
                  </span>
                  <div className="flex items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setPrintColorMode('color')}
                      className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                        printColorMode === 'color'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'Color' : 'رنگی'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintColorMode('bw')}
                      data-testid="print-mode-bw"
                      className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                        printColorMode === 'bw'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'B&W' : 'سیاه‌وسفید'}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0F1E3D] dark:hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <PrevArrow className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Back to Desk Editor' : 'مرحله قبلی: بازگشت به میز کار'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handleSaveGallery}
                  data-testid="contract-export-png-btn"
                  className="btn-navy-tactile text-white py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65"
                >
                  {isExporting === 'png' ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <ImageDown className="w-5 h-5" />
                  )}
                  <span>
                    {isExporting === 'png'
                      ? isEn
                        ? 'Preparing file...'
                        : 'در حال آماده‌سازی فایل...'
                      : isEn
                        ? 'Save PNG to Gallery'
                        : 'ذخیره PNG در گالری'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="py-3.5 px-4 rounded-2xl font-bold text-sm border-2 border-[#0F1E3D] dark:border-blue-400 text-[#0F1E3D] dark:text-white bg-white dark:bg-[#0E1525] hover:bg-[#0F1E3D]/5 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-5 h-5" />
                  <span>{isEn ? 'Copy Document Link' : 'اشتراک‌گذاری'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handleSaveJpg}
                  data-testid="contract-export-jpg-btn"
                  className="min-h-[44px] py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isExporting === 'jpg' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                  ) : (
                    <ImageDown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  )}
                  <span>
                    {isExporting === 'jpg'
                      ? isEn
                        ? 'Preparing file...'
                        : 'در حال آماده‌سازی فایل...'
                      : isEn
                        ? 'Save JPG'
                        : 'ذخیره تصویر JPG'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handlePdf}
                  data-testid="contract-export-pdf-btn"
                  className="min-h-[44px] py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isExporting === 'pdf' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#0F1E3D] dark:text-blue-300" />
                  ) : (
                    <Download className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  )}
                  <span>
                    {isExporting === 'pdf'
                      ? isEn
                        ? 'Preparing file...'
                        : 'در حال آماده‌سازی فایل...'
                      : isEn
                        ? 'Download PDF'
                        : 'دانلود PDF'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handleDocx}
                  data-testid="contract-export-docx-btn"
                  className="min-h-[44px] py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isExporting === 'docx' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#0F1E3D] dark:text-blue-300" />
                  ) : (
                    <FileText className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  )}
                  <span>
                    {isExporting === 'docx'
                      ? isEn
                        ? 'Preparing file...'
                        : 'در حال آماده‌سازی فایل...'
                      : isEn
                        ? 'Download Word (.docx)'
                        : 'دانلود Word (.docx)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenPrintSettings}
                  data-testid="open-print-settings-btn"
                  className="min-h-[44px] py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  <span>{isEn ? 'Print with Printer' : 'چاپ با پرینتر'}</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center leading-relaxed pt-1">
                {isEn
                  ? 'Windows Tip: If Microsoft Word shows a Protected View security prompt, right-click the file and select Unblock (or click Enable Editing).'
                  : 'نکته ویندوز: در صورت نمایش پیام امنیتی Word، روی فایل راست‌کلیک کرده و گزینه Unblock (یا Enable Editing) را بزنید.'}
              </p>
            </div>
          </div>
        )}
      </div>

      <FullscreenPreviewModal
        isOpen={isFullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        template={activeTemplate}
        documentTitle={customTitle}
        trackingCode={trackingCode}
        dateLabel={dateLabel}
        tags={selectedTags}
        siteTitle={settings.siteTitle}
        logoUrl={effectiveLogo}
        partyOneName={partyOneName}
        partyOneId={partyOneId}
        partyTwoName={partyTwoName}
        partyTwoId={partyTwoId}
        clauses={resolvedClauses}
        party1Sig={party1Sig}
        party2Sig={party2Sig}
        party1SigLabel={party1SigLabel}
        party2SigLabel={party2SigLabel}
        mobileVerifiedParty1={mobileVerifiedParty1}
        mobileVerifiedParty2={mobileVerifiedParty2}
        signaturesEnabled={signaturesEnabled}
        letterheadStyle={letterheadStyle}
        smartHeaderPreset={smartHeaderPreset}
        smartFramePreset={smartFramePreset}
        watermarkConfig={watermarkConfig}
        lineLayers={lineLayers}
        extraSignatureBoxes={extraSignatureBoxes}
        qrVerificationEnabled={qrVerificationEnabled}
        paperSize={paperSize}
        orientation={orientation}
        customPaper={customPaper}
        unlocked={currentStep === 3 ? unlocked : true}
        grayscale={currentStep === 3 && printColorMode === 'bw'}
        showStampBadge={showStampBadge}
        stampPos={stampPos}
        tagsPos={tagsPos}
        customStampText={customStampText}
        customStampPos={customStampPos}
        stampLayers={stampLayers}
        imageStamps={imageStamps}
        showPartiesBox={showPartiesBox}
        showExtraWitnessBlock={showExtraWitnessBlock}
        extraWitnessLabel={extraWitnessLabel}
      />
    </section>
  );
};
