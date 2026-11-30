/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { EmergencyAlertModal } from './components/EmergencyAlertModal';

// Pages
import { LandingPage } from './pages/LandingPage';
import { DonorHomePage } from './pages/DonorHomePage';
import { CreateRequestPage } from './pages/CreateRequestPage';
import { RequestTrackingPage } from './pages/RequestTrackingPage';
import { DonorFinderPage } from './pages/DonorFinderPage';
import { BloodInventoryPage } from './pages/BloodInventoryPage';
import { HospitalDashboardPage } from './pages/HospitalDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { EngagementCentrePage } from './pages/EngagementCentrePage';
import { PrivacyConsentPage } from './pages/PrivacyConsentPage';
import { ArchitecturePage } from './pages/ArchitecturePage';

const AppLayout: React.FC = () => {
  const { role, isPhoneMockup } = useApp();

  const isDesktopRole = role === 'hospital' || role === 'admin';
  const isMobileRole = role === 'donor' || role === 'requester';

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9FB] text-[#2B2224] selection:bg-[#9B111E] selection:text-white">
      {/* Top Navbar with Role Switcher & Disclaimer */}
      <Navbar />

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-x-hidden">
        {/* Left Sidebar for Hospital and Admin roles */}
        {isDesktopRole && <Sidebar />}

        <main className="flex-1 flex flex-col min-w-0">
          {/* If Donor/Requester has Phone Mockup frame enabled */}
          {isMobileRole && isPhoneMockup ? (
            <div className="flex-1 py-8 px-4 flex items-center justify-center bg-zinc-900/10">
              {/* Smartphone Frame Shell */}
              <div className="relative w-full max-w-[400px] h-[820px] bg-white rounded-[44px] shadow-2xl border-[10px] border-zinc-900 flex flex-col overflow-hidden ring-4 ring-zinc-800/20">
                {/* Speaker & Camera Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-zinc-900 rounded-b-2xl z-30 flex items-center justify-center">
                  <div className="w-10 h-1 bg-zinc-700 rounded-full mb-1"></div>
                </div>

                {/* Mobile Status Bar */}
                <div className="pt-2 px-6 h-8 flex justify-between items-center text-[10px] font-bold text-zinc-800 z-20 shrink-0">
                  <span>09:41</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px]">5G</span>
                    <span className="w-4 h-2 rounded-xs border border-zinc-700 inline-block p-0.5">
                      <span className="block h-full bg-zinc-800 rounded-2xs w-3"></span>
                    </span>
                  </div>
                </div>

                {/* Inner Screen Scroll View */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden">
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/donor" element={<DonorHomePage />} />
                    <Route path="/create-request" element={<CreateRequestPage />} />
                    <Route path="/tracking" element={<RequestTrackingPage />} />
                    <Route path="/finder" element={<DonorFinderPage />} />
                    <Route path="/inventory" element={<BloodInventoryPage />} />
                    <Route path="/hospital" element={<HospitalDashboardPage />} />
                    <Route path="/admin" element={<AdminDashboardPage />} />
                    <Route path="/engagement" element={<EngagementCentrePage />} />
                    <Route path="/privacy" element={<PrivacyConsentPage />} />
                    <Route path="/architecture" element={<ArchitecturePage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </div>

                {/* Mobile Bottom Navigation Bar */}
                <BottomNav />
              </div>
            </div>
          ) : (
            /* Normal Responsive Layout */
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/donor" element={<DonorHomePage />} />
                <Route path="/create-request" element={<CreateRequestPage />} />
                <Route path="/tracking" element={<RequestTrackingPage />} />
                <Route path="/finder" element={<DonorFinderPage />} />
                <Route path="/inventory" element={<BloodInventoryPage />} />
                <Route path="/hospital" element={<HospitalDashboardPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/engagement" element={<EngagementCentrePage />} />
                <Route path="/privacy" element={<PrivacyConsentPage />} />
                <Route path="/architecture" element={<ArchitecturePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav (when phone mockup is disabled) */}
      {isMobileRole && !isPhoneMockup && <BottomNav />}

      {/* Global Simulated Incoming Emergency Alert Modal (Donor view) */}
      <EmergencyAlertModal />

      {/* Toast Drawer */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppLayout />
      </AppProvider>
    </BrowserRouter>
  );
}
