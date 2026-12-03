import React from 'react';
import { SanadinoProvider, useSanadino } from './context/SanadinoContext';
import { Header } from './components/Header';
import { MobileDrawer } from './components/MobileDrawer';
import { HeroSection } from './components/HeroSection';
import { ContractStudio } from './components/ContractStudio';
import { UtilitiesGrid, UtilityToolPage } from './components/UtilitiesGrid';
import { PricingSection } from './components/PricingSection';
import { BlogCarousel } from './components/BlogCarousel';
import { PlanDetailsPage } from './components/PlanDetailsPage';
import { BlogArticlePage } from './components/BlogArticlePage';
import { LegalPage } from './components/LegalPage';
import { RemoteSigningPage } from './components/RemoteSigningPage';
import { ArchivePage } from './components/ArchivePage';
import { Footer } from './components/Footer';
import { AuthOtpModal } from './components/AuthOtpModal';
import { CheckoutModal } from './components/CheckoutModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { SupportDrawer } from './components/SupportDrawer';
import { PrintPortalRoot, PrintSettingsModal } from './components/PrintPortalRoot';

const DeskoPlusToast: React.FC = () => {
  const { toastMessage } = useSanadino();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-5 end-5 z-[70] px-4 py-3 rounded-2xl bg-[#0F1E3D]/95 backdrop-blur-md text-white text-xs sm:text-sm font-semibold shadow-2xl border border-[#274685] max-w-[90vw]"
    >
      {toastMessage}
    </div>
  );
};

const MainRouterView: React.FC = () => {
  const { route } = useSanadino();

  switch (route.name) {
    case 'tool':
      return <UtilityToolPage toolId={route.toolId} />;
    case 'plan':
      return <PlanDetailsPage planId={route.planId} />;
    case 'blog':
      return <BlogArticlePage slug={route.slug} />;
    case 'legal':
      return <LegalPage legalType={route.legalType} />;
    case 'sign':
      return (
        <RemoteSigningPage
          trackingCode={route.trackingCode}
          payloadEncoded={route.payloadEncoded}
        />
      );
    case 'archive':
      return <ArchivePage />;
    case 'home':
    default:
      return (
        <>
          <HeroSection />
          <ContractStudio />
          <UtilitiesGrid />
          <PricingSection />
          <BlogCarousel />
        </>
      );
  }
};

export default function App() {
  return (
    <SanadinoProvider>
      <div
        id="app-shell"
        className="no-print min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#090D16] dark:text-slate-100 transition-colors duration-200"
      >
        <Header />
        <MobileDrawer />

        <main className="flex-1">
          <MainRouterView />
        </main>

        <Footer />

        {/* Interactive Modals & Drawers */}
        <AuthOtpModal />
        <CheckoutModal />
        <AdminPanelModal />
        <SupportDrawer />
        <PrintSettingsModal />
        <DeskoPlusToast />
      </div>

      {/* Dedicated Unscaled Print Portal Root (Direct Sibling After #app-shell) */}
      <PrintPortalRoot />
    </SanadinoProvider>
  );
}
