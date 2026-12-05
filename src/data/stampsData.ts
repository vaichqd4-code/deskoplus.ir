import { LineStyle, StampPreset } from '../types/sanadino';

/**
 * Curated 5 sharp, realistic rubber-ink stamps (quality over quantity),
 * 6 practical financial/legal stickers, 4 editable boxed text labels,
 * and 2 line divider presets. Users can recolor any ink stamp using the
 * preset ink swatches OR the full custom Color Wheel.
 */
export const STAMP_PRESETS: StampPreset[] = [
  {
    id: 'ink-approved',
    labelFa: 'تأیید شد',
    labelEn: 'APPROVED',
    tier: 'free',
    inkColor: 'emerald',
    shape: 'verified-ring',
    stampKind: 'stamp',
  },
  {
    id: 'ink-paid',
    labelFa: 'پرداخت شد',
    labelEn: 'PAID IN FULL',
    tier: 'free',
    inkColor: 'navy',
    shape: 'settled-ribbon',
    stampKind: 'stamp',
  },
  {
    id: 'ink-original',
    labelFa: 'نسخه اصلی',
    labelEn: 'ORIGINAL COPY',
    tier: 'free',
    inkColor: 'navy',
    shape: 'truecopy-box',
    stampKind: 'stamp',
  },
  {
    id: 'ink-confidential',
    labelFa: 'محرمانه',
    labelEn: 'CONFIDENTIAL',
    tier: 'pro',
    inkColor: 'crimson',
    shape: 'urgent-rect',
    stampKind: 'stamp',
  },
  {
    id: 'ink-truecopy',
    labelFa: 'مطابق با اصل',
    labelEn: 'CERTIFIED TRUE COPY',
    tier: 'pro',
    inkColor: 'gold',
    shape: 'gold-rosette',
    stampKind: 'stamp',
  },
];

export const STICKER_PRESETS: StampPreset[] = [
  {
    id: 'sticker-handshake',
    labelFa: 'توافق طرفین',
    labelEn: 'Mutual Deal',
    tier: 'free',
    inkColor: 'navy',
    shape: 'sticker-badge',
    stampKind: 'sticker',
    stickerKey: 'handshake',
  },
  {
    id: 'sticker-shield',
    labelFa: 'سند معتبر',
    labelEn: 'Verified Shield',
    tier: 'free',
    inkColor: 'emerald',
    shape: 'sticker-badge',
    stampKind: 'sticker',
    stickerKey: 'verified_shield',
  },
  {
    id: 'sticker-coins',
    labelFa: 'تسویه مالی',
    labelEn: 'Financial Settled',
    tier: 'free',
    inkColor: 'gold',
    shape: 'sticker-badge',
    stampKind: 'sticker',
    stickerKey: 'coins',
  },
  {
    id: 'sticker-scales',
    labelFa: 'ترازوی عدالت',
    labelEn: 'Legal Balance',
    tier: 'pro',
    inkColor: 'navy',
    shape: 'sticker-badge',
    stampKind: 'sticker',
    stickerKey: 'scales',
  },
  {
    id: 'sticker-invoice',
    labelFa: 'فاکتور رسمی',
    labelEn: 'Invoice Check',
    tier: 'pro',
    inkColor: 'emerald',
    shape: 'sticker-badge',
    stampKind: 'sticker',
    stickerKey: 'invoice_check',
  },
  {
    id: 'sticker-briefcase',
    labelFa: 'پروژه فریلنسری',
    labelEn: 'Freelance Project',
    tier: 'free',
    inkColor: 'navy',
    shape: 'sticker-badge',
    stampKind: 'sticker',
    stickerKey: 'briefcase',
  },
];

export const EDITABLE_BOX_PRESETS: StampPreset[] = [
  {
    id: 'editbox-note',
    labelFa: 'تبصره: کلیه تعهدات این صفحه به رویت و تأیید طرفین رسید.',
    labelEn: 'Note: All covenants on this page have been reviewed and confirmed.',
    tier: 'free',
    inkColor: 'navy',
    shape: 'box-note',
    stampKind: 'text',
    borderStyle: 'double-formal',
  },
  {
    id: 'editbox-witness',
    labelFa: 'امضا، مهر و اثر انگشت شاهد / ضامن:\nنام: ....................  کد ملی: ...............',
    labelEn: 'Witness / Guarantor Seal & Signature:\nName: .................  ID: ............',
    tier: 'free',
    inkColor: 'navy',
    shape: 'box-witness',
    stampKind: 'text',
    borderStyle: 'solid-navy',
  },
  {
    id: 'editbox-attachment',
    labelFa: 'پیوست شماره ۱ · مدارک تحویل شد',
    labelEn: 'Attachment #1 · Supporting Docs Attached',
    tier: 'free',
    inkColor: 'gold',
    shape: 'box-attachment',
    stampKind: 'text',
    borderStyle: 'dashed-gold',
  },
  {
    id: 'editbox-cheque',
    labelFa: 'خلاصه مبلغ / چک صیادی ثبت‌شده:\nشماره صیادی: ....................',
    labelEn: 'Cheque / Payment Summary:\nSayadi / Ref No.: ................',
    tier: 'free',
    inkColor: 'emerald',
    shape: 'box-cheque',
    stampKind: 'text',
    borderStyle: 'solid-navy',
  },
];

export interface LineDividerPreset {
  id: string;
  style: LineStyle;
  labelFa: string;
  labelEn: string;
  defaultColor: string;
}

export const LINE_PRESETS: LineDividerPreset[] = [
  {
    id: 'line-solid',
    style: 'solid',
    labelFa: 'خط صاف جداکننده',
    labelEn: 'Solid Divider Line',
    defaultColor: '#0F1E3D',
  },
  {
    id: 'line-dashed',
    style: 'dashed',
    labelFa: 'خط‌چین راهنما / برش',
    labelEn: 'Dashed Cut / Guide Line',
    defaultColor: '#475569',
  },
];
