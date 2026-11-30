/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import {
  Award,
  Calendar,
  Bell,
  Heart,
  Download,
  Share2,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Shield,
  MapPin,
  Clock,
  Sparkles,
} from 'lucide-react';

export const EngagementCentrePage: React.FC = () => {
  const { camps, toggleCampRsvp, currentDonor, isPhoneMockup, showToast } = useApp();

  const [selectedCertificate, setSelectedCertificate] = useState(
    currentDonor.donationHistory[0] || {
      id: 'dh-1',
      date: '15 Dec 2025',
      hospitalName: 'St. Jude Metropolitan Hospital',
      bloodGroup: 'O-',
      component: 'Whole blood',
      units: 1,
      impactNote: 'Critical pediatric trauma emergency in ICU-B',
      certificateId: 'HM-CERT-2025-8841',
    }
  );

  const handleDownloadCertificate = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#9B111E', '#FDECEC', '#10B981', '#F59E0B'],
    });
    showToast(
      'Certificate Generated',
      `Certificate ${selectedCertificate.certificateId} ready for save/print`,
      'success'
    );
  };

  return (
    <div className={`mx-auto ${isPhoneMockup ? 'max-w-md' : 'max-w-4xl'} px-4 py-6 pb-24 space-y-6`}>
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#9B111E]">
              Voluntary Lifesaver Community
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#FDECEC] font-bold text-[#9B111E]">
              Civic Engagement
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#2B2224] mt-1">
            Donor Engagement & Lifesaver Honors
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Upcoming voluntary camps, health intervals, and clinical impact certificates.
          </p>
        </div>
      </div>

      {/* Strict Non-Monetary Disclaimer */}
      <div className="p-4 rounded-2xl bg-[#FFF8F8] border border-[#9B111E]/20 text-xs text-[#9B111E] flex items-start gap-3 shadow-xs">
        <Heart className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold block text-sm">Strictly Non-Monetary Honors</strong>
          All badges, certificates, and recognition within Hemos are purely voluntary and civic. We strictly prohibit commercial payments, financial incentives, or cash rewards for blood donations.
        </div>
      </div>

      {/* Reminders & Health Tips */}
      <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs space-y-3">
        <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#9B111E]" />
          <span>Health Guidance & Reminders</span>
        </h3>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-zinc-800">Hydration & Iron Intake</h4>
              <p className="text-zinc-500 text-[11px] mt-0.5">
                Drink 500 mL water prior to any donation call. Include leafy greens and lentils to maintain ferritin levels.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[#9B111E] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-zinc-800">Next Scheduled Window</h4>
              <p className="text-zinc-500 text-[11px] mt-0.5">
                Eligible for your 9th voluntary whole blood donation on <strong>{currentDonor.nextEligibleDate}</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Donation Camps with RSVP */}
      <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#9B111E]" />
              <span>Upcoming Voluntary Blood Camps</span>
            </h3>
            <p className="text-xs text-zinc-500">Organized in collaboration with verified medical banks</p>
          </div>
        </div>

        <div className="space-y-3">
          {camps.map((camp) => (
            <div
              key={camp.id}
              className="p-4 rounded-2xl bg-zinc-50 hover:bg-[#FFF9F9] border border-zinc-200 hover:border-[#9B111E]/30 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-[#2B2224]">{camp.title}</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-200 text-zinc-700">
                    {camp.targetBeds} Beds
                  </span>
                </div>
                <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{camp.location}</span>
                  <span>•</span>
                  <span>{camp.organizer}</span>
                </p>
                <p className="text-xs text-zinc-600 flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#9B111E]" />
                  <span>{camp.date} ({camp.time})</span>
                  <span>•</span>
                  <span className="text-emerald-700">{camp.attendeeCount} RSVPs Confirmed</span>
                </p>
              </div>

              <div className="shrink-0 pt-2 sm:pt-0">
                <button
                  onClick={() => toggleCampRsvp(camp.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs ${
                    camp.rsvpd
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-[#9B111E] text-white hover:bg-[#830E19]'
                  }`}
                >
                  {camp.rsvpd ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>RSVP Confirmed</span>
                    </>
                  ) : (
                    <>
                      <span>RSVP to Attend</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Downloadable Certificate Preview */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-zinc-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#9B111E]" />
              <span>Official Certificate of Voluntary Transfusion</span>
            </h3>
            <p className="text-xs text-zinc-500">Verified clinical impact citation</p>
          </div>

          <button
            onClick={handleDownloadCertificate}
            className="px-3 py-2 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>

        {/* Certificate Decorative Card */}
        <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#FFFDFD] to-[#FFF5F5] border-4 border-double border-[#9B111E]/40 text-center space-y-4 shadow-sm overflow-hidden">
          {/* Subtle watermark */}
          <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
            <Heart className="w-72 h-72 text-[#9B111E]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FDECEC] text-[#9B111E] text-[10px] font-black tracking-widest uppercase">
            <Sparkles className="w-3 h-3" /> Hemos Voluntary Life Certificate
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#3B0A12] tracking-wide">
            Certificate of Recognition
          </h2>

          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            This token of deep civic gratitude is awarded to
          </p>

          <div className="text-xl sm:text-2xl font-black text-[#9B111E] border-b-2 border-[#9B111E]/30 inline-block px-8 pb-1">
            {currentDonor.name}
          </div>

          <p className="text-xs sm:text-sm text-zinc-700 max-w-lg mx-auto leading-relaxed">
            for voluntarily donating <strong>{selectedCertificate.units} Unit(s) of {selectedCertificate.bloodGroup} {selectedCertificate.component}</strong> on <strong>{selectedCertificate.date}</strong> at <strong>{selectedCertificate.hospitalName}</strong>, playing a decisive role in emergency patient survival.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-500 border-t border-zinc-200/80 max-w-lg mx-auto gap-2">
            <div>
              <span className="block font-mono font-bold text-zinc-800">{selectedCertificate.certificateId}</span>
              <span>Verification Token</span>
            </div>
            <div className="text-center sm:text-right">
              <span className="font-serif italic font-bold text-zinc-800 block text-xs">Medical Superintendent</span>
              <span>St. Jude Blood Bank Division</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
