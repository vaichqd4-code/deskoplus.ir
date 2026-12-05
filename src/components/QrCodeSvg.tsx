import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  className?: string;
  alt?: string;
}

export function buildQrSvgMatrix(value: string): { size: number; path: string } {
  const safeVal = (value || 'https://deskoplus.ir').trim() || 'https://deskoplus.ir';
  const qr = QRCode.create(safeVal, { errorCorrectionLevel: 'M' });
  const modules = qr.modules;
  const count = modules.size;
  const margin = 2;
  const total = count + margin * 2;
  const parts: string[] = [];

  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (modules.get(r, c)) {
        parts.push(`M${c + margin},${r + margin}h1v1h-1z`);
      }
    }
  }
  return { size: total, path: parts.join('') };
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 64,
  darkColor = '#0F1E3D',
  lightColor = '#FFFFFF',
  className = '',
  alt = 'QR Code',
}) => {
  const matrix = useMemo(() => {
    try {
      return buildQrSvgMatrix(value);
    } catch {
      return null;
    }
  }, [value]);

  if (!matrix) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded border border-slate-300 bg-white flex items-center justify-center text-[8px] font-bold text-slate-500 ${className}`}
      >
        QR
      </div>
    );
  }

  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox={`0 0 ${matrix.size} ${matrix.size}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      style={{ width: size, height: size }}
      className={`block shrink-0 ${className}`}
    >
      <rect width={matrix.size} height={matrix.size} fill={lightColor} />
      <path d={matrix.path} fill={darkColor} />
    </svg>
  );
};

export async function generateQrPngDataUrl(value: string, size = 160): Promise<string> {
  return QRCode.toDataURL(value || 'https://deskoplus.ir', {
    width: size,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#0F1E3D', light: '#FFFFFF' },
  });
}
