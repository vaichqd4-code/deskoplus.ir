import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  className?: string;
  alt?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 64,
  darkColor = '#0F1E3D',
  lightColor = '#FFFFFF',
  className = '',
  alt = 'QR Code',
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value || 'https://deskoplus.ir', {
      width: Math.max(96, size * 2),
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size, darkColor, lightColor]);

  if (!dataUrl) {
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
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size, imageRendering: 'crisp-edges' }}
      className={`block shrink-0 ${className}`}
    />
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
