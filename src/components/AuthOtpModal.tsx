import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  CalendarClock,
  Check,
  FileUser,
  LogOut,
  Phone,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { getRemainingPlanDays, useSanadino } from '../context/SanadinoContext';
import { normalizeDigits, toPersianDigits } from '../utils/numberToPersianWords';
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
    saveClientProfile,
    deleteClientProfile,
    showToast,
  } = useSanadino();

  const isEn = lang === 'en';
  const [step, setStep] = useState<'contact' | 'otp'>('contact');
  const [contact, setContact] = useState('');
  const [contactError, setContactError] = useState('');
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '']);
  const [otpStatus, setOtpStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Client Profiles Vault inline form state
  const [showAddClient, setShowAddClient] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientNationalId, setClientNationalId] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');

  useEffect(() => {
    if (!isAuthOpen) {
      setStep('contact');
      setContactError('');
      setDigits(['', '', '', '', '']);
      setOtpStatus('idle');
      setShowAddClient(false);
    }
  }, [isAuthOpen]);

  if (!isAuthOpen) return null;

  const remainingDays = getRemainingPlanDays(user);
  const currentMonthKey = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  })();
  const monthlyResumesUsed =
    user?.monthlyResumeMonth === currentMonthKey ? user?.monthlyResumeCount ?? 0 : 0;

  const handleAddClientProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      showToast(isEn ? 'Enter client full name.' : 'نام کامل مشتری یا طرف قرارداد را وارد کنید.');
      return;
    }
    saveClientProfile({
      name: clientName.trim(),
      nationalOrCompanyId: clientNationalId.trim(),
      phone: clientPhone.trim(),
      address: clientAddress.trim(),
    });
    setClientName('');
    setClientNationalId('');
    setClientPhone('');
    setClientAddress('');
    setShowAddClient(false);
  };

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
      <div className="w-full max-w-md max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-[#1E3A6E] shadow-2xl overflow-hidden">
        <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between shrink-0">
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

        <div className="p-5 sm:p-6 overflow-y-auto">
          {user ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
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

                {/* Subscription Remaining Days & Resume Quota */}
                <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-[11px]">
                  <div className="p-2 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center gap-1 text-slate-500">
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Plan Validity' : 'اعتبار اشتراک'}</span>
                    </div>
                    <p className="font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                      {user.plan === 'free'
                        ? isEn
                          ? 'Free Plan'
                          : 'سطح رایگان'
                        : isEn
                          ? `${remainingDays} days left`
                          : `${toPersianDigits(remainingDays)} روز باقی‌مانده`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthOpen(false);
                      navigateTo({ name: 'resume_builder' });
                    }}
                    className="p-2 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800 text-start hover:border-[#0F1E3D] cursor-pointer"
                  >
                    <div className="flex items-center gap-1 text-slate-500">
                      <FileUser className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Resume Quota' : 'سهمیه رزومه'}</span>
                    </div>
                    <p className="font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                      {user.plan === 'ultra'
                        ? isEn
                          ? 'Unlimited · VIP'
                          : 'نامحدود · VIP'
                        : user.plan === 'pro'
                          ? isEn
                            ? `${Math.max(0, 3 - monthlyResumesUsed)} / 3 left`
                            : `${toPersianDigits(Math.max(0, 3 - monthlyResumesUsed))} از ۳ ماهانه`
                          : isEn
                            ? 'Open Builder'
                            : 'ورود به رزومه‌ساز'}
                    </p>
                  </button>
                </div>

                {user.plan !== 'ultra' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthOpen(false);
                      navigateTo({ name: 'home' }, 'pricing');
                    }}
                    className="w-full py-2 rounded-xl bg-[#0F1E3D]/10 dark:bg-blue-950/40 text-[#0F1E3D] dark:text-blue-200 text-xs font-bold hover:bg-[#0F1E3D]/15 cursor-pointer"
                  >
                    {isEn ? 'Upgrade / Extend Subscription' : 'ارتقا یا تمدید اشتراک'}
                  </button>
                )}
              </div>

              {/* Client Profiles Vault CRUD */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                    <span>
                      {isEn
                        ? `Client Vault (${user.clientProfiles?.length ?? 0})`
                        : `بانک مشتریان من (${toPersianDigits(user.clientProfiles?.length ?? 0)})`}
                    </span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowAddClient((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F1E3D] dark:text-blue-300 hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add Client' : 'افزودن مشتری'}</span>
                  </button>
                </div>

                {showAddClient && (
                  <form
                    onSubmit={handleAddClientProfile}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={isEn ? 'Full Name / Company' : 'نام کامل یا شرکت'}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        value={clientNationalId}
                        onChange={(e) => setClientNationalId(e.target.value)}
                        placeholder={isEn ? 'National / Reg ID' : 'کد ملی / شناسه'}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-xs"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder={isEn ? 'Phone' : 'شماره تماس'}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      placeholder={isEn ? 'Address (optional)' : 'نشانی (اختیاری)'}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full py-1.5 rounded-lg bg-[#0F1E3D] text-white text-xs font-bold cursor-pointer"
                    >
                      {isEn ? 'Save Client Profile' : 'ذخیره در بانک مشتریان'}
                    </button>
                  </form>
                )}

                {(user.clientProfiles?.length ?? 0) === 0 ? (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isEn
                      ? 'Save repeat clients here to autofill Party 2 details in one click.'
                      : 'اطلاعات مشتریان همیشگی را اینجا ذخیره کنید تا در استودیو قرارداد با یک کلیک درج شود.'}
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {(user.clientProfiles ?? []).map((client) => (
                      <div
                        key={client.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1322] text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-white truncate">
                            {client.name}
                          </p>
                          <p className="text-[10.5px] text-slate-500 tabular-nums truncate">
                            {[client.nationalOrCompanyId, client.phone].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteClientProfile(client.id)}
                          aria-label="Delete client"
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
                  <div className="space-y-2 max-h-40 overflow-y-auto">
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
