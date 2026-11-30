/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../context/AppContext';
import { ProgressRing } from '../components/ProgressRing';
import {
  Droplet,
  Heart,
  Flame,
  Award,
  Bell,
  Clock,
  Calendar,
  Building2,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DonorHomePage: React.FC = () => {
  const {
    currentDonor,
    toggleDonorAvailability,
    triggerIncomingAlert,
    isPhoneMockup,
  } = useApp();
  const navigate = useNavigate();

  // Donor details
  const {
    name,
    bloodGroup,
    isAvailable,
    isEligible,
    daysUntilEligible,
    eligibilityProgressPercent,
    nextEligibleDate,
    totalDonations,
    livesHelped,
    currentStreak,
    badges,
    donationHistory,
  } = currentDonor;

  return (
    <div className={`mx-auto ${isPhoneMockup ? 'max-w-md' : 'max-w-4xl'} px-4 py-6 pb-24 space-y-6`}>
      {/* Top Profile & Availability Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-zinc-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#9B111E] to-[#600A12] flex items-center justify-center text-white font-extrabold text-xl shadow-md">
                {bloodGroup}
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white ring-1 ring-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-[#2B2224]">{name}</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Verified Donor
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                Voluntary Universal Donor • Reliability: {currentDonor.reliabilityScore}%
              </p>
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="text-right">
            <button
              onClick={() => toggleDonorAvailability()}
              className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isAvailable ? 'bg-emerald-500' : 'bg-zinc-300'
              }`}
              role="switch"
              aria-checked={isAvailable}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isAvailable ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
            <div className="text-[11px] font-bold mt-1 text-zinc-600">
              {isAvailable ? (
                <span className="text-emerald-700">Available now</span>
              ) : (
                <span className="text-zinc-500">Offline</span>
              )}
            </div>
          </div>
        </div>

        {/* Incoming Emergency Dispatch Simulator Button */}
        <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
          <div className="text-xs text-zinc-600 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            <span>Test emergency wave routing on this device:</span>
          </div>
          <button
            onClick={triggerIncomingAlert}
            className="px-3.5 py-2 rounded-xl bg-[#9B111E] hover:bg-[#B31424] text-white font-bold text-xs shadow-sm transition active:scale-95 flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5 fill-white" />
            <span>Simulate Incoming Alert</span>
          </button>
        </div>
      </div>

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-zinc-200 shadow-xs text-center">
          <div className="w-8 h-8 rounded-xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center mx-auto mb-2">
            <Droplet className="w-4 h-4 fill-current" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#2B2224]">{totalDonations}</div>
          <div className="text-[11px] text-zinc-500 font-medium">Donations</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-zinc-200 shadow-xs text-center">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
            <Heart className="w-4 h-4 fill-current" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-700">{livesHelped}</div>
          <div className="text-[11px] text-zinc-500 font-medium">Lives Helped</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-zinc-200 shadow-xs text-center">
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-2">
            <Flame className="w-4 h-4 fill-current" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-700">{currentStreak}x</div>
          <div className="text-[11px] text-zinc-500 font-medium">Current Streak</div>
        </div>
      </div>

      {/* Eligibility Card with Progress Ring */}
      <div className="bg-gradient-to-br from-[#3B0A12] to-[#20050A] text-white rounded-3xl p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#9B111E] rounded-full blur-[80px] opacity-30 pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full bg-white/10 text-red-200 border border-white/10">
              Clinical Health Interval
            </span>
            <h3 className="text-lg sm:text-xl font-black text-white">
              {daysUntilEligible === 0 ? 'Eligible to Donate Today!' : `Eligible in ${daysUntilEligible} days`}
            </h3>
            <p className="text-xs text-zinc-300 max-w-sm leading-relaxed">
              Standard 90-day whole blood recovery window safeguards hemoglobin levels. Next scheduled donation window opens{' '}
              <strong className="text-white">{nextEligibleDate}</strong>.
            </p>
            <div className="pt-2 flex flex-wrap gap-2 justify-center sm:justify-start">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" /> Hemoglobin Valid (14.2 g/dL)
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-200 bg-red-950/60 px-2.5 py-1 rounded-lg border border-red-500/30">
                <Clock className="w-3.5 h-3.5" /> Universal RBC Match
              </span>
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-center">
            <ProgressRing
              radius={55}
              stroke={8}
              progress={eligibilityProgressPercent}
              color="#10B981"
              backgroundColor="rgba(255,255,255,0.15)"
            >
              <div className="text-center">
                <span className="text-base font-black text-white">{eligibilityProgressPercent}%</span>
                <span className="block text-[9px] uppercase font-bold text-zinc-300">Ready</span>
              </div>
            </ProgressRing>
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-zinc-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#9B111E]" />
              <span>Voluntary Lifesaver Badges</span>
            </h3>
            <p className="text-xs text-zinc-500">Non-monetary civic milestones and emergency badges</p>
          </div>
          <button
            onClick={() => navigate('/engagement')}
            className="text-xs font-bold text-[#9B111E] hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-3.5 rounded-2xl border transition-all ${
                badge.unlocked
                  ? 'bg-[#FFF8F8] border-[#9B111E]/20 text-[#2B2224]'
                  : 'bg-zinc-50 border-zinc-200 text-zinc-400 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    badge.unlocked
                      ? 'bg-[#FDECEC] text-[#9B111E]'
                      : 'bg-zinc-200 text-zinc-500'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                {badge.unlocked ? (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Unlocked
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-zinc-400">Locked</span>
                )}
              </div>
              <h4 className="text-xs font-bold text-[#2B2224] truncate">{badge.name}</h4>
              <p className="text-[10px] text-zinc-500 mt-1 line-clamp-2 leading-tight">
                {badge.description}
              </p>
              {badge.earnedDate && (
                <div className="mt-2 text-[9px] font-semibold text-zinc-400">
                  Earned {badge.earnedDate}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Donation History List */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-zinc-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-[#9B111E]" />
            <span>Donation History & Certificates</span>
          </h3>
          <span className="text-xs text-zinc-500">{donationHistory.length} Recorded Visits</span>
        </div>

        <div className="space-y-3">
          {donationHistory.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-zinc-50 hover:bg-[#FFF9F9] border border-zinc-200 hover:border-[#9B111E]/30 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#9B111E] text-white">
                      {item.bloodGroup}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-[#2B2224]">{item.hospitalName}</h4>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1 flex items-center gap-2">
                    <span>{item.date}</span>
                    <span>•</span>
                    <span>{item.component} ({item.units} unit)</span>
                  </p>
                  <p className="text-xs text-zinc-700 italic mt-1 bg-white p-2 rounded-lg border border-zinc-200">
                    "{item.impactNote}"
                  </p>
                </div>

                <div className="text-left sm:text-right shrink-0 pt-2 sm:pt-0">
                  <span className="text-[10px] font-mono text-zinc-500 block">ID: {item.certificateId}</span>
                  <button
                    onClick={() => navigate('/engagement')}
                    className="mt-1 text-xs font-bold text-[#9B111E] hover:underline"
                  >
                    View Certificate
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
