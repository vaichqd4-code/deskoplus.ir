import React from 'react';
import { SanadinoProvider, useSanadino } from './context/SanadinoContext';
import { Header } from './components/Header';
import { MobileDrawer } from './components/MobileDrawer';
import { HeroSection } from './components/HeroSection';
import { ContractStudio } from './components/ContractStudio';
import { UtilitiesGrid } from './components/UtilitiesGrid';
import { PricingSection } from './components/PricingSection';
import { BlogCarousel } from './components/BlogCarousel';
import { Footer } from './components/Footer';
import { AuthOtpModal } from './components/AuthOtpModal';
import { CheckoutModal } from './components/CheckoutModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { SupportDrawer } from './components/SupportDrawer';
import { LegalModal } from './components/LegalModal';
import { BlogReaderModal } from './components/BlogReaderModal';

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

export default function App() {
  return (
    <SanadinoProvider>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#090D16] dark:text-slate-100 transition-colors duration-200">
        <Header />
        <MobileDrawer />

        <main className="flex-1">
          <HeroSection />
          <ContractStudio />
          <UtilitiesGrid />
          <PricingSection />
          <BlogCarousel />
        </main>

        <Footer />

        {/* Interactive Modals & Drawers */}
        <AuthOtpModal />
        <CheckoutModal />
        <AdminPanelModal />
        <SupportDrawer />
        <LegalModal />
        <BlogReaderModal />
        <DeskoPlusToast />
      </div>
    </SanadinoProvider>
  );
}
