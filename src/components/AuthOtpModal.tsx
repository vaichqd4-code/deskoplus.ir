import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, LogOut, Phone, X } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { normalizeDigits } from '../utils/numberToPersianWords';
import { BrandLogoSlot } from './BrandLogoSlot';
import { CrownBadge } from './CrownBadge';

export const AuthOtpModal: React.FC = () => {
  const {
    lang,
    isAuthOpen,
    setAuthOpen,
    user,
    loginUser,
    logoutUser,
    loadArchivedDocument,
    navigateTo,
    showToast,
  } = useSanadino();

  const isEn = lang === 'en';
  const [step, setStep] = useState<'contact' | 'otp'>('contact');
  const [contact, setContact] = useState('');
  const [contactError, setContactError] = useState('');
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '']);
  const [otpStatus, setOtpStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!isAuthOpen) {
      setStep('contact');
      setContactError('');
      setDigits(['', '', '', '', '']);
      setOtpStatus('idle');
    }
  }, [isAuthOpen]);

  if (!isAuthOpen) return null;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = normalizeDigits(contact).trim();
    if (trimmed.length < 5) {
      setContactError(
        isEn
          ? 'Please enter a valid mobile number (e.g., 09121234567) or email.'
          : 'لطفاً شماره موبایل معتبر (مثلاً 09121234567) یا ایمیل وارد کنید.'
      );
      return;
    }
    setContactError('');
    setStep('otp');
    setTimeout(() => inputRefs.current[0]?.focus(), 80);
  };

  const verifyOtpCode = (code: string) => {
    if (code === '12345') {
      setOtpStatus('success');
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([15, 30, 20]);
      }
      setTimeout(() => {
        loginUser(normalizeDigits(contact).trim());
        showToast(isEn ? 'Signed in successfully.' : 'ورود با موفقیت انجام شد.');
        setAuthOpen(false);
      }, 850);
    } else {
      setOtpStatus('error');
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(40);
      }
    }
  };

  const handleDigitChange = (index: number, raw: string) => {
    const clean = normalizeDigits(raw).replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      setOtpStatus('idle');
      return;
    }

    if (clean.length > 1) {
      const chars = clean.slice(0, 5).split('');
      const next = ['', '', '', '', ''];
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setDigits(next);
      const joined = next.join('');
      if (joined.length === 5) verifyOtpCode(joined);
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setOtpStatus('idle');

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(10);
    }

    if (index < 4) {
      inputRefs.current[index + 1]?.focus();
    }

    const fullCode = next.join('');
    if (fullCode.length === 5) {
      verifyOtpCode(fullCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'DeskoPlus Account & Sign In' : 'حساب کاربری دسکو پلاس'}
    >
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-[#1E3A6E] shadow-2xl overflow-hidden">
        <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandLogoSlot size="sm" />
            <h3 className="text-base font-extrabold">
              {user
                ? isEn
                  ? 'DeskoPlus Account'
                  : 'حساب کاربری دسکو پلاس'
                : isEn
                  ? 'Quick Sign In / Register'
                  : 'ورود / ثبت‌نام سریع'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setAuthOpen(false)}
            aria-label={isEn ? 'Close login dialog' : 'بستن پنجره ورود'}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {user ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {user.fullName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {user.phoneOrEmail}
                  </p>
                </div>
                <CrownBadge plan={user.plan} size="sm" variant="pill" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Bookmark className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                    <span>
                      {isEn
                        ? `My Saved Documents (${user.savedDocs.length})`
                        : `اسناد ذخیره‌شده من (${user.savedDocs.length})`}
                    </span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthOpen(false);
                      navigateTo({ name: 'archive' });
                    }}
                    className="text-[11px] font-bold text-[#0F1E3D] dark:text-blue-300 hover:underline cursor-pointer"
                  >
                    {isEn ? 'Open Full Archive' : 'مشاهده بایگانی کامل'}
                  </button>
                </div>

                {user.savedDocs.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-4 text-center">
                    {isEn
                      ? 'No saved documents yet. Save any drafted contract from Step 3 to access it here.'
                      : 'هنوز سندی در بایگانی ذخیره نکرده‌اید. پس از تنظیم سند می‌توانید آن را ذخیره کنید.'}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {user.savedDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{doc.title}</p>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {doc.trackingCode} · {doc.createdAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            loadArchivedDocument(doc);
                            setAuthOpen(false);
                          }}
                          className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 hover:underline cursor-pointer shrink-0"
                        >
                          {isEn ? 'Open & Edit' : 'باز کردن و ویرایش'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={logoutUser}
                className="w-full py-2.5 rounded-xl border border-rose-200 dark:border-rose-800/70 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{isEn ? 'Sign Out' : 'خروج از حساب کاربری'}</span>
              </button>
            </div>
          ) : step === 'contact' ? (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEn
                  ? 'Enter your mobile number or email to save your drafted contracts and unlock purchased files across sessions.'
                  : 'برای ذخیره اسناد و دسترسی به فایل‌های خریداری‌شده، شماره موبایل یا ایمیل خود را وارد کنید.'}
              </p>

              <div>
                <label
                  htmlFor="auth-contact-input"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  {isEn ? 'Mobile Number or Email' : 'شماره موبایل یا ایمیل'}
                </label>
                <div className="relative">
                  <input
                    id="auth-contact-input"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="09121234567"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] ps-3.5 pe-10 py-3 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#0F1E3D]"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute end-3 top-3.5" />
                </div>
                {contactError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 mt-1.5">{contactError}</p>
                )}
              </div>

              <button
                type="submit"
                className="btn-navy-tactile w-full text-white font-bold text-sm py-3 rounded-xl cursor-pointer"
              >
                {isEn ? 'Send 5-Digit Verification Code' : 'ارسال کد تایید ۵ رقمی'}
              </button>
            </form>
          ) : (
            <div className="space-y-5 text-center">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {isEn ? 'Enter the 5-digit verification code' : 'کد ۵ رقمی ارسال‌شده را وارد کنید'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  {isEn ? `Target: ${contact} · Demo code:` : `مقصد: ${contact} · کد تایید آزمایشی:`}{' '}
                  <strong className="text-[#0F1E3D] dark:text-blue-300">12345</strong>
                </p>
              </div>

              <div dir="ltr" className="flex items-center justify-center gap-2.5">
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    aria-label={isEn ? `OTP digit ${idx + 1}` : `رقم ${idx + 1} کد تایید`}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    data-otp-status={otpStatus}
                    className={`w-12 h-14 text-center text-xl font-extrabold rounded-2xl border-2 transition-all tabular-nums focus:outline-none ${
                      otpStatus === 'success'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 scale-105'
                        : otpStatus === 'error'
                          ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                          : digit
                            ? 'border-[#0F1E3D] bg-slate-50 text-[#0F1E3D] dark:border-blue-400 dark:bg-[#0D1322] dark:text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-900 dark:text-white focus:border-[#0F1E3D]'
                    }`}
                  />
                ))}
              </div>

              {otpStatus === 'success' && (
                <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-bold animate-bounce">
                  <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                    <Check className="w-4 h-4" />
                  </span>
                  <span>{isEn ? 'Verified! Signing in...' : 'کد تایید شد! در حال ورود...'}</span>
                </div>
              )}

              {otpStatus === 'error' && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {isEn
                    ? 'Invalid code. Enter 12345 for demo sign-in.'
                    : 'کد واردشده نادرست است. برای ورود آزمایشی عدد 12345 را وارد کنید.'}
                </p>
              )}

              <div className="flex items-center justify-between text-xs pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('contact');
                    setDigits(['', '', '', '', '']);
                    setOtpStatus('idle');
                  }}
                  className="text-slate-500 hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                >
                  {isEn ? 'Change Contact' : 'ویرایش شماره / ایمیل'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDigits(['1', '2', '3', '4', '5']);
                    verifyOtpCode('12345');
                  }}
                  className="font-semibold text-[#0F1E3D] dark:text-blue-300 hover:underline cursor-pointer"
                >
                  {isEn ? 'Auto-fill Demo Code (12345)' : 'درج سریع کد تایید آزمایشی (12345)'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
