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
      ? 'w-7 h-7 p-0.5'
      : size === 'sm'
        ? 'w-9 h-9 p-0.5'
        : size === 'lg'
          ? 'w-12 h-12 p-1'
          : 'w-10 h-10 p-0.5';

  const logoSrc = settings.logoDataUrl || DESKOPLUS_LOGO_URL;
  const brandLabel =
    lang === 'en' && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;

  return (
    <span
      className={`${sizeClass} rounded-full inline-flex items-center justify-center bg-white border border-slate-200/90 dark:border-white/30 shadow-xs shrink-0 overflow-hidden`}
    >
      <img
        src={logoSrc}
        alt={lang === 'en' ? `${brandLabel} Logo` : `لوگوی ${brandLabel}`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover rounded-full"
      />
    </span>
  );
};
