/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  MapPin,
  Bell,
  Moon,
  Download,
  Trash2,
  Lock,
  PhoneCall,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

export const PrivacyConsentPage: React.FC = () => {
  const { privacySettings, updatePrivacySettings, showToast, currentDonor, isPhoneMockup } = useApp();

  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);

  const handleExportData = () => {
    const dataToExport = {
      exportDate: new Date().toISOString(),
      donorProfile: {
        id: currentDonor.id,
        name: currentDonor.name,
        bloodGroup: currentDonor.bloodGroup,
        totalDonations: currentDonor.totalDonations,
        livesHelped: currentDonor.livesHelped,
        history: currentDonor.donationHistory,
      },
      privacySettings,
      disclaimer: 'Hemos Voluntary Blood Network Data Export - HIPAA/GDPR simulated bundle',
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hemos-data-export-${currentDonor.id}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showToast('Data Exported', 'Simulated encrypted JSON archive downloaded', 'success');
  };

  const handleConfirmDelete = () => {
    setShowDeleteModal(false);
    showToast('Account Removal Requested', 'Account marked for anonymization and deletion', 'warning');
  };

  return (
    <div className={`mx-auto ${isPhoneMockup ? 'max-w-md' : 'max-w-3xl'} px-4 py-6 pb-24 space-y-6`}>
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#9B111E]">
            User Rights & Consent
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 font-bold text-emerald-800">
            Zero-Tracking Policy
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-[#2B2224] mt-1">
          Privacy Controls & Consent Matrix
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500">
          Control how your location is shared during emergency waves and customize fallback notification triggers.
        </p>
      </div>

      {/* 1. Location Sharing Granularity */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-extrabold text-[#2B2224]">Location Resolution & Privacy Radius</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Protect your exact home or workplace coordinate during public search indexing.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <div className="font-bold text-xs text-zinc-800">Coarse Location Only (Recommended)</div>
              <p className="text-[11px] text-zinc-500">
                Only shares fuzzy radius (~2 km offset). Exact location is revealed only after you mutually accept a critical dispatch.
              </p>
            </div>
            <input
              type="checkbox"
              checked={privacySettings.coarseLocationOnly}
              onChange={(e) => updatePrivacySettings({ coarseLocationOnly: e.target.checked })}
              className="w-5 h-5 rounded text-[#9B111E] focus:ring-[#9B111E] accent-[#9B111E]"
            />
          </label>
        </div>
      </div>

      {/* 2. Notification Channels & Escalation */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-extrabold text-[#2B2224]">Emergency Notification Escalation</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Multi-channel delivery sequence for life-critical blood requests.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <label className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 bg-white hover:bg-zinc-50 cursor-pointer">
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-zinc-500" />
              <div>
                <span className="text-xs font-bold text-zinc-800">Push Notifications (Firebase FCM)</span>
                <span className="block text-[11px] text-zinc-500">Fast instant in-app alerts on mobile & web</span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={privacySettings.pushNotifications}
              onChange={(e) => updatePrivacySettings({ pushNotifications: e.target.checked })}
              className="w-4 h-4 rounded text-[#9B111E] focus:ring-[#9B111E] accent-[#9B111E]"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 bg-white hover:bg-zinc-50 cursor-pointer">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-4 h-4 text-zinc-500" />
              <div>
                <span className="text-xs font-bold text-zinc-800">SMS Fallback (Twilio Gateway)</span>
                <span className="block text-[11px] text-zinc-500">Sent if push notification unread after 180 seconds</span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={privacySettings.smsFallback}
              onChange={(e) => updatePrivacySettings({ smsFallback: e.target.checked })}
              className="w-4 h-4 rounded text-[#9B111E] focus:ring-[#9B111E] accent-[#9B111E]"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 bg-white hover:bg-zinc-50 cursor-pointer">
            <div className="flex items-center gap-3">
              <PhoneCall className="w-4 h-4 text-red-600" />
              <div>
                <span className="text-xs font-bold text-zinc-800">Urgent Automated Voice IVR</span>
                <span className="block text-[11px] text-zinc-500">Triggered only for Code-Red massive trauma cases</span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={privacySettings.voiceCallUrgent}
              onChange={(e) => updatePrivacySettings({ voiceCallUrgent: e.target.checked })}
              className="w-4 h-4 rounded text-[#9B111E] focus:ring-[#9B111E] accent-[#9B111E]"
            />
          </label>
        </div>
      </div>

      {/* 3. Quiet Hours */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <Moon className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#2B2224]">Quiet Hours (Do Not Disturb)</h3>
              <input
                type="checkbox"
                checked={privacySettings.quietHoursEnabled}
                onChange={(e) => updatePrivacySettings({ quietHoursEnabled: e.target.checked })}
                className="w-5 h-5 rounded text-[#9B111E] focus:ring-[#9B111E] accent-[#9B111E]"
              />
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Silence non-critical elective dispatches while sleeping.
            </p>
          </div>
        </div>

        {privacySettings.quietHoursEnabled && (
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-[11px] font-bold text-zinc-600 mb-1">Start Time</label>
              <input
                type="time"
                value={privacySettings.quietHoursStart}
                onChange={(e) => updatePrivacySettings({ quietHoursStart: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-zinc-600 mb-1">End Time</label>
              <input
                type="time"
                value={privacySettings.quietHoursEnd}
                onChange={(e) => updatePrivacySettings({ quietHoursEnd: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs font-semibold"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Data Ownership & Deletion */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold text-[#2B2224]">Data Portability & Erasure</h3>
        <p className="text-xs text-zinc-500">
          Under Hemos privacy charters, your blood health profile and historical timeline remain under your control.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleExportData}
            className="px-4 py-2.5 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-xs font-bold text-zinc-700 transition flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-[#9B111E]" />
            <span>Export My Data (.JSON)</span>
          </button>

          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete My Account</span>
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-zinc-200 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="font-extrabold text-base text-[#2B2224]">Confirm Account Removal</h3>
              <p className="text-xs text-zinc-500 mt-1">
                This will purge your phone credentials and anonymize historical donation logs in accordance with medical records retention regulations.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="py-2.5 px-3 rounded-xl border border-zinc-300 text-xs font-bold text-zinc-700 hover:bg-zinc-100"
              >
                Keep Account
              </button>
              <button
                onClick={handleConfirmDelete}
                className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs"
              >
                Delete & Purge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
