import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Crown,
  Download,
  FileCheck2,
  FileText,
  ImageDown,
  ImagePlus,
  Lock,
  Maximize2,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Share2,
  Sparkles,
  Stamp,
  Trash2,
} from 'lucide-react';
import { AVAILABLE_HEADER_TAGS, DESKOPLUS_LOGO_URL } from '../data/defaultData';
import { STAMP_PRESETS } from '../data/stampsData';
import { localizeTag, localizeTemplate } from '../data/translations';
import { handleSheenMouseMove, useSanadino } from '../context/SanadinoContext';
import {
  ContractCategory,
  CustomPaperDimensions,
  ImageStampLayer,
  LanguageMode,
  LetterheadStyle,
  PaperOrientation,
  PaperSize,
  PrintPortalDocumentState,
  SheetPos,
  StampInkColor,
  StampLayer,
  StampPreset,
  StampTier,
} from '../types/sanadino';
import {
  downloadContractAsDocx,
  downloadElementAsPdf,
  downloadElementAsPng,
  shareElementAsImage,
} from '../utils/exporters';
import {
  formatLocaleDigits,
  formatNumberWithCommas,
  numberToEnglishWords,
  numberToPersianWords,
  toPersianDigits,
} from '../utils/numberToPersianWords';
import { clampCustomDimensionMm, formatPaperSizeLabel } from '../utils/paperSizes';
import {
  encodeRemoteSignPayload,
  readLocalRemoteSignaturePayload,
} from '../utils/remoteSign';
import { DocumentSheet } from './DocumentSheet';
import { FullscreenPreviewModal } from './FullscreenPreviewModal';
import { ScaledPaperFrame } from './ScaledPaperFrame';
import { SignaturePad } from './SignaturePad';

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
    loadedDraft,
    clearLoadedDraft,
    openPrintModalWithDoc,
    setPrintPortalState,
    showToast,
    settings,
  } = useSanadino();

  const isEn = lang === 'en';
  const studioTopRef = useRef<HTMLElement | null>(null);
  const finalSheetRef = useRef<HTMLDivElement | null>(null);
  const hydratingDraftRef = useRef(false);

  const [currentStep, setCurrentStep] = useState<StudioStep>(1);
  const [categoryFilter, setCategoryFilter] = useState<'all' | ContractCategory>('all');
  const [templateSearch, setTemplateSearch] = useState<string>('');

  const rawActiveTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) ?? templates[0],
    [templates, selectedTemplateId]
  );

  const activeTemplate = useMemo(
    () => localizeTemplate(rawActiveTemplate, lang),
    [rawActiveTemplate, lang]
  );

  // Document Data State
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [customTitle, setCustomTitle] = useState<string>(activeTemplate.title);
  const [customClauses, setCustomClauses] = useState<string[]>([]);
  const [newClauseText, setNewClauseText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(rawActiveTemplate.defaultTags);
  const [trackingCode, setTrackingCode] = useState<string>(() => generateTrackingCode(lang));
  const [dateLabel, setDateLabel] = useState<string>(() =>
    lang === 'en' ? '2026/04/14' : '۱۴۰۵/۰۱/۲۵'
  );
  const [businessLogoUrl, setBusinessLogoUrl] = useState<string>('');
  const [party1Sig, setParty1Sig] = useState<string>('');
  const [party2Sig, setParty2Sig] = useState<string>('');
  // Drawn digital signature MUST be OFF by default
  const [signaturesEnabled, setSignaturesEnabled] = useState<boolean>(false);
  const [party1SigLabel, setParty1SigLabel] = useState<string>('');
  const [party2SigLabel, setParty2SigLabel] = useState<string>('');
  const [mobileVerifiedParty1, setMobileVerifiedParty1] = useState<string>('');
  const [mobileVerifiedParty2, setMobileVerifiedParty2] = useState<string>('');

  // Letterhead, Free-Drag & Tiered Stamps State
  const [letterheadStyle, setLetterheadStyle] = useState<LetterheadStyle>('classic');
  const [stampPos, setStampPos] = useState<SheetPos>({ x: 50, y: 74 });
  const [showStampBadge, setShowStampBadge] = useState<boolean>(true);
  const [tagsPos, setTagsPos] = useState<SheetPos | undefined>(undefined);
  const [customStampText, setCustomStampText] = useState<string>('');
  const [customStampPos, setCustomStampPos] = useState<SheetPos>({ x: 76, y: 74 });
  const [stampLayers, setStampLayers] = useState<StampLayer[]>([]);
  const [imageStamps, setImageStamps] = useState<ImageStampLayer[]>([]);
  const [stampSearch, setStampSearch] = useState<string>('');
  const [stampTierFilter, setStampTierFilter] = useState<'all' | StampTier>('all');
  const [customStampInk, setCustomStampInk] = useState<StampInkColor>('crimson');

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

  // Sync template fields when activeTemplate changes (unless hydrating an archived draft)
  useEffect(() => {
    if (hydratingDraftRef.current) {
      hydratingDraftRef.current = false;
      return;
    }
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

  // Hydrate archived draft when opened from ArchivePage or AuthOtpModal
  useEffect(() => {
    if (!loadedDraft) return;
    hydratingDraftRef.current = true;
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

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    return localizedTemplates.filter((t) => {
      const catOk = categoryFilter === 'all' || t.category === categoryFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.partyOneRole.toLowerCase().includes(q) ||
        t.partyTwoRole.toLowerCase().includes(q)
      );
    });
  }, [localizedTemplates, categoryFilter, templateSearch]);

  const filteredStamps = useMemo(() => {
    const q = stampSearch.trim().toLowerCase();
    return STAMP_PRESETS.filter((st) => {
      if (stampTierFilter !== 'all' && st.tier !== stampTierFilter) return false;
      if (!q) return true;
      return st.labelFa.toLowerCase().includes(q) || st.labelEn.toLowerCase().includes(q);
    });
  }, [stampSearch, stampTierFilter]);

  const unlocked = isTemplateUnlocked(activeTemplate.id);
  const partyOneName = fieldValues.party1Name || activeTemplate.partyOneRole;
  const partyOneId = fieldValues.party1Id || '—';
  const partyTwoName = fieldValues.party2Name || activeTemplate.partyTwoRole;
  const partyTwoId = fieldValues.party2Id || '—';

  const effectiveLogo = businessLogoUrl || settings.logoDataUrl || DESKOPLUS_LOGO_URL;
  const displayBrand = isEn && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;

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
    ]
  );

  // Sync printPortalState passively so native Print menu works seamlessly
  useEffect(() => {
    setPrintPortalState((prev) => ({
      ...buildPrintPortalDoc(),
      copies: prev?.copies ?? 1,
    }));
  }, [buildPrintPortalDoc, setPrintPortalState]);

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
          ? `This stamp requires the ${targetTier.toUpperCase()} subscription.`
          : `این مهر ویژه اشتراک ${targetTier === 'ultra' ? 'اولترا' : 'پرو'} است.`
      );
      promptPlanCheckout(targetTier, preset.labelFa, preset.labelEn);
      return;
    }

    const offsetIdx = stampLayers.length % 5;
    const nextLayer: StampLayer = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: preset.labelFa,
      labelEn: preset.labelEn,
      inkColor: preset.inkColor,
      tier: preset.tier,
      shape: preset.shape,
      x: 24 + (offsetIdx % 3) * 26,
      y: 64 - Math.floor(stampLayers.length / 3) * 8,
      stampKind: 'stamp',
    };
    setStampLayers((prev) => [...prev, nextLayer]);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }
    showToast(
      isEn
        ? `"${preset.labelEn}" added — drag anywhere on the sheet.`
        : `مهر «${preset.labelFa}» روی برگه قرار گرفت؛ می‌توانید آن را جابجا کنید.`
    );
  };

  const handleAddUltraCustomTextStamp = () => {
    const trimmed = customStampText.trim();
    if (!trimmed) return;
    if (!canUseTier('ultra')) {
      showToast(
        isEn
          ? 'Custom colored text stamps are included in the Ultra plan.'
          : 'درج مهر متنی اختصاصی با رنگ جوهر دلخواه مخصوص پلن اولترا است.'
      );
      promptPlanCheckout('ultra', 'مهر متنی اختصاصی با رنگ دلخواه', 'Custom Colored Text Stamp');
      return;
    }
    const nextLayer: StampLayer = {
      id: `txt-${Date.now()}`,
      label: trimmed,
      labelEn: trimmed,
      inkColor: customStampInk,
      tier: 'ultra',
      shape: 'double',
      x: 72,
      y: 70,
      stampKind: 'text',
    };
    setStampLayers((prev) => [...prev, nextLayer]);
    setCustomStampText('');
    showToast(
      isEn ? 'Custom text stamp added to document.' : 'مهر متنی دلخواه با رنگ انتخابی روی سند درج شد.'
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
      if (typeof reader.result === 'string') {
        const newImg: ImageStampLayer = {
          id: `img-${Date.now()}`,
          dataUrl: reader.result,
          label: file.name.replace(/\.[^.]+$/, '') || 'Gallery Seal',
          x: 24,
          y: 72,
          widthPx: 112,
        };
        setImageStamps((prev) => [...prev, newImg]);
        showToast(
          isEn
            ? 'Gallery image placed on sheet — drag or resize freely.'
            : 'تصویر مهر از گالری روی سند قرار گرفت؛ می‌توانید آن را بکشید یا تغییر اندازه دهید.'
        );
      }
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

  const getCategoryIconAndTint = (cat: ContractCategory) => {
    if (cat === 'legal') {
      return {
        Icon: Scale,
        tint: 'bg-blue-500/12 text-blue-600 dark:text-sky-300 border-blue-200/70 dark:border-blue-800/60',
      };
    }
    if (cat === 'business') {
      return {
        Icon: Briefcase,
        tint: 'bg-violet-500/12 text-violet-600 dark:text-violet-300 border-violet-200/70 dark:border-violet-800/60',
      };
    }
    return {
      Icon: Building2,
      tint: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/60',
    };
  };

  const handleSaveGallery = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    if (!finalSheetRef.current) return;
    setIsExporting('png');
    try {
      await downloadElementAsPng(
        finalSheetRef.current,
        `deskoplus-${trackingCode}-${activeTemplate.id}.png`,
        printColorMode === 'bw'
      );
      showToast(
        isEn
          ? 'High-resolution document image saved.'
          : 'تصویر باکیفیت سند در گالری / دستگاه ذخیره شد.'
      );
    } catch {
      showToast(
        isEn ? 'Could not generate image; please retry.' : 'خطا در تولید تصویر؛ لطفاً مجدد تلاش کنید.'
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handleShare = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    if (!finalSheetRef.current) return;
    setIsExporting('share');
    try {
      const mode = await shareElementAsImage(
        finalSheetRef.current,
        customTitle,
        isEn
          ? `Prepared on ${displayBrand} — Tracking ID: ${trackingCode}`
          : `سند تنظیم‌شده در سامانه ${displayBrand} - کد رهگیری: ${trackingCode}`
      );
      showToast(
        mode === 'shared'
          ? isEn
            ? 'Share sheet opened.'
            : 'پنجره اشتراک‌گذاری با موفقیت باز شد.'
          : isEn
            ? 'Document image downloaded and details copied.'
            : 'فایل تصویر سند دانلود و مشخصات در حافظه کپی شد.'
      );
    } catch {
      showToast(
        isEn
          ? 'Direct sharing is unavailable in this browser.'
          : 'امکان اشتراک‌گذاری مستقیم در این مرورگر فعال نشد.'
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handlePdf = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    if (!finalSheetRef.current) return;
    setIsExporting('pdf');
    try {
      await downloadElementAsPdf(
        finalSheetRef.current,
        `deskoplus-${trackingCode}-${activeTemplate.id}.pdf`,
        paperSize,
        orientation,
        customPaper,
        printColorMode === 'bw'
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
        logoUrl: effectiveLogo,
        party1SigUrl: party1Sig,
        party2SigUrl: party2Sig,
        galleryImages: imageStamps.map((img) => ({
          dataUrl: img.dataUrl,
          label: img.label,
          widthPx: img.widthPx,
          x: img.x,
          y: img.y,
        })),
        stampLabels: allStampLabels,
        signaturesEnabled,
        showStampBadge,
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
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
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
                          ? 'Search 27+ templates...'
                          : 'جستجو در بین ۲۷ قالب قرارداد...'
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
                          { id: 'legal', label: 'Legal & Property' },
                          { id: 'business', label: 'Business' },
                          { id: 'admin', label: 'Admin & Finance' },
                        ]
                      : [
                          { id: 'all', label: 'همه اسناد' },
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
                        onClick={() => setCategoryFilter(tab.id as 'all' | ContractCategory)}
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

              {/* Searchable Gallery Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-h-[420px] overflow-y-auto pe-1">
                {filteredTemplates.map((tpl) => {
                  const { Icon, tint } = getCategoryIconAndTint(tpl.category);
                  const active = tpl.id === activeTemplate.id;
                  const tplUnlocked = isTemplateUnlocked(tpl.id);
                  const previewStyle = tpl.previewStyle ?? 'classic';
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onMouseMove={handleSheenMouseMove}
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`sheen-card ${isEn ? 'text-left' : 'text-right'} p-3.5 rounded-2xl transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                        active
                          ? 'border-2 border-[#0F1E3D] dark:border-blue-400 bg-white dark:bg-[#182238] shadow-sm'
                          : 'bg-[#F8FAFC]/80 dark:bg-[#0E1525] border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                            active ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]' : tint
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        {/* Miniature Visual Letterhead Preview Strip */}
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-8 h-6 rounded border bg-white dark:bg-[#131B2E] p-0.5 flex flex-col justify-between shrink-0 ${
                              previewStyle === 'modern'
                                ? 'border-[#0F1E3D]'
                                : previewStyle === 'classic'
                                  ? 'border-double border-[#0F1E3D]/60'
                                  : 'border-slate-300'
                            }`}
                            title={previewStyle}
                          >
                            <span
                              className={`block h-1.5 rounded-xs ${
                                previewStyle === 'modern'
                                  ? 'bg-[#0F1E3D]'
                                  : previewStyle === 'bilingual'
                                    ? 'bg-sky-600'
                                    : 'bg-slate-300'
                              }`}
                            />
                            <span className="block h-0.5 w-4/5 bg-slate-200 dark:bg-slate-600" />
                            <span className="block h-0.5 w-3/5 bg-slate-200 dark:bg-slate-600" />
                          </span>

                          <span
                            className={`text-[10px] font-bold tabular-nums px-2 py-0.5 rounded-md ${
                              tpl.isFree || tpl.priceToman === 0
                                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                : tplUnlocked
                                  ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
                                  : tpl.tier === 'ultra'
                                    ? 'bg-violet-500/12 text-violet-700 dark:text-violet-300'
                                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {tpl.isFree || tpl.priceToman === 0
                              ? isEn
                                ? 'Free'
                                : 'رایگان'
                              : tplUnlocked
                                ? isEn
                                  ? 'Unlocked'
                                  : 'فعال'
                                : isEn
                                  ? `${tpl.priceToman.toLocaleString('en-US')} T`
                                  : `${tpl.priceToman.toLocaleString('fa-IR')} ت`}
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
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

              {filteredTemplates.length === 0 && (
                <div className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                  {isEn
                    ? 'No matching template found. Try clearing your search query.'
                    : 'قالبی با این عنوان یافت نشد. عبارت جستجو را تغییر دهید.'}
                </div>
              )}
            </div>

            {/* Clean Focused Liquid Glass Form Card */}
            <div className="rounded-3xl liquid-glass-card p-5 sm:p-7 space-y-6">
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

              {/* Optional Extras Row: Logo Thumbnail Upload, Header Tags, Custom Clause */}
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
              <div className="lg:col-span-8 space-y-3">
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
                  className={`rounded-3xl p-3 sm:p-6 border transition-colors ${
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
                    />
                  </ScaledPaperFrame>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-2xl liquid-glass-card p-4 space-y-4">
                  {/* Tracking Code & Digital Seal */}
                  <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                      {isEn ? `Tracking ID: ${trackingCode}` : `کد رهگیری: ${trackingCode}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTrackingCode(generateTrackingCode(lang))}
                      aria-label={isEn ? 'Generate new tracking ID' : 'تولید کد رهگیری جدید'}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0F1E3D] flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{isEn ? 'New ID' : 'کد جدید'}</span>
                    </button>
                  </div>

                  {/* Verification Stamp Toggle */}
                  <div className="space-y-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <label className="flex items-start justify-between gap-3 cursor-pointer">
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                          {isEn ? 'Digital Verification Seal' : 'مهر تایید دیجیتال روی برگه'}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                          {isEn
                            ? 'Adds a draggable DeskoPlus tracking badge proving document issue integrity.'
                            : 'نشان تاییدشده و کد رهگیری قابل جابجایی برای اصالت و یکپارچگی سند'}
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
                        className="text-[11px] font-semibold text-[#0F1E3D] dark:text-blue-300 inline-flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <AlignCenter className="w-3 h-3" />
                        <span>{isEn ? 'Center seal horizontally' : 'تراز خودکار وسط برگه'}</span>
                      </button>
                    )}
                  </div>

                  {/* 30+ Tiered Stamps & Gallery Image Seal Drawer */}
                  <div className="space-y-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0F1E3D] dark:text-white flex items-center gap-1.5">
                        <Stamp className="w-4 h-4 text-rose-600" />
                        <span>
                          {isEn ? 'Ready Stamps & Seals (30+)' : 'برچسب‌ها و مهرهای آماده (۳۰+ مهر)'}
                        </span>
                      </span>
                      {stampLayers.length + imageStamps.length > 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/12 text-sky-700 dark:text-sky-300 tabular-nums">
                          {formatLocaleDigits(stampLayers.length + imageStamps.length, lang)}{' '}
                          {isEn ? 'active' : 'فعال'}
                        </span>
                      )}
                    </div>

                    {/* Search & Tier Tabs */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
                      <input
                        type="search"
                        value={stampSearch}
                        onChange={(e) => setStampSearch(e.target.value)}
                        placeholder={isEn ? 'Search stamps...' : 'جستجو در مهرها...'}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] ps-8 pe-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 text-[11px] font-bold">
                      {(
                        [
                          { id: 'all', labelFa: 'همه', labelEn: 'All' },
                          { id: 'free', labelFa: 'رایگان', labelEn: 'Free' },
                          { id: 'pro', labelFa: 'پرو', labelEn: 'Pro' },
                          { id: 'ultra', labelFa: 'اولترا', labelEn: 'Ultra' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStampTierFilter(tab.id)}
                          className={`py-1 rounded-lg transition-colors cursor-pointer ${
                            stampTierFilter === tab.id
                              ? 'bg-[#0F1E3D] text-white'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isEn ? tab.labelEn : tab.labelFa}
                        </button>
                      ))}
                    </div>

                    {/* Click-to-Insert Preset Stamps Grid */}
                    <div className="max-h-44 overflow-y-auto space-y-1.5 pe-1">
                      {filteredStamps.map((st) => {
                        const allowed = canUseTier(st.tier);
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleInsertPresetStamp(st)}
                            className={`w-full px-2.5 py-2 rounded-xl border text-[11px] font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              allowed
                                ? 'bg-white dark:bg-[#0E1525] border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D] text-slate-800 dark:text-slate-100'
                                : 'bg-slate-100/70 dark:bg-[#0E1525]/60 border-slate-200/70 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor:
                                    INK_SWATCHES.find((sw) => sw.id === st.inkColor)?.hex ||
                                    '#0F1E3D',
                                }}
                              />
                              <span className="truncate">{isEn ? st.labelEn : st.labelFa}</span>
                            </span>
                            <span className="flex items-center gap-1 shrink-0 text-[10px]">
                              {!allowed && <Lock className="w-3 h-3 text-amber-500" />}
                              <span
                                className={
                                  st.tier === 'free'
                                    ? 'text-emerald-600 dark:text-emerald-300'
                                    : st.tier === 'pro'
                                      ? 'text-sky-600 dark:text-sky-300'
                                      : 'text-violet-600 dark:text-violet-300'
                                }
                              >
                                {st.tier === 'free'
                                  ? isEn
                                    ? 'Free'
                                    : 'رایگان'
                                  : st.tier === 'pro'
                                    ? isEn
                                      ? 'Pro'
                                      : 'پرو'
                                    : isEn
                                      ? 'Ultra'
                                      : 'اولترا'}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Ultra Custom Text Stamp with Ink Color Swatches */}
                    <div className="rounded-xl bg-slate-50/90 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className="text-slate-800 dark:text-slate-100 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                          <span>
                            {isEn ? 'Custom Editable Stamp (Ultra)' : 'مهر متنی دلخواه با رنگ جوهر (اولترا)'}
                          </span>
                        </span>
                        {!canUseTier('ultra') && (
                          <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={customStampText}
                          onChange={(e) => setCustomStampText(e.target.value)}
                          placeholder={
                            isEn ? 'e.g. FINAL COPY / PAID' : 'مثلاً: نسخه کارفرما / محرمانه'
                          }
                          className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddUltraCustomTextStamp}
                          className="px-3 py-1.5 rounded-lg bg-[#0F1E3D] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                        >
                          {isEn ? 'Add' : 'درج'}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {isEn ? 'Ink Color:' : 'رنگ جوهر مهر:'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {INK_SWATCHES.map((sw) => (
                            <button
                              key={sw.id}
                              type="button"
                              onClick={() => setCustomStampInk(sw.id)}
                              title={isEn ? sw.labelEn : sw.labelFa}
                              style={{ backgroundColor: sw.hex }}
                              className={`w-5 h-5 rounded-md border-2 cursor-pointer transition-transform ${
                                customStampInk === sw.id
                                  ? 'border-sky-400 scale-110'
                                  : 'border-white/50 opacity-75'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Ultra Gallery Image / Seal Layer */}
                    <div className="rounded-xl bg-violet-50/70 dark:bg-violet-950/25 border border-violet-200/80 dark:border-violet-800/70 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          <ImagePlus className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300" />
                          <span>
                            {isEn
                              ? 'Insert Seal/Image from Gallery (Ultra)'
                              : 'درج مهر یا تصویر آماده از گالری (اولترا)'}
                          </span>
                        </span>
                        {!canUseTier('ultra') && (
                          <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        )}
                      </div>

                      {canUseTier('ultra') ? (
                        <label className="flex items-center justify-center gap-1.5 w-full rounded-lg border border-dashed border-violet-300 dark:border-violet-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-[11px] font-bold text-violet-700 dark:text-violet-200 cursor-pointer hover:border-violet-500">
                          <ImagePlus className="w-3.5 h-3.5" />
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
                          className="w-full rounded-lg border border-violet-300 dark:border-violet-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-[11px] font-bold text-violet-700 dark:text-violet-200 flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Crown className="w-3.5 h-3.5 text-amber-500" />
                          <span>
                            {isEn
                              ? 'Unlock Gallery Seal Upload with Ultra'
                              : 'فعال‌سازی با اشتراک اولترا'}
                          </span>
                        </button>
                      )}

                      {imageStamps.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {imageStamps.map((img) => (
                            <div
                              key={img.id}
                              className="flex items-center justify-between gap-2 text-[11px] bg-white dark:bg-[#131B2E] rounded-lg px-2 py-1 border border-slate-200 dark:border-slate-700"
                            >
                              <span className="truncate text-slate-700 dark:text-slate-200">
                                {img.label}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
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
                                  className="w-16 accent-[#0F1E3D]"
                                />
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
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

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

            <div className="rounded-3xl bg-slate-100/80 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 p-4 sm:p-7">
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
                  className="btn-navy-tactile text-white py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ImageDown className="w-5 h-5" />
                  <span>
                    {isExporting === 'png'
                      ? isEn
                        ? 'Preparing PNG...'
                        : 'در حال آماده‌سازی...'
                      : isEn
                        ? 'Save PNG to Gallery'
                        : 'ذخیره در گالری'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handleShare}
                  className="py-3.5 px-4 rounded-2xl font-bold text-sm border-2 border-[#0F1E3D] dark:border-blue-400 text-[#0F1E3D] dark:text-white bg-white dark:bg-[#0E1525] hover:bg-[#0F1E3D]/5 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-5 h-5" />
                  <span>
                    {isExporting === 'share'
                      ? isEn
                        ? 'Sharing...'
                        : 'در حال اشتراک...'
                      : isEn
                        ? 'Share Document'
                        : 'اشتراک‌گذاری'}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handlePdf}
                  className="py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  <span>
                    {isExporting === 'pdf'
                      ? isEn
                        ? 'Building PDF...'
                        : 'در حال ساخت PDF...'
                      : isEn
                        ? 'Download PDF'
                        : 'دانلود PDF'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handleDocx}
                  className="py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  <span>
                    {isExporting === 'docx'
                      ? isEn
                        ? 'Building Word...'
                        : 'در حال ساخت Word...'
                      : isEn
                        ? 'Download Word (.docx)'
                        : 'دانلود Word (.docx)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenPrintSettings}
                  data-testid="open-print-settings-btn"
                  className="py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  <span>{isEn ? 'Print with Printer' : 'چاپ با پرینتر'}</span>
                </button>
              </div>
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
      />
    </section>
  );
};
