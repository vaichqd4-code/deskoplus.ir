import React from 'react';
import { Crown, Shield } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';

interface CrownBadgeProps {
  plan: 'free' | 'pro' | 'ultra';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'pill';
}

export const CrownBadge: React.FC<CrownBadgeProps> = ({
  plan,
  size = 'sm',
  variant = 'icon',
}) => {
  const { lang } = useSanadino();
  const isEn = lang === 'en';

  const boxSize =
    size === 'xs'
      ? 'w-5 h-5 rounded-md'
      : size === 'sm'
        ? 'w-7 h-7 rounded-lg'
        : size === 'lg'
          ? 'w-9 h-9 rounded-xl'
          : 'w-8 h-8 rounded-xl';

  const iconSize =
    size === 'xs' ? 'w-3 h-3' : size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  const label =
    plan === 'ultra'
      ? isEn
        ? 'Ultra VIP'
        : 'اشتراک اولترا'
      : plan === 'pro'
        ? isEn
          ? 'Pro Pass'
          : 'اشتراک پرو'
        : isEn
          ? 'Free Plan'
          : 'کاربر رایگان';

  if (plan === 'free') {
    if (variant === 'icon') {
      return (
        <span
          className={`${boxSize} inline-flex items-center justify-center bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0`}
        >
          <Shield className={iconSize} />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
        <Shield className="w-3.5 h-3.5" />
        <span>{label}</span>
      </span>
    );
  }

  const iconNode = (
    <span
      className={`${boxSize} inline-flex items-center justify-center text-white shrink-0 ${
        plan === 'ultra' ? 'crown-ultra-anim' : 'crown-pro-anim'
      }`}
      title={label}
    >
      <Crown className={`${iconSize} drop-shadow-xs`} />
    </span>
  );

  if (variant === 'icon') {
    return iconNode;
  }

  return (
    <span className="inline-flex items-center gap-2 text-xs font-extrabold">
      {iconNode}
      <span
        className={
          plan === 'ultra'
            ? 'bg-gradient-to-r from-amber-500 via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent'
            : 'text-sky-600 dark:text-sky-300'
        }
      >
        {label}
      </span>
    </span>
  );
};
