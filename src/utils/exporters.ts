import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { generateQrPngDataUrl } from '../components/QrCodeSvg';
import {
  renderStampLayerToPngDataUrl,
  renderVerificationSealToPngDataUrl,
  rotateImageDataUrl,
} from '../components/StampGraphic';
import {
  CustomPaperDimensions,
  ExtraSignatureBox,
  LanguageMode,
  LineLayer,
  PaperOrientation,
  PaperSize,
  SmartFramePreset,
  SmartHeaderPreset,
  StampInkColor,
  StampLayer,
  WatermarkConfig,
} from '../types/sanadino';
import { normalizeDigits, toPersianDigits } from './numberToPersianWords';
import { getEffectivePaperDimensionsMm, mmToTwips } from './paperSizes';

export function sanitizeXmlText(input: string): string {
  // Strip XML 1.0 invalid control characters that trigger Word repair warnings
  return (input ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '');
}

export function escapeXml(input: string): string {
  return sanitizeXmlText(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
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

async function applyGrayscaleToDataUrl(dataUrl: string): Promise<string> {
  if (typeof document === 'undefined') return dataUrl;
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Grayscale conversion error'));
    el.src = dataUrl;
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.filter = 'grayscale(100%) contrast(105%)';
  ctx.drawImage(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export async function renderElementToPngDataUrl(
  element: HTMLElement,
  grayscale = false
): Promise<string> {
  const width = element.offsetWidth || element.scrollWidth;
  const height = element.scrollHeight || element.offsetHeight;
  const rawUrl = await toPng(element, {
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
  return grayscale ? applyGrayscaleToDataUrl(rawUrl) : rawUrl;
}

export async function downloadElementAsPng(
  element: HTMLElement,
  filename: string,
  grayscale = false
): Promise<string> {
  const dataUrl = await renderElementToPngDataUrl(element, grayscale);
  const link = document.createElement('a');
  link.download = makeSafeAsciiFilename(filename, '.png');
  link.href = dataUrl;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return dataUrl;
}

export async function downloadElementAsJpg(
  element: HTMLElement,
  filename: string,
  grayscale = false
): Promise<string> {
  const pngDataUrl = await renderElementToPngDataUrl(element, grayscale);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('JPG conversion error'));
    el.src = pngDataUrl;
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return pngDataUrl;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  const jpgDataUrl = canvas.toDataURL('image/jpeg', 0.95);

  const link = document.createElement('a');
  link.download = makeSafeAsciiFilename(filename, '.jpg');
  link.href = jpgDataUrl;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return jpgDataUrl;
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
  customPaper?: CustomPaperDimensions,
  grayscale = false
): Promise<void> {
  const dataUrl = await renderElementToPngDataUrl(element, grayscale);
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

export type DocxImageRole = 'logo' | 'party1Sig' | 'party2Sig' | 'stamp' | 'gallery' | 'qr';

export interface ValidatedPngImage {
  bytes: Uint8Array;
  widthPx: number;
  heightPx: number;
  label: string;
  targetWidthEmu: number;
  targetHeightEmu: number;
  role?: DocxImageRole;
  posXPercent?: number;
  posYPercent?: number;
}

export interface DocxGalleryImageInput {
  dataUrl: string;
  label?: string;
  widthPx?: number;
  x?: number;
  y?: number;
  rotation?: number;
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
  party1SigLabel?: string;
  party2SigLabel?: string;
  mobileVerifiedParty1?: string;
  mobileVerifiedParty2?: string;
  clauses: string[];
  filename: string;
  lang?: LanguageMode;
  paperSize?: PaperSize;
  orientation?: PaperOrientation;
  customPaper?: CustomPaperDimensions;
  logoUrl?: string;
  party1SigUrl?: string;
  party2SigUrl?: string;
  galleryImages?: DocxGalleryImageInput[];
  stampLayers?: StampLayer[];
  customStampText?: string;
  customStampColor?: StampInkColor;
  customStampPos?: { x: number; y: number };
  stampPos?: { x: number; y: number };
  validatedImages?: ValidatedPngImage[];
  stampLabels?: string[];
  showStampBadge?: boolean;
  signaturesEnabled?: boolean;
  showPartiesBox?: boolean;
  showExtraWitnessBlock?: boolean;
  extraWitnessLabel?: string;
  smartHeaderPreset?: SmartHeaderPreset;
  smartFramePreset?: SmartFramePreset;
  watermarkConfig?: WatermarkConfig;
  lineLayers?: LineLayer[];
  extraSignatureBoxes?: ExtraSignatureBox[];
  qrVerificationEnabled?: boolean;
}

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function parseVerifiedPngBytes(bytes: Uint8Array): { widthPx: number; heightPx: number } | null {
  if (!bytes || bytes.byteLength < 24) return null;
  for (let i = 0; i < PNG_MAGIC.length; i += 1) {
    if (bytes[i] !== PNG_MAGIC[i]) return null;
  }
  // Check IHDR chunk signature at bytes 12..15 ('I','H','D','R')
  if (bytes[12] !== 0x49 || bytes[13] !== 0x48 || bytes[14] !== 0x44 || bytes[15] !== 0x52) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const widthPx = view.getUint32(16, false);
  const heightPx = view.getUint32(20, false);
  if (widthPx <= 0 || heightPx <= 0 || widthPx > 12000 || heightPx > 12000) return null;
  return { widthPx, heightPx };
}

function decodeBase64PngDataUrl(dataUrl: string): Uint8Array | null {
  const match = dataUrl.match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  try {
    const bin = atob(match[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export async function normalizeUrlToVerifiedPng(
  src: string,
  label: string,
  desiredWidthMm: number,
  role: DocxImageRole = 'gallery',
  pos?: { x?: number; y?: number }
): Promise<ValidatedPngImage | null> {
  if (!src || typeof src !== 'string') return null;

  // Browser environment: draw onto clean canvas so JPEGs, SVGs, or oversized PNGs become verified PNGs
  if (typeof document !== 'undefined' && typeof Image !== 'undefined') {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        if (!src.startsWith('data:') && !src.startsWith('blob:')) {
          el.crossOrigin = 'anonymous';
        }
        const timer = setTimeout(() => reject(new Error('Image load timeout')), 6000);
        el.onload = () => {
          clearTimeout(timer);
          resolve(el);
        };
        el.onerror = () => {
          clearTimeout(timer);
          reject(new Error('Image load error'));
        };
        el.src = src;
      });
      const natW = img.naturalWidth || img.width;
      const natH = img.naturalHeight || img.height;
      if (!natW || !natH) return null;

      const maxDim = 560;
      const scale = Math.min(1, maxDim / Math.max(natW, natH));
      const w = Math.max(1, Math.round(natW * scale));
      const h = Math.max(1, Math.round(natH * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, w, h);
      const pngDataUrl = canvas.toDataURL('image/png');
      const bytes = decodeBase64PngDataUrl(pngDataUrl);
      if (!bytes) return null;
      const parsed = parseVerifiedPngBytes(bytes);
      if (!parsed) return null;
      const emuPerMm = 36000;
      const widthEmu = Math.round(Math.max(10, Math.min(90, desiredWidthMm)) * emuPerMm);
      const heightEmu = Math.round((widthEmu * parsed.heightPx) / parsed.widthPx);
      return {
        bytes,
        widthPx: parsed.widthPx,
        heightPx: parsed.heightPx,
        label,
        role,
        targetWidthEmu: widthEmu,
        targetHeightEmu: heightEmu,
        posXPercent: pos?.x,
        posYPercent: pos?.y,
      };
    } catch {
      return null;
    }
  }

  // Headless / Node test fallback for base64 PNG data URLs
  const bytes = decodeBase64PngDataUrl(src);
  if (!bytes) return null;
  const parsed = parseVerifiedPngBytes(bytes);
  if (!parsed) return null;
  const emuPerMm = 36000;
  const widthEmu = Math.round(Math.max(10, Math.min(90, desiredWidthMm)) * emuPerMm);
  const heightEmu = Math.round((widthEmu * parsed.heightPx) / parsed.widthPx);
  return {
    bytes,
    widthPx: parsed.widthPx,
    heightPx: parsed.heightPx,
    label,
    role,
    targetWidthEmu: widthEmu,
    targetHeightEmu: heightEmu,
    posXPercent: pos?.x,
    posYPercent: pos?.y,
  };
}

/**
 * Splits mixed Persian/Arabic and Latin/ASCII runs so Microsoft Word renders Latin IDs
 * (such as DSK-1405-12345 or deskoplus.ir) strictly LTR without reversing characters inside RTL lines.
 */
export function splitBidiChunks(
  text: string,
  paragraphIsRtl: boolean
): Array<{ text: string; emitRtl: boolean }> {
  if (!text) return [];
  if (!paragraphIsRtl) return [{ text, emitRtl: false }];

  const result: Array<{ text: string; emitRtl: boolean }> = [];
  const ltrTokenPattern = /([A-Za-z0-9]+(?:[._:/@-][A-Za-z0-9]+)*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = ltrTokenPattern.exec(text)) !== null) {
    if (match.index > lastIdx) {
      result.push({ text: text.slice(lastIdx, match.index), emitRtl: true });
    }
    result.push({ text: match[0], emitRtl: false });
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < text.length) {
    result.push({ text: text.slice(lastIdx), emitRtl: true });
  }

  return result;
}

function buildContentTypesXml(hasPngImages: boolean): string {
  const pngDefault = hasPngImages
    ? '\n  <Default Extension="png" ContentType="image/png"/>'
    : '';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>${pngDefault}
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
  <Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;
}

const ROOT_RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;

function buildDocumentRelsXml(imageCount: number): string {
  const imageRels: string[] = [];
  for (let i = 1; i <= imageCount; i += 1) {
    imageRels.push(
      `  <Relationship Id="rIdImg${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image${i}.png"/>`
    );
  }
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>${
    imageRels.length > 0 ? '\n' + imageRels.join('\n') : ''
  }
</Relationships>`;
}

function buildSettingsXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:zoom w:percent="100"/>
  <w:defaultTabStop w:val="720"/>
  <w:compat>
    <w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas" w:val="15"/>
  </w:compat>
</w:settings>`;
}

function buildFontTableXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:font w:name="Tahoma">
    <w:charset w:val="B2"/>
    <w:family w:val="swiss"/>
    <w:pitch w:val="variable"/>
  </w:font>
  <w:font w:name="Vazirmatn">
    <w:charset w:val="B2"/>
    <w:family w:val="swiss"/>
    <w:pitch w:val="variable"/>
  </w:font>
  <w:font w:name="Calibri">
    <w:charset w:val="00"/>
    <w:family w:val="swiss"/>
    <w:pitch w:val="variable"/>
  </w:font>
</w:fonts>`;
}

function buildCorePropsXml(title: string): string {
  const nowIso = new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapeXml(title)}</dc:title>
  <dc:creator>DeskoPlus (deskoplus.ir)</dc:creator>
  <cp:lastModifiedBy>DeskoPlus Studio</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified>
</cp:coreProperties>`;
}

const APP_PROPS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>DeskoPlus Smart Document Studio</Application>
  <AppVersion>15.0000</AppVersion>
</Properties>`;

function buildStylesXml(isRtl: boolean): string {
  const primaryFont = isRtl ? 'Tahoma' : 'Calibri';
  const rtlBlock = isRtl ? '<w:bidi/>' : '';
  const runRtl = isRtl ? '<w:rtl/>' : '';
  const langTag = isRtl ? ' w:val="en-US" w:bidi="fa-IR"' : ' w:val="en-US"';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="${primaryFont}" w:hAnsi="${primaryFont}" w:cs="Tahoma"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
        <w:lang${langTag}/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        ${rtlBlock}
        <w:spacing w:after="120" w:line="360" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      ${rtlBlock}
      <w:jc w:val="${isRtl ? 'right' : 'left'}"/>
      <w:spacing w:after="120" w:line="360" w:lineRule="auto"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="${primaryFont}" w:hAnsi="${primaryFont}" w:cs="Tahoma"/>
      <w:color w:val="0F172A"/>
      <w:sz w:val="22"/>
      <w:szCs w:val="22"/>
      <w:lang${langTag}/>
      ${runRtl}
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="VazirmatnBody">
    <w:name w:val="Vazirmatn Body"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr>
      ${rtlBlock}
      <w:spacing w:after="120" w:line="360" w:lineRule="auto"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Tahoma" w:hAnsi="Tahoma" w:cs="Tahoma"/>
      <w:sz w:val="22"/>
      <w:szCs w:val="22"/>
      <w:lang${langTag}/>
      ${runRtl}
    </w:rPr>
  </w:style>
</w:styles>`;
}

interface XmlRunOpts {
  bold?: boolean;
  size?: number;
  color?: string;
}

interface XmlParaOpts {
  align?: 'left' | 'right' | 'center';
  before?: number;
  after?: number;
  line?: number;
  styleId?: string;
}

function buildInlineDrawingRunXml(
  docPrId: number,
  relId: string,
  img: ValidatedPngImage
): string {
  const safeName = escapeXml(img.label || `InlineImage ${docPrId}`);
  const cx = Math.max(140000, img.targetWidthEmu);
  const cy = Math.max(100000, img.targetHeightEmu);
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${docPrId}" name="${safeName}" descr="${safeName}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${docPrId}" name="image${docPrId}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${relId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}

function buildFloatingDrawingRunXml(
  docPrId: number,
  relId: string,
  img: ValidatedPngImage,
  posXOffsetEmu: number,
  posYOffsetEmu = 0
): string {
  const safeName = escapeXml(img.label || `Layer ${docPrId}`);
  const cx = Math.max(180000, img.targetWidthEmu);
  const cy = Math.max(120000, img.targetHeightEmu);
  return `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="114300" distR="114300" simplePos="0" relativeHeight="${251658240 + docPrId}" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="margin"><wp:posOffset>${Math.max(0, Math.round(posXOffsetEmu))}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>${Math.max(0, Math.round(posYOffsetEmu))}</wp:posOffset></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${docPrId}" name="${safeName}" descr="${safeName}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${docPrId}" name="image${docPrId}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${relId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`;
}

export function buildContractDocxArchive(params: ContractDocxParams): JSZip {
  const isRtl = (params.lang ?? 'fa') === 'fa';
  const defaultAlign: 'right' | 'left' = isRtl ? 'right' : 'left';
  const fontName = isRtl ? 'Tahoma' : 'Calibri';
  const langTag = isRtl ? ' w:val="en-US" w:bidi="fa-IR"' : ' w:val="en-US"';

  const makeRunXml = (text: string, opts?: XmlRunOpts): string => {
    const sz = opts?.size ?? 22;
    const color = opts?.color ?? '0F172A';
    const boldXml = opts?.bold ? '<w:b/><w:bCs/>' : '';
    const chunks = splitBidiChunks(text, isRtl);

    return chunks
      .map((chunk) => {
        const rtlXml = chunk.emitRtl ? '<w:rtl/>' : '';
        return `<w:r><w:rPr><w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="Tahoma"/>${boldXml}<w:color w:val="${color}"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/><w:lang${langTag}/>${rtlXml}</w:rPr><w:t xml:space="preserve">${escapeXml(chunk.text)}</w:t></w:r>`;
      })
      .join('');
  };

  const makeParagraphXml = (runs: string[], opts?: XmlParaOpts): string => {
    const pStyle = opts?.styleId ? `<w:pStyle w:val="${escapeXml(opts.styleId)}"/>` : '';
    const bidi = isRtl ? '<w:bidi/>' : '';
    const beforeAttr = opts?.before !== undefined ? ` w:before="${opts.before}"` : '';
    const afterAttr = opts?.after !== undefined ? ` w:after="${opts.after}"` : '';
    const lineAttr = ` w:line="${opts?.line ?? 360}" w:lineRule="auto"`;
    const spacing = `<w:spacing${beforeAttr}${afterAttr}${lineAttr}/>`;
    const jc = `<w:jc w:val="${opts?.align ?? defaultAlign}"/>`;
    return `<w:p><w:pPr>${pStyle}${bidi}${spacing}${jc}</w:pPr>${runs.join('')}</w:p>`;
  };

  const makeBordersXml = (colorHex: string): string =>
    `<w:tblBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="${colorHex}"/><w:left w:val="single" w:sz="4" w:space="0" w:color="${colorHex}"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="${colorHex}"/><w:right w:val="single" w:sz="4" w:space="0" w:color="${colorHex}"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="${colorHex}"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="${colorHex}"/></w:tblBorders>`;

  const makeCellXml = (
    widthDxa: number,
    paragraphsXml: string[],
    opts?: { fill?: string; borderColor?: string; gridSpan?: number; vAlign?: 'center' | 'top' }
  ): string => {
    const bColor = opts?.borderColor ?? 'CBD5E1';
    const cellBorders = `<w:tcBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="${bColor}"/><w:left w:val="single" w:sz="4" w:space="0" w:color="${bColor}"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="${bColor}"/><w:right w:val="single" w:sz="4" w:space="0" w:color="${bColor}"/></w:tcBorders>`;
    const gridSpanXml = opts?.gridSpan && opts.gridSpan > 1 ? `<w:gridSpan w:val="${opts.gridSpan}"/>` : '';
    const vAlignXml = `<w:vAlign w:val="${opts?.vAlign ?? 'center'}"/>`;
    const shd = opts?.fill
      ? `<w:shd w:val="clear" w:color="auto" w:fill="${opts.fill}"/>`
      : '';
    return `<w:tc><w:tcPr><w:tcW w:w="${widthDxa}" w:type="dxa"/>${gridSpanXml}${cellBorders}${shd}${vAlignXml}</w:tcPr>${paragraphsXml.join('')}</w:tc>`;
  };

  const makeTableXml = (
    totalWidthDxa: number,
    colWidths: number[],
    rowsCellsXml: string[][],
    borderColor = 'CBD5E1',
    cellPad = { top: 140, bottom: 140, left: 180, right: 180 }
  ): string => {
    const bidiVisual = isRtl ? '<w:bidiVisual/>' : '';
    const tblPr = `<w:tblPr>${bidiVisual}<w:tblW w:w="${totalWidthDxa}" w:type="dxa"/><w:jc w:val="center"/>${makeBordersXml(borderColor)}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="${cellPad.top}" w:type="dxa"/><w:left w:w="${cellPad.left}" w:type="dxa"/><w:bottom w:w="${cellPad.bottom}" w:type="dxa"/><w:right w:w="${cellPad.right}" w:type="dxa"/></w:tblCellMar></w:tblPr>`;
    const tblGrid = `<w:tblGrid>${colWidths.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`;
    const rowsXml = rowsCellsXml.map((cells) => `<w:tr>${cells.join('')}</w:tr>`).join('');
    return `<w:tbl>${tblPr}${tblGrid}${rowsXml}</w:tbl>`;
  };

  // Validate synchronous or browser-normalized PNG inputs & assign deterministic roles
  interface MediaEntry {
    relId: string;
    docPrId: number;
    image: ValidatedPngImage;
  }
  const verifiedMediaImages: MediaEntry[] = [];
  const rawInputImages: ValidatedPngImage[] = [];

  const safeLogoUrl =
    params.logoUrl &&
    !params.logoUrl.includes('photo_2026-12-02') &&
    !params.logoUrl.includes('/assets/aistudio/')
      ? params.logoUrl
      : undefined;

  if (Array.isArray(params.validatedImages)) {
    for (const vImg of params.validatedImages) {
      if (parseVerifiedPngBytes(vImg.bytes)) {
        rawInputImages.push(vImg);
      }
    }
  } else {
    const candidateSources: Array<{
      src?: string;
      label: string;
      widthMm: number;
      role: DocxImageRole;
      x?: number;
      y?: number;
    }> = [
      {
        src: safeLogoUrl,
        label: 'Business Logo',
        widthMm: 15,
        role: 'logo',
      },
      ...(params.signaturesEnabled
        ? [
            {
              src: params.party1SigUrl,
              label: `Signature ${params.partyOneRole}`,
              widthMm: 36,
              role: 'party1Sig' as DocxImageRole,
            },
            {
              src: params.party2SigUrl,
              label: `Signature ${params.partyTwoRole}`,
              widthMm: 36,
              role: 'party2Sig' as DocxImageRole,
            },
          ]
        : []),
      ...(params.galleryImages || []).map((g, idx) => ({
        src: g.dataUrl,
        label: g.label || `Gallery Seal ${idx + 1}`,
        widthMm: Math.max(18, Math.min(55, (g.widthPx || 110) * 0.26)),
        role: 'gallery' as DocxImageRole,
        x: g.x,
        y: g.y,
      })),
    ];

    for (const item of candidateSources) {
      if (!item.src) continue;
      const bytes = decodeBase64PngDataUrl(item.src);
      if (!bytes) continue;
      const parsed = parseVerifiedPngBytes(bytes);
      if (!parsed) continue;
      const emuPerMm = 36000;
      const wEmu = Math.round(item.widthMm * emuPerMm);
      const hEmu = Math.round((wEmu * parsed.heightPx) / parsed.widthPx);
      rawInputImages.push({
        bytes,
        widthPx: parsed.widthPx,
        heightPx: parsed.heightPx,
        label: item.label,
        role: item.role,
        targetWidthEmu: wEmu,
        targetHeightEmu: hEmu,
        posXPercent: item.x,
        posYPercent: item.y,
      });
    }
  }

  rawInputImages.forEach((img, idx) => {
    verifiedMediaImages.push({
      relId: `rIdImg${idx + 1}`,
      docPrId: idx + 1,
      image: img,
    });
  });

  const inlineLogo = verifiedMediaImages.find((m) => m.image.role === 'logo');
  const inlineSig1 = verifiedMediaImages.find((m) => m.image.role === 'party1Sig');
  const inlineSig2 = verifiedMediaImages.find((m) => m.image.role === 'party2Sig');
  const inlineQr = verifiedMediaImages.find((m) => m.image.role === 'qr');
  const floatingLayers = verifiedMediaImages.filter(
    (m) => m.image.role === 'stamp' || m.image.role === 'gallery' || !m.image.role
  );

  // Paper geometry & exact grid widths
  const paperSize = params.paperSize ?? 'A4';
  const orientation = params.orientation ?? 'portrait';
  const { widthMm, heightMm } = getEffectivePaperDimensionsMm(
    paperSize,
    orientation,
    params.customPaper
  );

  const pageWidthTwips = mmToTwips(widthMm);
  const pageHeightTwips = mmToTwips(heightMm);
  const isLandscape = widthMm > heightMm;

  const targetDefaultWidth = 9360;
  const marginSide =
    pageWidthTwips >= targetDefaultWidth + 1440
      ? Math.round((pageWidthTwips - targetDefaultWidth) / 2)
      : widthMm < 170
        ? 720
        : 1080;
  const marginTopBottom = heightMm < 220 ? 720 : 1000;
  const contentWidthDxa = Math.max(2400, pageWidthTwips - marginSide * 2);
  const contentWidthEmu = contentWidthDxa * 635;

  const colHalfA = Math.floor(contentWidthDxa / 2);
  const colHalfB = contentWidthDxa - colHalfA;
  const metaLeftW = Math.round(contentWidthDxa * 0.64);
  const metaRightW = contentWidthDxa - metaLeftW;

  const bodyBlocks: string[] = [];

  // 0. Smart Top Header Callout (8 Smart Header Presets)
  if (params.smartHeaderPreset && params.smartHeaderPreset !== 'none') {
    const headerConfigMap: Record<
      Exclude<SmartHeaderPreset, 'none'>,
      { titleFa: string; titleEn: string; fill: string; text: string; border: string }
    > = {
      legal_scales: {
        titleFa: 'بسمه تعالی · برگ تنظیم قرارداد و اسناد رسمی',
        titleEn: 'In the Name of God · Formal Legal Agreement',
        fill: 'F8FAFC',
        text: '0F1E3D',
        border: '0F1E3D',
      },
      corporate: {
        titleFa: 'سند رسمی شرکتی و بازرگانی',
        titleEn: 'CORPORATE & COMMERCIAL RECORD',
        fill: '0F1E3D',
        text: 'FFFFFF',
        border: '0F1E3D',
      },
      freelance_finance: {
        titleFa: 'توافق‌نامه فریلنسری و خدمات آنلاین',
        titleEn: 'FREELANCE & FINANCIAL AGREEMENT',
        fill: 'ECFDF5',
        text: '065F46',
        border: '6EE7B7',
      },
      notary_formal: {
        titleFa: 'سند تشریفاتی و تعهدنامه رسمی',
        titleEn: 'FORMAL NOTARIAL DEED & AFFIDAVIT',
        fill: 'FFFBEB',
        text: '78350F',
        border: 'B45309',
      },
      payroll_hr: {
        titleFa: 'حکم کارگزینی و قرارداد منابع انسانی',
        titleEn: 'HR & PAYROLL EMPLOYMENT RECORD',
        fill: 'EEF2FF',
        text: '1E3A8A',
        border: '93C5FD',
      },
      official_circular: {
        titleFa: 'ابلاغیه و بخشنامه رسمی اداری',
        titleEn: 'OFFICIAL ADMINISTRATIVE CIRCULAR',
        fill: 'F1F5F9',
        text: '0F172A',
        border: '334155',
      },
      realestate_agency: {
        titleFa: 'مبایعه‌نامه و اجاره‌نامه تخصصی املاک',
        titleEn: 'REAL ESTATE & PROPERTY TRANSACTION RECORD',
        fill: 'FFF7ED',
        text: '9A3412',
        border: 'FDBA74',
      },
      certificate_award: {
        titleFa: 'گواهینامه افتخار و تأییدیه رسمی',
        titleEn: 'OFFICIAL CERTIFICATE & MERIT AWARD',
        fill: 'FEF3C7',
        text: '78350F',
        border: 'D97706',
      },
    };
    const cfg = headerConfigMap[params.smartHeaderPreset] ?? headerConfigMap.legal_scales;
    const headerTitle = isRtl ? cfg.titleFa : cfg.titleEn;
    bodyBlocks.push(
      makeTableXml(
        contentWidthDxa,
        [contentWidthDxa],
        [
          [
            makeCellXml(
              contentWidthDxa,
              [
                makeParagraphXml(
                  [makeRunXml(headerTitle, { bold: true, size: 20, color: cfg.text })],
                  { align: 'center', before: 20, after: 20 }
                ),
              ],
              { fill: cfg.fill, borderColor: cfg.border, vAlign: 'center' }
            ),
          ],
        ],
        cfg.border,
        { top: 90, bottom: 90, left: 140, right: 140 }
      )
    );
    bodyBlocks.push(makeParagraphXml([makeRunXml('', { size: 12 })], { after: 60 }));
  }

  // 1. Header Metadata & Brand Table (Clean non-overlapping layout; inline Logo sits cleanly inside Brand cell)
  const metaParagraphs: string[] = [
    makeParagraphXml(
      [
        makeRunXml(isRtl ? 'کد رهگیری سند: ' : 'Tracking ID: ', {
          bold: true,
          size: 19,
          color: '0F1E3D',
        }),
        makeRunXml(params.trackingCode, { bold: true, size: 19, color: '1E293B' }),
      ],
      { after: 60 }
    ),
    makeParagraphXml(
      [
        makeRunXml(isRtl ? 'تاریخ تنظیم: ' : 'Issue Date: ', {
          bold: true,
          size: 19,
          color: '0F1E3D',
        }),
        makeRunXml(params.dateLabel, { size: 19, color: '334155' }),
      ],
      { after: 60 }
    ),
  ];

  if (params.tags.length > 0) {
    metaParagraphs.push(
      makeParagraphXml(
        [
          makeRunXml(isRtl ? 'برچسب‌های سند: ' : 'Document Tags: ', {
            bold: true,
            size: 18,
            color: '0F1E3D',
          }),
          makeRunXml(params.tags.join(' · '), { size: 18, color: '475569' }),
        ],
        { after: 20 }
      )
    );
  }

  const brandAlign: 'left' | 'right' = isRtl ? 'left' : 'right';
  const brandParagraphs: string[] = [];

  if (inlineLogo) {
    brandParagraphs.push(
      makeParagraphXml(
        [buildInlineDrawingRunXml(inlineLogo.docPrId, inlineLogo.relId, inlineLogo.image)],
        { align: brandAlign, after: 40 }
      )
    );
  }

  brandParagraphs.push(
    makeParagraphXml(
      [
        makeRunXml(
          isRtl
            ? 'سند رسمی تنظیم شده در'
            : 'Official document prepared on',
          {
            bold: true,
            size: 18,
            color: '0F1E3D',
          }
        ),
      ],
      { align: brandAlign, after: 30 }
    ),
    makeParagraphXml(
      [makeRunXml('deskoplus.ir', { bold: true, size: 18, color: '475569' })],
      { align: brandAlign, after: 0 }
    )
  );

  bodyBlocks.push(
    makeTableXml(
      contentWidthDxa,
      [metaLeftW, metaRightW],
      [
        [
          makeCellXml(metaLeftW, metaParagraphs, { fill: 'F8FAFC', borderColor: 'CBD5E1', vAlign: 'center' }),
          makeCellXml(metaRightW, brandParagraphs, { fill: 'F8FAFC', borderColor: 'CBD5E1', vAlign: 'center' }),
        ],
      ],
      'CBD5E1',
      { top: 140, bottom: 140, left: 180, right: 180 }
    )
  );

  // 2. Editable Document Title Heading (16pt)
  bodyBlocks.push(
    makeParagraphXml(
      [makeRunXml(params.title, { bold: true, size: 32, color: '0F1E3D' })],
      { align: 'center', before: 260, after: 200 }
    )
  );

  // 3. Optional Editable Two-Column Parties Identification Table
  if (params.showPartiesBox !== false) {
    const buildPartyCell = (
      widthDxa: number,
      heading: string,
      role: string,
      name: string,
      idValue: string
    ): string =>
      makeCellXml(
        widthDxa,
        [
          makeParagraphXml(
            [makeRunXml(`${heading} (${role})`, { bold: true, size: 20, color: '0F1E3D' })],
            { before: 40, after: 60 }
          ),
          makeParagraphXml(
            [makeRunXml(name, { bold: true, size: 21, color: '0F172A' })],
            { after: 40 }
          ),
          makeParagraphXml(
            [
              makeRunXml(
                isRtl ? `کد ملی / شناسه: ${idValue}` : `National / Reg. ID: ${idValue}`,
                { size: 19, color: '475569' }
              ),
            ],
            { after: 20 }
          ),
        ],
        { fill: 'F8FAFC', borderColor: 'CBD5E1', vAlign: 'top' }
      );

    bodyBlocks.push(
      makeTableXml(
        contentWidthDxa,
        [colHalfA, colHalfB],
        [
          [
            buildPartyCell(
              colHalfA,
              isRtl ? 'طرف اول' : 'First Party',
              params.partyOneRole,
              params.partyOneName,
              params.partyOneId
            ),
            buildPartyCell(
              colHalfB,
              isRtl ? 'طرف دوم' : 'Second Party',
              params.partyTwoRole,
              params.partyTwoName,
              params.partyTwoId
            ),
          ],
        ],
        'CBD5E1',
        { top: 140, bottom: 140, left: 180, right: 180 }
      )
    );
  }

  // 4. Contract Clauses Heading (12pt) & Numbered Editable Paragraphs (11pt, 1.5 line height)
  bodyBlocks.push(
    makeParagraphXml(
      [
        makeRunXml(isRtl ? 'مفاد و شروط توافق‌نامه:' : 'Terms, Articles & Covenants:', {
          bold: true,
          size: 24,
          color: '0F1E3D',
        }),
      ],
      { before: 240, after: 120 }
    )
  );

  for (let i = 0; i < params.clauses.length; i += 1) {
    const numPrefix = isRtl ? `${toPersianDigits(i + 1)}. ` : `${i + 1}. `;
    bodyBlocks.push(
      makeParagraphXml([makeRunXml(`${numPrefix}${params.clauses[i]}`, { size: 22 })], {
        after: 150,
        line: 360,
      })
    );
  }

  // Optional Mobile Verification Line
  if (params.mobileVerifiedParty1 || params.mobileVerifiedParty2) {
    const mobileParts: string[] = [];
    if (params.mobileVerifiedParty1) {
      mobileParts.push(`${params.partyOneRole}: ${params.mobileVerifiedParty1}`);
    }
    if (params.mobileVerifiedParty2) {
      mobileParts.push(`${params.partyTwoRole}: ${params.mobileVerifiedParty2}`);
    }
    bodyBlocks.push(
      makeParagraphXml(
        [
          makeRunXml(
            isRtl
              ? `تاییدشده با شماره موبایل طرفین (${mobileParts.join(' | ')}) و کد رهگیری ${params.trackingCode} در سامانه دسکو پلاس`
              : `Verified via Party Mobile Numbers (${mobileParts.join(' | ')}) & Tracking ID ${params.trackingCode} on DeskoPlus`,
            { bold: true, size: 18, color: '047857' }
          ),
        ],
        { before: 120, after: 120 }
      )
    );
  }

  // 5. Independent Movable Floating Stamps & Custom Gallery Seals (Anchored cleanly before Signatures table)
  if (floatingLayers.length > 0) {
    const drawingRuns = floatingLayers.map((entry, idx) => {
      const pctX = entry.image.posXPercent ?? 18 + (idx % 3) * 28;
      const rawOffset = Math.round((Math.min(82, Math.max(4, pctX)) / 100) * contentWidthEmu);
      const safeX = Math.max(0, Math.min(contentWidthEmu - entry.image.targetWidthEmu, rawOffset));
      return buildFloatingDrawingRunXml(
        entry.docPrId,
        entry.relId,
        entry.image,
        safeX,
        (idx % 2) * 140000
      );
    });
    bodyBlocks.push(makeParagraphXml(drawingRuns, { after: 60 }));
  }

  // 6. Editable 2-Column Signature & Fingerprint Table (with Inline PNG Drawn Signatures inside each cell!)
  bodyBlocks.push(
    makeParagraphXml(
      [
        makeRunXml(
          isRtl ? 'محل امضا، مهر و اثر انگشت طرفین:' : 'Signatures, Seal & Fingerprint:',
          { bold: true, size: 24, color: '0F1E3D' }
        ),
      ],
      { before: 220, after: 120 }
    )
  );

  const buildSigCell = (
    widthDxa: number,
    customLabel: string,
    role: string,
    name: string,
    sigMedia: MediaEntry | undefined,
    withBadge: boolean
  ): string => {
    const cellTitle =
      customLabel ||
      (isRtl ? `محل امضا و اثر انگشت ${role}: ${name}` : `Signature & Fingerprint (${role}): ${name}`);
    const cellParagraphs: string[] = [
      makeParagraphXml(
        [makeRunXml(cellTitle, { bold: true, size: 19, color: '0F1E3D' })],
        { align: 'center', before: 80, after: 80 }
      ),
    ];

    if (sigMedia) {
      cellParagraphs.push(
        makeParagraphXml(
          [buildInlineDrawingRunXml(sigMedia.docPrId, sigMedia.relId, sigMedia.image)],
          { align: 'center', before: 40, after: 60 }
        )
      );
      cellParagraphs.push(
        makeParagraphXml(
          [
            makeRunXml(
              isRtl ? '✓ امضای دیجیتال تاییدشده' : '✓ Digital Signature Verified',
              { bold: true, size: 17, color: '047857' }
            ),
          ],
          { align: 'center', after: 60 }
        )
      );
    } else {
      cellParagraphs.push(
        makeParagraphXml(
          [
            makeRunXml(
              isRtl
                ? 'محل امضا و اثر انگشت (کتبی / رسمی)'
                : 'Written Signature & Fingerprint Space',
              { size: 18, color: '64748B' }
            ),
          ],
          { align: 'center', before: 240, after: 260 }
        )
      );
    }

    if (withBadge) {
      cellParagraphs.push(
        makeParagraphXml(
          [
            makeRunXml(
              isRtl
                ? `تاییدیه الکترونیک سند · ${params.trackingCode}`
                : `VERIFIED ELECTRONIC RECORD · ${params.trackingCode}`,
              { bold: true, size: 17, color: '1D4ED8' }
            ),
          ],
          { align: 'center', after: 60 }
        )
      );
    }

    return makeCellXml(widthDxa, cellParagraphs, { borderColor: 'CBD5E1', vAlign: 'center' });
  };

  const sigRows: string[][] = [
    [
      buildSigCell(
        colHalfA,
        params.party1SigLabel || '',
        params.partyOneRole,
        params.partyOneName,
        inlineSig1,
        Boolean(params.showStampBadge)
      ),
      buildSigCell(
        colHalfB,
        params.party2SigLabel || '',
        params.partyTwoRole,
        params.partyTwoName,
        inlineSig2,
        false
      ),
    ],
  ];

  if (params.showExtraWitnessBlock) {
    const witnessHeading =
      params.extraWitnessLabel?.trim() ||
      (isRtl
        ? 'محل امضا، مهر و اثر انگشت شهود / ضامن معامله:'
        : 'Witness / Guarantor Signature, Seal & Fingerprint:');
    sigRows.push([
      makeCellXml(
        contentWidthDxa,
        [
          makeParagraphXml(
            [makeRunXml(witnessHeading, { bold: true, size: 19, color: '0F1E3D' })],
            { align: 'center', before: 80, after: 140 }
          ),
          makeParagraphXml(
            [
              makeRunXml(
                isRtl
                  ? 'نام و نام خانوادگی شاهد / ضامن: .................................   کد ملی: .....................   امضا و اثر انگشت:'
                  : 'Witness / Guarantor Name: ...............................   National ID: .................   Signature:',
                { size: 18, color: '64748B' }
              ),
            ],
            { align: 'center', before: 60, after: 140 }
          ),
        ],
        { gridSpan: 2, borderColor: 'CBD5E1', fill: 'F8FAFC', vAlign: 'center' }
      ),
    ]);
  }

  if (Array.isArray(params.extraSignatureBoxes) && params.extraSignatureBoxes.length > 0) {
    for (let i = 0; i < params.extraSignatureBoxes.length; i += 2) {
      const leftBox = params.extraSignatureBoxes[i];
      const rightBox = params.extraSignatureBoxes[i + 1];
      if (rightBox) {
        sigRows.push([
          buildSigCell(colHalfA, leftBox.label, '', leftBox.sublabel || '', undefined, false),
          buildSigCell(colHalfB, rightBox.label, '', rightBox.sublabel || '', undefined, false),
        ]);
      } else {
        sigRows.push([
          makeCellXml(
            contentWidthDxa,
            [
              makeParagraphXml(
                [makeRunXml(leftBox.label, { bold: true, size: 19, color: '0F1E3D' })],
                { align: 'center', before: 80, after: 100 }
              ),
              makeParagraphXml(
                [
                  makeRunXml(
                    leftBox.sublabel ||
                      (isRtl ? 'محل امضا، مهر و اثر انگشت' : 'Signature, Seal & Fingerprint Space'),
                    { size: 18, color: '64748B' }
                  ),
                ],
                { align: 'center', before: 60, after: 120 }
              ),
            ],
            { gridSpan: 2, borderColor: 'CBD5E1', fill: 'F8FAFC', vAlign: 'center' }
          ),
        ]);
      }
    }
  }

  bodyBlocks.push(
    makeTableXml(contentWidthDxa, [colHalfA, colHalfB], sigRows, 'CBD5E1', {
      top: 140,
      bottom: 140,
      left: 180,
      right: 180,
    })
  );

  // Native Word Horizontal Line Dividers from user's LineLayers
  if (Array.isArray(params.lineLayers) && params.lineLayers.length > 0) {
    for (const line of params.lineLayers) {
      const borderStyle = line.style === 'dashed' ? 'dashed' : 'single';
      const borderColor = (line.color || '#0F1E3D').replace('#', '').slice(0, 6) || '0F1E3D';
      const borderSz = Math.max(4, Math.min(24, (line.thicknessPx || 2) * 4));
      bodyBlocks.push(
        `<w:p><w:pPr>${isRtl ? '<w:bidi/>' : ''}<w:pBdr><w:bottom w:val="${borderStyle}" w:sz="${borderSz}" w:space="1" w:color="${borderColor}"/></w:pBdr><w:spacing w:before="60" w:after="100"/></w:pPr>${makeRunXml('', { size: 10 })}</w:p>`
      );
    }
  }

  // Optional QR Verification PNG + URL block
  if (inlineQr || params.qrVerificationEnabled) {
    const qrRuns: string[] = [];
    if (inlineQr) {
      qrRuns.push(buildInlineDrawingRunXml(inlineQr.docPrId, inlineQr.relId, inlineQr.image));
      qrRuns.push(makeRunXml('   ', { size: 16 }));
    }
    qrRuns.push(
      makeRunXml(
        isRtl
          ? `استعلام آنلاین اصالت سند: https://deskoplus.ir/#verify/${params.trackingCode}`
          : `Online Verification: https://deskoplus.ir/#verify/${params.trackingCode}`,
        { bold: true, size: 17, color: '0F1E3D' }
      )
    );
    bodyBlocks.push(makeParagraphXml(qrRuns, { before: 120, after: 80 }));
  }

  // Custom Watermark notice when configured
  if (params.watermarkConfig?.enabled && params.watermarkConfig.text.trim()) {
    bodyBlocks.push(
      makeParagraphXml(
        [
          makeRunXml(
            isRtl
              ? `واترمارک سند (${params.watermarkConfig.mode}): ${params.watermarkConfig.text}`
              : `Document Watermark (${params.watermarkConfig.mode}): ${params.watermarkConfig.text}`,
            { size: 16, color: '64748B' }
          ),
        ],
        { before: 40, after: 40 }
      )
    );
  }

  // Mandatory trailing paragraph after </w:tbl> before <w:sectPr>
  const footerNote = isRtl
    ? `تنظیم‌شده در سامانه هوشمند اسناد دسکو پلاس (deskoplus.ir) · کد رهگیری ${params.trackingCode}`
    : `Generated via DeskoPlus Smart Document Studio (deskoplus.ir) · Tracking ID ${params.trackingCode}`;

  bodyBlocks.push(
    makeParagraphXml([makeRunXml(footerNote, { size: 16, color: '64748B' })], {
      before: 160,
      after: 0,
    })
  );

  const orientAttr = isLandscape ? ' w:orient="landscape"' : '';
  const sectBidi = isRtl ? '<w:bidi/>' : '';
  let pgBordersXml = '';
  if (params.smartFramePreset && params.smartFramePreset !== 'none') {
    const borderVal =
      params.smartFramePreset === 'classic_double' || params.smartFramePreset === 'notary_ornate'
        ? 'double'
        : 'single';
    const borderColor = params.smartFramePreset === 'luxury_gold' ? 'B45309' : '0F1E3D';
    const borderSz =
      params.smartFramePreset === 'luxury_gold' || params.smartFramePreset === 'notary_ornate'
        ? '12'
        : '8';
    pgBordersXml = `<w:pgBorders w:offsetFrom="page"><w:top w:val="${borderVal}" w:sz="${borderSz}" w:space="24" w:color="${borderColor}"/><w:left w:val="${borderVal}" w:sz="${borderSz}" w:space="24" w:color="${borderColor}"/><w:bottom w:val="${borderVal}" w:sz="${borderSz}" w:space="24" w:color="${borderColor}"/><w:right w:val="${borderVal}" w:sz="${borderSz}" w:space="24" w:color="${borderColor}"/></w:pgBorders>`;
  }
  const sectPrXml = `<w:sectPr><w:pgSz w:w="${pageWidthTwips}" w:h="${pageHeightTwips}"${orientAttr}/><w:pgMar w:top="${marginTopBottom}" w:right="${marginSide}" w:bottom="${marginTopBottom}" w:left="${marginSide}" w:header="720" w:footer="720" w:gutter="0"/>${pgBordersXml}${sectBidi}</w:sectPr>`;

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:body>${bodyBlocks.join('')}${sectPrXml}</w:body>
</w:document>`;

  const zip = new JSZip();
  const fOpts = { createFolders: false };

  zip.file('[Content_Types].xml', buildContentTypesXml(verifiedMediaImages.length > 0), fOpts);
  zip.file('_rels/.rels', ROOT_RELS_XML, fOpts);
  zip.file('word/_rels/document.xml.rels', buildDocumentRelsXml(verifiedMediaImages.length), fOpts);
  zip.file('word/styles.xml', buildStylesXml(isRtl), fOpts);
  zip.file('word/settings.xml', buildSettingsXml(), fOpts);
  zip.file('word/fontTable.xml', buildFontTableXml(), fOpts);
  zip.file('docProps/core.xml', buildCorePropsXml(params.title), fOpts);
  zip.file('docProps/app.xml', APP_PROPS_XML, fOpts);
  zip.file('word/document.xml', documentXml, fOpts);

  for (let i = 0; i < verifiedMediaImages.length; i += 1) {
    zip.file(`word/media/image${i + 1}.png`, verifiedMediaImages[i].image.bytes, {
      createFolders: false,
      binary: true,
    });
  }

  // Guarantee zero folder entries inside the OOXML ZIP archive (Word 2016 Protected View requirement)
  for (const key of Object.keys(zip.files)) {
    if (zip.files[key].dir || key.endsWith('/')) {
      delete zip.files[key];
    }
  }

  return zip;
}

export async function downloadContractAsDocx(params: ContractDocxParams): Promise<void> {
  const lang = params.lang ?? 'fa';
  const normalizedImages: ValidatedPngImage[] = [];

  // 1. User-Uploaded Business Logo Only (never embed DeskoPlus platform logo)
  const hasCustomLogo =
    params.logoUrl &&
    !params.logoUrl.includes('photo_2026-12-02') &&
    !params.logoUrl.includes('/assets/aistudio/');
  if (hasCustomLogo) {
    const logoPng = await normalizeUrlToVerifiedPng(params.logoUrl!, 'Business Logo', 16, 'logo');
    if (logoPng) normalizedImages.push(logoPng);
  }

  // 2. Party 1 & Party 2 Drawn Signatures (inline inside Signature Table cells)
  if (params.signaturesEnabled) {
    if (params.party1SigUrl) {
      const s1Png = await normalizeUrlToVerifiedPng(
        params.party1SigUrl,
        `Signature ${params.partyOneRole}`,
        36,
        'party1Sig'
      );
      if (s1Png) normalizedImages.push(s1Png);
    }
    if (params.party2SigUrl) {
      const s2Png = await normalizeUrlToVerifiedPng(
        params.party2SigUrl,
        `Signature ${params.partyTwoRole}`,
        36,
        'party2Sig'
      );
      if (s2Png) normalizedImages.push(s2Png);
    }
  }

  // 3. Graphic SVG Stamps Rasterized at 2x DPI (preserving rotation degrees!) -> Movable floating anchors
  if (Array.isArray(params.stampLayers)) {
    for (const layer of params.stampLayers) {
      const stampPngUrl = renderStampLayerToPngDataUrl(layer, lang);
      if (!stampPngUrl) continue;
      const desiredMm = Math.round(32 * (layer.scale ?? 1));
      const sPng = await normalizeUrlToVerifiedPng(
        stampPngUrl,
        layer.label || 'Stamp Layer',
        desiredMm,
        'stamp',
        { x: layer.x, y: layer.y }
      );
      if (sPng) normalizedImages.push(sPng);
    }
  }

  if (params.customStampText?.trim()) {
    const customLayerPng = renderStampLayerToPngDataUrl(
      {
        label: params.customStampText.trim(),
        inkColor: params.customStampColor || 'navy',
        shape: 'rect',
        stampKind: 'text',
        rotation: -6,
      },
      lang
    );
    if (customLayerPng) {
      const cPng = await normalizeUrlToVerifiedPng(
        customLayerPng,
        params.customStampText.trim(),
        34,
        'stamp',
        { x: params.customStampPos?.x ?? 42, y: params.customStampPos?.y ?? 74 }
      );
      if (cPng) normalizedImages.push(cPng);
    }
  }

  if (params.showStampBadge) {
    const sealUrl = renderVerificationSealToPngDataUrl(params.trackingCode, lang, -6);
    if (sealUrl) {
      const vPng = await normalizeUrlToVerifiedPng(
        sealUrl,
        'DeskoPlus Verification Seal',
        26,
        'stamp',
        { x: params.stampPos?.x ?? (lang === 'en' ? 78 : 12), y: params.stampPos?.y ?? 80 }
      );
      if (vPng) normalizedImages.push(vPng);
    }
  }

  // 4. Custom Gallery Seals (rotated & resized) -> Movable floating anchors
  if (Array.isArray(params.galleryImages)) {
    for (let i = 0; i < params.galleryImages.length; i += 1) {
      const g = params.galleryImages[i];
      const rotatedSrc = g.rotation ? await rotateImageDataUrl(g.dataUrl, g.rotation) : g.dataUrl;
      const desiredMm = Math.max(18, Math.min(55, (g.widthPx || 110) * 0.25));
      const gPng = await normalizeUrlToVerifiedPng(
        rotatedSrc,
        g.label || `Gallery Seal ${i + 1}`,
        desiredMm,
        'gallery',
        { x: g.x, y: g.y }
      );
      if (gPng) normalizedImages.push(gPng);
    }
  }

  // 5. Ultra QR Verification PNG
  if (params.qrVerificationEnabled) {
    try {
      const qrDataUrl = await generateQrPngDataUrl(
        `https://deskoplus.ir/#verify/${params.trackingCode}`,
        160
      );
      const qrPng = await normalizeUrlToVerifiedPng(qrDataUrl, 'QR Verification', 18, 'qr');
      if (qrPng) normalizedImages.push(qrPng);
    } catch {
      // ignore QR PNG generation failure in headless environments
    }
  }

  const zip = buildContractDocxArchive({
    ...params,
    validatedImages: normalizedImages,
  });

  const arrayBuffer = await zip.generateAsync({
    type: 'arraybuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  if (arrayBuffer.byteLength < 1024) {
    throw new Error('Generated .docx archive failed OpenXML size verification.');
  }

  const docxBlob = new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });

  triggerBlobDownload(docxBlob, makeSafeAsciiFilename(params.filename, '.docx'));
}
