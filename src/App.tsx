import React, { Suspense, lazy, useEffect, useState } from 'react';
import { SanadinoProvider, useSanadino } from './context/SanadinoContext';
import { Header } from './components/Header';
import { MobileDrawer } from './components/MobileDrawer';
import { HeroSection } from './components/HeroSection';
import { ContractStudio } from './components/ContractStudio';
import { UtilitiesGrid } from './components/UtilitiesGrid';
import { PricingSection } from './components/PricingSection';
import { BlogCarousel } from './components/BlogCarousel';
import { HomeFaq } from './components/HomeFaq';
import { Footer } from './components/Footer';
import { PrintPortalRoot } from './components/PrintPortalRoot';

// Code-split secondary routes and heavy modals to keep initial mobile load minimal
const BlogArticlePage = lazy(() =>
  import('./components/BlogArticlePage').then((m) => ({ default: m.BlogArticlePage }))
);
const UtilityToolPage = lazy(() =>
  import('./components/UtilitiesGrid').then((m) => ({ default: m.UtilityToolPage }))
);
const PlanDetailsPage = lazy(() =>
  import('./components/PlanDetailsPage').then((m) => ({ default: m.PlanDetailsPage }))
);
const LegalPage = lazy(() =>
  import('./components/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const RemoteSigningPage = lazy(() =>
  import('./components/RemoteSigningPage').then((m) => ({ default: m.RemoteSigningPage }))
);
const ArchivePage = lazy(() =>
  import('./components/ArchivePage').then((m) => ({ default: m.ArchivePage }))
);
const ResumeBuilderPage = lazy(() =>
  import('./components/ResumeBuilderPage').then((m) => ({ default: m.ResumeBuilderPage }))
);

const AuthOtpModal = lazy(() =>
  import('./components/AuthOtpModal').then((m) => ({ default: m.AuthOtpModal }))
);
const CheckoutModal = lazy(() =>
  import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const AdminPanelModal = lazy(() =>
  import('./components/AdminPanelModal').then((m) => ({ default: m.AdminPanelModal }))
);
const SupportDrawer = lazy(() =>
  import('./components/SupportDrawer').then((m) => ({ default: m.SupportDrawer }))
);
const PrintSettingsModal = lazy(() =>
  import('./components/PrintPortalRoot').then((m) => ({ default: m.PrintSettingsModal }))
);
const TrackingVerifyModal = lazy(() =>
  import('./components/TrackingVerifyModal').then((m) => ({ default: m.TrackingVerifyModal }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[50vh] flex items-center justify-center px-4">
    <div
      className="w-8 h-8 rounded-full border-2 border-[#0F1E3D]/20 border-t-[#0F1E3D] dark:border-blue-400/20 dark:border-t-blue-400 animate-spin"
      role="status"
      aria-label="Loading"
    />
  </div>
);

const ExpiredSubscriptionBanner: React.FC = () => {
  const { expiredBannerTier, dismissExpiredBanner, lang, navigateTo } = useSanadino();
  if (!expiredBannerTier) return null;
  const isEn = lang === 'en';
  const tierLabel =
    expiredBannerTier === 'ultra'
      ? isEn
        ? 'Ultra'
        : 'اولترا'
      : isEn
        ? 'Pro'
        : 'پرو';

  return (
    <div className="no-print bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800 px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-bold text-amber-900 dark:text-amber-200">
          {isEn
            ? `Your DeskoPlus ${tierLabel} subscription period has ended and your account switched to the Free tier.`
            : `مهلت اشتراک ${tierLabel} دسکو پلاس شما به پایان رسیده و حساب به سطح رایگان تغییر یافته است.`}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigateTo({ name: 'home' }, 'pricing')}
            className="min-h-[34px] px-3 py-1 rounded-lg bg-[#0F1E3D] text-white font-bold cursor-pointer"
          >
            {isEn ? 'Renew Plan' : 'تمدید اشتراک'}
          </button>
          <button
            type="button"
            onClick={dismissExpiredBanner}
            className="min-h-[34px] px-2.5 py-1 rounded-lg text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 font-semibold cursor-pointer"
          >
            {isEn ? 'Dismiss' : 'بستن'}
          </button>
        </div>
      </div>
    </div>
  );
};

const DeskoPlusToast: React.FC = () => {
  const { toastMessage } = useSanadino();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print pointer-events-none fixed bottom-5 end-5 z-[70] px-4 py-3 rounded-2xl bg-[#0F1E3D]/95 backdrop-blur-md text-white text-xs sm:text-sm font-semibold shadow-2xl border border-[#274685] max-w-[90vw]"
    >
      {toastMessage}
    </div>
  );
};

const MainRouterView: React.FC = () => {
  const { route } = useSanadino();

  switch (route.name) {
    case 'resume_builder':
      return (
        <Suspense fallback={<RouteLoadingFallback />}>
          <ResumeBuilderPage />
        </Suspense>
      );
    case 'tool':
      return (
        <Suspense fallback={<RouteLoadingFallback />}>
          <UtilityToolPage toolId={route.toolId} />
        </Suspense>
      );
    case 'plan':
      return (
        <Suspense fallback={<RouteLoadingFallback />}>
          <PlanDetailsPage planId={route.planId} />
        </Suspense>
      );
    case 'blog':
      return (
        <Suspense fallback={<RouteLoadingFallback />}>
          <BlogArticlePage slug={route.slug} />
        </Suspense>
      );
    case 'legal':
      return (
        <Suspense fallback={<RouteLoadingFallback />}>
          <LegalPage legalType={route.legalType} />
        </Suspense>
      );
    case 'sign':
      return (
        <Suspense fallback={<RouteLoadingFallback />}>
          <RemoteSigningPage
            trackingCode={route.trackingCode}
            payloadEncoded={route.payloadEncoded}
          />
        </Suspense>
      );
    case 'archive':
      return (
        <Suspense fallback={<RouteLoadingFallback />}>
          <ArchivePage />
        </Suspense>
      );
    case 'home':
    default:
      return (
        <>
          <HeroSection />
          <ContractStudio />
          <UtilitiesGrid />
          <PricingSection />
          <BlogCarousel />
          <HomeFaq />
        </>
      );
  }
};

// Keep drafts and other modal-local state after the first opening, without
// requesting chunks for dialogs that the visitor never opens.
function useOpenedOnce(open: boolean) {
  const [opened, setOpened] = useState(open);
  useEffect(() => {
    if (open) setOpened(true);
  }, [open]);
  return open || opened;
}

function OnDemandDialogs() {
  const { isAdminOpen, isSupportOpen, isTrackingVerifyOpen } = useSanadino();
  const renderAdmin = useOpenedOnce(isAdminOpen);
  const renderSupport = useOpenedOnce(isSupportOpen);
  const renderTracking = useOpenedOnce(isTrackingVerifyOpen);
  return (
    <>
      {renderAdmin && <Suspense fallback={null}><AdminPanelModal /></Suspense>}
      {renderSupport && <Suspense fallback={null}><SupportDrawer /></Suspense>}
      {renderTracking && <Suspense fallback={null}><TrackingVerifyModal /></Suspense>}
    </>
  );
}

export default function App() {
  return (
    <SanadinoProvider>
      <div
        id="app-shell"
        className="no-print min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#090D16] dark:text-slate-100 transition-colors duration-200"
      >
        <Header />
        <ExpiredSubscriptionBanner />
        <MobileDrawer />

        <main className="flex-1">
          <MainRouterView />
        </main>

        <Footer />

        {/* Lazy-loaded Interactive Modals & Drawers */}
        <Suspense fallback={null}>
          <AuthOtpModal />
          <CheckoutModal />
          <PrintSettingsModal />
        </Suspense>
        <OnDemandDialogs />
        <DeskoPlusToast />
      </div>

      {/* Dedicated Unscaled Print Portal Root (Direct Sibling After #app-shell) */}
      <PrintPortalRoot />
    </SanadinoProvider>
  );
}
