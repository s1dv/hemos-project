/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import {
  Droplet,
  Flame,
  ShieldCheck,
  Radio,
  Clock,
  HeartHandshake,
  Users,
  Smartphone,
  ChevronRight,
  MapPin,
  CheckCircle2,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { setRole, loginUser, showToast } = useApp();
  const navigate = useNavigate();

  const [phone, setPhone] = useState<string>('9876543210');
  const [otp, setOtp] = useState<string>('123456');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState<boolean>(false);

  const handleRoleSelect = (role: UserRole, targetRoute: string) => {
    setRole(role);
    navigate(targetRoute);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      showToast('Invalid Phone', 'Please provide a 10-digit number', 'warning');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
      showToast('OTP Dispatched', 'Simulated via Twilio SMS: Code 123456 ready', 'info');
    }, 500);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      loginUser(phone);
      setRole('donor');
      navigate('/donor');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#2B2224]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#3B0A12] via-[#24060B] to-[#120306] text-white pt-12 pb-20 px-4 sm:px-6">
        {/* Ambient radial glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#9B111E] rounded-full blur-[140px] opacity-30 pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-[#B31424] rounded-full blur-[160px] opacity-25 pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs text-red-200 mb-6 font-semibold">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
            <span>Simulated Emergency Response Network • Twilio SMS Fallback</span>
          </div>

          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Tagline & CTA */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">
                Find the right blood donor in{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-rose-300 to-red-200 underline decoration-[#9B111E]">
                  minutes
                </span>
                .
              </h1>
              <p className="text-base sm:text-lg text-zinc-300 max-w-xl font-normal leading-relaxed">
                Hemos dispatches rapid 3 km, 6 km, and 10 km geo-wave emergency alerts to verified voluntary donors, seamlessly falling back from push to SMS and voice calls.
              </p>

              {/* Major CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => {
                    setRole('requester');
                    navigate('/create-request');
                  }}
                  className="px-6 py-4 rounded-2xl bg-[#9B111E] hover:bg-[#B31424] text-white font-black text-sm tracking-wide shadow-xl shadow-red-950/60 transition transform hover:-translate-y-0.5 active:scale-95 flex items-center gap-2.5"
                >
                  <Flame className="w-5 h-5 fill-white" />
                  <span>EMERGENCY? REQUEST BLOOD</span>
                </button>

                <button
                  onClick={() => {
                    setRole('donor');
                    navigate('/donor');
                  }}
                  className="px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-sm transition transform hover:-translate-y-0.5 flex items-center gap-2"
                >
                  <HeartHandshake className="w-4 h-4 text-red-300" />
                  <span>Donor Dashboard</span>
                </button>
              </div>

              {/* Quick stats pills */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-white/10 max-w-lg">
                <div>
                  <div className="text-2xl font-black text-white">7.2 min</div>
                  <div className="text-xs text-zinc-400">Avg. Donor Match</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-emerald-400">94.6%</div>
                  <div className="text-xs text-zinc-400">Fulfilment Rate</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-red-300">1,420+</div>
                  <div className="text-xs text-zinc-400">Voluntary Donors</div>
                </div>
              </div>
            </div>

            {/* Right: Mock Phone + OTP Card */}
            <div className="lg:col-span-5">
              <div className="bg-white text-[#2B2224] rounded-3xl p-6 sm:p-7 shadow-2xl border border-zinc-200 relative overflow-hidden">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-100 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FDECEC] flex items-center justify-center text-[#9B111E]">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-[#2B2224]">Quick Mock Login</h3>
                      <p className="text-xs text-zinc-500">Simulated via Twilio SMS</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    No Password
                  </span>
                </div>

                {step === 'phone' ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
                        Your Mobile Phone
                      </label>
                      <div className="flex rounded-xl border border-zinc-300 focus-within:ring-2 focus-within:ring-[#9B111E]/40 overflow-hidden">
                        <span className="bg-zinc-100 px-3.5 py-3 text-sm font-semibold text-zinc-700 border-r border-zinc-300 flex items-center">
                          +91
                        </span>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="9876543210"
                          maxLength={10}
                          className="w-full px-3 py-3 text-sm font-medium focus:outline-none"
                          required
                        />
                      </div>
                      <p className="text-[11px] text-zinc-500 mt-1.5">
                        Enter any 10 digits to simulate donor or requester access.
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FDECEC] border border-[#9B111E]/20 text-xs text-[#9B111E] flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Voluntary donor privacy protected. Your full number is never shared publicly.</span>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3.5 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white font-bold text-sm shadow-md transition"
                    >
                      {loading ? 'Dispatching Twilio SMS...' : 'Send 6-Digit OTP'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-600">
                          6-Digit Verification Code
                        </label>
                        <button
                          type="button"
                          onClick={() => setStep('phone')}
                          className="text-xs text-[#9B111E] font-semibold hover:underline"
                        >
                          Change Number
                        </button>
                      </div>
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="123456"
                        maxLength={6}
                        className="w-full text-center tracking-[0.5em] text-2xl font-mono font-black py-3 rounded-xl border-2 border-zinc-300 focus:outline-none focus:border-[#9B111E]"
                        autoFocus
                      />
                      <p className="text-xs text-emerald-700 font-semibold mt-2 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Simulated via Twilio SMS: Any 6 digits work!
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3.5 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white font-bold text-sm shadow-md transition"
                    >
                      {loading ? 'Verifying...' : 'Sign In as Voluntary Donor'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Switcher Matrix */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 relative z-20">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-zinc-200">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-[11px] uppercase tracking-widest font-extrabold text-[#9B111E]">
              Prototype Role Switcher
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#2B2224] mt-1">
              Explore Hemos from all 4 stakeholders
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Select any role below to experience tailored workflows, navigation, and live engines.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Donor */}
            <div
              onClick={() => handleRoleSelect('donor', '/donor')}
              className="group p-5 rounded-2xl border-2 border-zinc-100 hover:border-[#9B111E] bg-[#FAFAFA] hover:bg-[#FFF5F5] transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center font-bold mb-3 group-hover:scale-110 transition-transform">
                  <Droplet className="w-5 h-5 fill-current" />
                </div>
                <h4 className="font-extrabold text-sm text-[#2B2224]">1. Donor</h4>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Toggle availability, check countdown ring, view streak badges, and test incoming alert popups.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#9B111E]">
                <span>Launch Donor Hub</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Requester */}
            <div
              onClick={() => handleRoleSelect('requester', '/create-request')}
              className="group p-5 rounded-2xl border-2 border-zinc-100 hover:border-[#9B111E] bg-[#FAFAFA] hover:bg-[#FFF5F5] transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center font-bold mb-3 group-hover:scale-110 transition-transform">
                  <Flame className="w-5 h-5 fill-current" />
                </div>
                <h4 className="font-extrabold text-sm text-[#2B2224]">2. Requester (Family)</h4>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Submit urgency criteria, initiate wave broadcasts, track matched donors and live chat.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#9B111E]">
                <span>Request Blood</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Hospital */}
            <div
              onClick={() => handleRoleSelect('hospital', '/hospital')}
              className="group p-5 rounded-2xl border-2 border-zinc-100 hover:border-[#9B111E] bg-[#FAFAFA] hover:bg-[#FFF5F5] transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center font-bold mb-3 group-hover:scale-110 transition-transform">
                  <Clock className="w-5 h-5 text-[#9B111E]" />
                </div>
                <h4 className="font-extrabold text-sm text-[#2B2224]">3. Hospital / Blood Bank</h4>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Desktop sidebar layout, verify admissions, track cryo-inventory with low/expiry alerts.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#9B111E]">
                <span>Open Hospital Desk</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Admin */}
            <div
              onClick={() => handleRoleSelect('admin', '/admin')}
              className="group p-5 rounded-2xl border-2 border-zinc-100 hover:border-[#9B111E] bg-[#FAFAFA] hover:bg-[#FFF5F5] transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center font-bold mb-3 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-5 h-5 text-[#9B111E]" />
                </div>
                <h4 className="font-extrabold text-sm text-[#2B2224]">4. Admin & Security</h4>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Real-time KPI graphs, verification queues, anti-commercial abuse reports, and audit logs.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#9B111E]">
                <span>Admin Console</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center">
              <Radio className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[#2B2224]">Wave-Based Dispatch</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Prevents donor notification fatigue by notifying the closest 3 km radius first, expanding to 6 km and 10 km only if unfulfilled.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[#2B2224]">Anti-Commercial Ethics</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Strict voluntary donation policy. No monetary payment requests permitted. Abuse reporting and automated security audit logs safeguard patients.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[#2B2224]">Omni-Channel Fallback</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              High delivery reliability: If FCM Push is not opened within 180 seconds, Twilio SMS takes over, followed by automated IVR call escalation.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
