import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  PageOrientation,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  CustomPaperDimensions,
  LanguageMode,
  PaperOrientation,
  PaperSize,
} from '../types/sanadino';
import { normalizeDigits } from './numberToPersianWords';
import { getEffectivePaperDimensionsMm, mmToTwips } from './paperSizes';

export function sanitizeXmlText(input: string): string {
  // Strip XML 1.0 invalid control characters that trigger Word repair warnings
  return (input ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '');
}

export function makeSafeAsciiFilename(raw: string, ext: string): string {
  const normalized = normalizeDigits(raw)
    .replace(/[^\w.-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const base = normalized || `deskoplus-document-${Date.now()}`;
  const suffix = ext.startsWith('.') ? ext : `.${ext}`;
  return base.toLowerCase().endsWith(suffix.toLowerCase()) ? base : `${base}${suffix}`;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function renderElementToPngDataUrl(element: HTMLElement): Promise<string> {
  const width = element.offsetWidth || element.scrollWidth;
  const height = element.scrollHeight || element.offsetHeight;
  return toPng(element, {
    quality: 0.98,
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: true,
    width,
    height,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      position: 'static',
      margin: '0',
    },
  });
}

export async function downloadElementAsPng(
  element: HTMLElement,
  filename: string
): Promise<string> {
  const dataUrl = await renderElementToPngDataUrl(element);
  const link = document.createElement('a');
  link.download = makeSafeAsciiFilename(filename, '.png');
  link.href = dataUrl;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return dataUrl;
}

export async function shareElementAsImage(
  element: HTMLElement,
  title: string,
  text: string
): Promise<'shared' | 'copied_or_downloaded'> {
  const dataUrl = await renderElementToPngDataUrl(element);
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const file = new File([blob], 'deskoplus-document.png', { type: 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    (!navigator.canShare || navigator.canShare({ files: [file] }))
  ) {
    try {
      await navigator.share({
        title,
        text,
        files: [file],
      });
      return 'shared';
    } catch {
      // Fallback to download if user cancels or device rejects files
    }
  }

  const link = document.createElement('a');
  link.download = 'deskoplus-share.png';
  link.href = dataUrl;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(`${title} - ${text}`);
    } catch {
      // ignore clipboard denial
    }
  }
  return 'copied_or_downloaded';
}

export async function downloadElementAsPdf(
  element: HTMLElement,
  filename: string,
  paperSize: PaperSize,
  orientation: PaperOrientation,
  customPaper?: CustomPaperDimensions
): Promise<void> {
  const dataUrl = await renderElementToPngDataUrl(element);
  const { widthMm, heightMm } = getEffectivePaperDimensionsMm(paperSize, orientation, customPaper);

  const pdf = new jsPDF({
    orientation: widthMm > heightMm ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [Math.min(widthMm, heightMm), Math.max(widthMm, heightMm)],
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgProps = pdf.getImageProperties(dataUrl);
  const margin = 5;
  const maxW = Math.max(20, pageWidth - margin * 2);
  const maxH = Math.max(20, pageHeight - margin * 2);
  const ratio = Math.min(maxW / imgProps.width, maxH / imgProps.height);
  const drawW = imgProps.width * ratio;
  const drawH = imgProps.height * ratio;
  const offsetX = (pageWidth - drawW) / 2;
  const offsetY = (pageHeight - drawH) / 2;

  pdf.addImage(dataUrl, 'PNG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
  pdf.save(makeSafeAsciiFilename(filename, '.pdf'));
}

export interface SafePngImage {
  data: Uint8Array;
  width: number;
  height: number;
}

async function imageUrlToSafePng(
  src: string | undefined,
  maxWidthPx: number,
  maxHeightPx: number
): Promise<SafePngImage | null> {
  if (!src || typeof window === 'undefined' || typeof document === 'undefined') return null;
  const trimmed = src.trim();
  if (
    !trimmed.startsWith('data:image/') &&
    !trimmed.startsWith('/') &&
    !trimmed.startsWith('http://') &&
    !trimmed.startsWith('https://')
  ) {
    return null;
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image source'));
      el.src = trimmed;
    });

    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) return null;

    const canvas = document.createElement('canvas');
    const ratio = Math.min(maxWidthPx / natW, maxHeightPx / natH, 1);
    const outW = Math.max(16, Math.round(natW * ratio));
    const outH = Math.max(16, Math.round(natH * ratio));
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, outW, outH);

    const pngDataUrl = canvas.toDataURL('image/png');
    const base64Part = pngDataUrl.split(',')[1];
    if (!base64Part) return null;

    const binary = atob(base64Part);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }

    // Validate PNG magic signature (89 50 4E 47)
    if (
      bytes.byteLength < 32 ||
      bytes[0] !== 0x89 ||
      bytes[1] !== 0x50 ||
      bytes[2] !== 0x4e ||
      bytes[3] !== 0x47
    ) {
      return null;
    }

    return { data: bytes, width: outW, height: outH };
  } catch {
    return null;
  }
}

export interface ContractDocxParams {
  title: string;
  trackingCode: string;
  dateLabel: string;
  tags: string[];
  partyOneRole: string;
  partyOneName: string;
  partyOneId: string;
  partyTwoRole: string;
  partyTwoName: string;
  partyTwoId: string;
  clauses: string[];
  filename: string;
  lang?: LanguageMode;
  paperSize?: PaperSize;
  orientation?: PaperOrientation;
  customPaper?: CustomPaperDimensions;
  logoPng?: SafePngImage | null;
  party1SigPng?: SafePngImage | null;
  party2SigPng?: SafePngImage | null;
  logoUrl?: string;
  party1SigUrl?: string;
  party2SigUrl?: string;
}

export function buildContractDocxDocument(params: ContractDocxParams): Document {
  const isRtl = (params.lang ?? 'fa') === 'fa';
  const fontFamily = isRtl ? 'Vazirmatn' : 'Calibri';

  const makeRun = (
    text: string,
    opts?: { bold?: boolean; size?: number; color?: string }
  ): TextRun =>
    new TextRun({
      text: sanitizeXmlText(text),
      bold: opts?.bold,
      size: opts?.size ?? 22,
      color: opts?.color ?? '0F172A',
      font: {
        ascii: fontFamily,
        hAnsi: fontFamily,
        cs: fontFamily,
        eastAsia: fontFamily,
      },
      rightToLeft: isRtl,
    });

  const paperSize = params.paperSize ?? 'A4';
  const orientation = params.orientation ?? 'portrait';
  const { widthMm, heightMm } = getEffectivePaperDimensionsMm(
    paperSize,
    orientation,
    params.customPaper
  );

  const pageWidthTwips = mmToTwips(widthMm);
  const pageHeightTwips = mmToTwips(heightMm);
  const marginSide = widthMm < 170 ? 720 : 1080;
  const marginTopBottom = heightMm < 220 ? 720 : 1000;
  const contentWidthDxa = Math.max(2400, pageWidthTwips - marginSide * 2);
  const colWidthDxa = Math.floor(contentWidthDxa / 2);

  const borderDef = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: 'CBD5E1',
  };

  const docChildren: (Paragraph | Table)[] = [];

  if (params.logoPng) {
    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isRtl,
        spacing: { after: 100 },
        children: [
          new ImageRun({
            type: 'png',
            data: params.logoPng.data,
            transformation: {
              width: params.logoPng.width,
              height: params.logoPng.height,
            },
          }),
        ],
      })
    );
  }

  const metaLine = isRtl
    ? `کد رهگیری: ${params.trackingCode}   |   تاریخ تنظیم: ${params.dateLabel}${
        params.tags.length > 0 ? `   |   برچسب: ${params.tags.join('، ')}` : ''
      }`
    : `Tracking ID: ${params.trackingCode}   |   Date: ${params.dateLabel}${
        params.tags.length > 0 ? `   |   Tags: ${params.tags.join(', ')}` : ''
      }`;

  const party1Line = isRtl
    ? `طرف اول (${params.partyOneRole}): ${params.partyOneName} (شناسه/کد ملی: ${params.partyOneId})`
    : `First Party (${params.partyOneRole}): ${params.partyOneName} (ID: ${params.partyOneId})`;

  const party2Line = isRtl
    ? `طرف دوم (${params.partyTwoRole}): ${params.partyTwoName} (شناسه/کد ملی: ${params.partyTwoId})`
    : `Second Party (${params.partyTwoRole}): ${params.partyTwoName} (ID: ${params.partyTwoId})`;

  const sigHeadingText = isRtl ? 'محل امضا و اثر انگشت طرفین:' : 'Party Signatures & Verification:';
  const bodyAlign = isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT;

  docChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { after: 120 },
      children: [makeRun(params.title, { bold: true, size: 30, color: '0F1E3D' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { after: 220 },
      children: [makeRun(metaLine, { size: 19, color: '475569' })],
    }),
    new Paragraph({
      alignment: bodyAlign,
      bidirectional: isRtl,
      spacing: { after: 100 },
      children: [makeRun(party1Line, { bold: true, size: 22 })],
    }),
    new Paragraph({
      alignment: bodyAlign,
      bidirectional: isRtl,
      spacing: { after: 220 },
      children: [makeRun(party2Line, { bold: true, size: 22 })],
    }),
    ...params.clauses.map(
      (clause) =>
        new Paragraph({
          alignment: bodyAlign,
          bidirectional: isRtl,
          spacing: { after: 160, line: 340 },
          children: [makeRun(clause, { size: 22 })],
        })
    ),
    new Paragraph({
      alignment: bodyAlign,
      bidirectional: isRtl,
      spacing: { before: 280, after: 140 },
      children: [makeRun(sigHeadingText, { bold: true, size: 22, color: '0F1E3D' })],
    })
  );

  const buildSigCell = (
    role: string,
    name: string,
    sigPng?: SafePngImage | null
  ): TableCell => {
    const cellTitle = isRtl ? `امضا و اثر انگشت ${role}` : `Signature (${role})`;
    const cellPlaceholder = isRtl ? 'محل امضا / اثر انگشت' : 'Signature / Seal';

    const cellParagraphs: Paragraph[] = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isRtl,
        spacing: { before: 120, after: 120 },
        children: [makeRun(cellTitle, { bold: true, size: 20, color: '0F1E3D' })],
      }),
    ];

    if (sigPng) {
      cellParagraphs.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          bidirectional: isRtl,
          spacing: { after: 120 },
          children: [
            new ImageRun({
              type: 'png',
              data: sigPng.data,
              transformation: {
                width: sigPng.width,
                height: sigPng.height,
              },
            }),
          ],
        })
      );
    } else {
      cellParagraphs.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          bidirectional: isRtl,
          spacing: { before: 120, after: 200 },
          children: [makeRun(cellPlaceholder, { size: 18, color: '64748B' })],
        })
      );
    }

    cellParagraphs.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isRtl,
        spacing: { after: 120 },
        children: [makeRun(name, { size: 19, color: '334155' })],
      })
    );

    return new TableCell({
      width: { size: colWidthDxa, type: WidthType.DXA },
      borders: {
        top: borderDef,
        bottom: borderDef,
        left: borderDef,
        right: borderDef,
      },
      children: cellParagraphs,
    });
  };

  const footerNote = isRtl
    ? `تنظیم‌شده در سامانه هوشمند اسناد دسکو پلاس (deskoplus.ir) · کد رهگیری ${params.trackingCode}`
    : `Generated via DeskoPlus Smart Document Studio (deskoplus.ir) · Tracking ID ${params.trackingCode}`;

  docChildren.push(
    new Table({
      width: { size: contentWidthDxa, type: WidthType.DXA },
      columnWidths: [colWidthDxa, colWidthDxa],
      layout: TableLayoutType.FIXED,
      visuallyRightToLeft: isRtl,
      borders: {
        top: borderDef,
        bottom: borderDef,
        left: borderDef,
        right: borderDef,
        insideHorizontal: borderDef,
        insideVertical: borderDef,
      },
      rows: [
        new TableRow({
          children: [
            buildSigCell(params.partyOneRole, params.partyOneName, params.party1SigPng),
            buildSigCell(params.partyTwoRole, params.partyTwoName, params.party2SigPng),
          ],
        }),
      ],
    }),
    // Mandatory trailing paragraph after a table before <w:sectPr> for strict Microsoft Word compliance
    new Paragraph({
      alignment: bodyAlign,
      bidirectional: isRtl,
      spacing: { before: 140 },
      children: [makeRun(footerNote, { size: 16, color: '64748B' })],
    })
  );

  return new Document({
    creator: 'DeskoPlus',
    title: sanitizeXmlText(params.title),
    description: `DeskoPlus Official Document ${sanitizeXmlText(params.trackingCode)}`,
    sections: [
      {
        properties: {
          page: {
            size: {
              width: Math.min(pageWidthTwips, pageHeightTwips),
              height: Math.max(pageWidthTwips, pageHeightTwips),
              orientation:
                widthMm > heightMm ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
            },
            margin: {
              top: marginTopBottom,
              bottom: marginTopBottom,
              left: marginSide,
              right: marginSide,
            },
          },
        },
        children: docChildren,
      },
    ],
  });
}

export async function downloadContractAsDocx(params: ContractDocxParams): Promise<void> {
  const [logoPng, party1SigPng, party2SigPng] = await Promise.all([
    imageUrlToSafePng(params.logoUrl, 96, 96),
    imageUrlToSafePng(params.party1SigUrl, 160, 64),
    imageUrlToSafePng(params.party2SigUrl, 160, 64),
  ]);

  const doc = buildContractDocxDocument({
    ...params,
    logoPng,
    party1SigPng,
    party2SigPng,
  });

  const rawBlob = await Packer.toBlob(doc);
  const docxBlob = new Blob([rawBlob], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  triggerBlobDownload(docxBlob, makeSafeAsciiFilename(params.filename, '.docx'));
}
