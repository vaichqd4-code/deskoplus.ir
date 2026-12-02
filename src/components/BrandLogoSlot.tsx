import React from 'react';
import { DESKOPLUS_LOGO_URL } from '../data/defaultData';
import { useSanadino } from '../context/SanadinoContext';

interface BrandLogoSlotProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const BrandLogoSlot: React.FC<BrandLogoSlotProps> = ({ size = 'md' }) => {
  const { settings, lang } = useSanadino();

  const sizeClass =
    size === 'xs'
      ? 'w-7 h-7 rounded-lg p-0.5'
      : size === 'sm'
        ? 'w-9 h-9 rounded-xl p-1'
        : size === 'lg'
          ? 'w-12 h-12 rounded-2xl p-1.5'
          : 'w-10 h-10 rounded-xl p-1';

  const logoSrc = settings.logoDataUrl || DESKOPLUS_LOGO_URL;
  const brandLabel =
    lang === 'en' && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;

  return (
    <span
      className={`${sizeClass} inline-flex items-center justify-center bg-white/95 border border-slate-200/90 dark:border-white/25 shadow-xs shrink-0 overflow-hidden`}
    >
      <img
        src={logoSrc}
        alt={lang === 'en' ? `${brandLabel} Logo` : `لوگوی ${brandLabel}`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain rounded-lg"
      />
    </span>
  );
};
