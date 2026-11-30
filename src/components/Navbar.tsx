/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { UserRole } from '../types';
import {
  Droplet,
  Smartphone,
  Monitor,
  Flame,
  UserCheck,
  LogOut,
  LogIn,
  Shield,
  Hospital,
  Heart,
  ChevronDown,
  Info,
  Download,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    role,
    setRole,
    isLoggedIn,
    userPhone,
    loginUser,
    logoutUser,
    isPhoneMockup,
    setIsPhoneMockup,
    showToast,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [phoneInput, setPhoneInput] = useState<string>('9876543210');
  const [otpInput, setOtpInput] = useState<string>('123456');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    showToast('Role Switched', `Active view is now set to ${newRole.toUpperCase()}`, 'info');

    // Route to appropriate initial page
    if (newRole === 'donor') {
      navigate('/donor');
    } else if (newRole === 'requester') {
      navigate('/create-request');
    } else if (newRole === 'hospital') {
      navigate('/hospital');
    } else if (newRole === 'admin') {
      navigate('/admin');
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput || phoneInput.length < 10) {
      showToast('Validation Error', 'Please enter a valid 10-digit mobile number', 'warning');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep('otp');
      showToast('OTP Dispatched', 'Simulated via Twilio SMS: Use code 123456 (or any 6 digits)', 'info');
    }, 600);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpInput || otpInput.length < 4) {
      showToast('Validation Error', 'Enter any 6-digit verification code', 'warning');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      loginUser(phoneInput);
      setShowLoginModal(false);
      setStep('phone');
    }, 500);
  };

  return (
    <>
      {/* Persistent Medical Disclaimer Bar */}
      <div className="bg-[#3B0A12] text-[#FDECEC] px-4 py-1 text-[11px] text-center font-medium border-b border-[#9B111E]/40 flex items-center justify-center gap-1.5 shadow-sm">
        <Info className="w-3.5 h-3.5 text-red-300 shrink-0" />
        <span>Hemos connects people; hospitals and blood banks perform medical screening.</span>
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & Brand */}
          <div
            onClick={() => navigate('/')}
            className="flex items-center gap-2 cursor-pointer group shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-[#9B111E] flex items-center justify-center text-white shadow-md shadow-red-950/20 group-hover:scale-105 transition-transform">
              <Droplet className="w-5 h-5 fill-white stroke-none" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight text-[#2B2224]">Hemos</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#FDECEC] text-[#9B111E] border border-[#9B111E]/20">
                  Demo
                </span>
              </div>
              <span className="hidden sm:block text-[10px] text-zinc-600 font-medium leading-none">
                Emergency Blood Finder
              </span>
            </div>
          </div>

          {/* Center Navigation Shortcuts (for quick test jumps) */}
          <div className="hidden lg:flex items-center gap-1 text-xs font-semibold text-zinc-600">
            <button
              onClick={() => {
                setRole('donor');
                navigate('/donor');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                location.pathname === '/donor' ? 'bg-[#FDECEC] text-[#9B111E]' : 'hover:bg-zinc-100'
              }`}
            >
              Donor Hub
            </button>
            <button
              onClick={() => {
                setRole('requester');
                navigate('/create-request');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                location.pathname === '/create-request' ? 'bg-[#FDECEC] text-[#9B111E]' : 'hover:bg-zinc-100'
              }`}
            >
              Request Form
            </button>
            <button
              onClick={() => navigate('/finder')}
              className={`px-3 py-1.5 rounded-lg transition ${
                location.pathname === '/finder' ? 'bg-[#FDECEC] text-[#9B111E]' : 'hover:bg-zinc-100'
              }`}
            >
              Donor Finder & Map
            </button>
            <button
              onClick={() => navigate('/tracking')}
              className={`px-3 py-1.5 rounded-lg transition ${
                location.pathname === '/tracking' ? 'bg-[#FDECEC] text-[#9B111E]' : 'hover:bg-zinc-100'
              }`}
            >
              Live Dispatch
            </button>
            <button
              onClick={() => {
                setRole('hospital');
                navigate('/hospital');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                location.pathname === '/hospital' ? 'bg-[#FDECEC] text-[#9B111E]' : 'hover:bg-zinc-100'
              }`}
            >
              Hospital Desk
            </button>
            <button
              onClick={() => {
                setRole('admin');
                navigate('/admin');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                location.pathname === '/admin' ? 'bg-[#FDECEC] text-[#9B111E]' : 'hover:bg-zinc-100'
              }`}
            >
              Admin
            </button>
            <button
              onClick={() => navigate('/architecture')}
              className={`px-3 py-1.5 rounded-lg transition ${
                location.pathname === '/architecture' ? 'bg-[#FDECEC] text-[#9B111E]' : 'hover:bg-zinc-100'
              }`}
            >
              Architecture
            </button>
          </div>

          {/* Right Controls: Role Switcher, Emergency Button, Device Toggle & Auth */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Download Project ZIP */}
            <a
              href="/hemos-project-source.zip"
              download="hemos-project-source.zip"
              title="Download full project source code as ZIP"
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:text-[#9B111E] hover:border-[#9B111E]/40 hover:bg-[#FFF5F5] transition shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-[#9B111E]" />
              <span>Export ZIP</span>
            </a>

            {/* Big Red Emergency Blood Button */}
            <button
              onClick={() => {
                setRole('requester');
                navigate('/create-request');
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#9B111E] hover:bg-[#B31424] text-white font-bold text-xs shadow-md shadow-red-900/20 active:scale-95 transition"
            >
              <Flame className="w-3.5 h-3.5 fill-white" />
              <span>Emergency? Request</span>
            </button>

            {/* Mobile View Toggle */}
            {(role === 'donor' || role === 'requester') && (
              <button
                onClick={() => setIsPhoneMockup(!isPhoneMockup)}
                title={isPhoneMockup ? 'Switch to Full Width View' : 'Preview in Mobile Phone Frame'}
                className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 transition"
              >
                {isPhoneMockup ? (
                  <>
                    <Monitor className="w-3.5 h-3.5 text-[#9B111E]" />
                    <span>Full Width</span>
                  </>
                ) : (
                  <>
                    <Smartphone className="w-3.5 h-3.5 text-[#9B111E]" />
                    <span>Phone Frame</span>
                  </>
                )}
              </button>
            )}

            {/* Role Dropdown Selector */}
            <div className="relative">
              <label htmlFor="role-select" className="sr-only">
                Select Active Role
              </label>
              <select
                id="role-select"
                value={role}
                onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                className="text-xs font-semibold bg-[#FDECEC] text-[#9B111E] border border-[#9B111E]/30 rounded-xl px-2.5 py-2 pr-7 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#9B111E]/40"
              >
                <option value="donor">Role: Donor</option>
                <option value="requester">Role: Requester (Family)</option>
                <option value="hospital">Role: Hospital / Blood Bank</option>
                <option value="admin">Role: Admin & Security</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#9B111E] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Mock Login / User Profile */}
            {isLoggedIn ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:bg-zinc-100"
                  title="Phone + OTP Profile"
                >
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden xl:inline">+91 {userPhone.slice(-4)}</span>
                </button>
                <button
                  onClick={logoutUser}
                  title="Logout Mock Session"
                  className="p-1.5 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mock Phone + OTP Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#FDECEC] flex items-center justify-center text-[#9B111E]">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#2B2224]">Phone + OTP Login</h3>
                  <p className="text-[11px] text-zinc-500">Simulated via Twilio SMS</p>
                </div>
              </div>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-zinc-400 hover:text-zinc-600 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            {step === 'phone' ? (
              <form onSubmit={handleSendOtp} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Mobile Phone Number
                  </label>
                  <div className="flex rounded-xl border border-zinc-300 overflow-hidden focus-within:ring-2 focus-within:ring-[#9B111E]/30">
                    <span className="bg-zinc-100 px-3 py-2 text-xs font-medium text-zinc-600 border-r border-zinc-300 flex items-center">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="9876543210"
                      maxLength={10}
                      className="w-full px-3 py-2 text-xs focus:outline-none"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Demo mode: any 10-digit number is accepted.
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                  ⚡ Twilio SMS Gateway simulation active. Instant code generation.
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white font-semibold text-xs transition shadow-sm"
                >
                  {isSubmitting ? 'Sending SMS...' : 'Send 6-Digit OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="mt-4 space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-zinc-700">Enter OTP Code</label>
                    <button
                      type="button"
                      onClick={() => setStep('phone')}
                      className="text-[11px] text-[#9B111E] hover:underline"
                    >
                      Change Number
                    </button>
                  </div>
                  <input
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="123456"
                    maxLength={6}
                    className="w-full text-center tracking-widest text-lg font-mono font-bold py-2.5 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#9B111E]/40"
                    autoFocus
                    required
                  />
                  <p className="text-[11px] text-emerald-700 font-medium mt-1">
                    ✓ Simulated via Twilio SMS (Any 6-digit code works)
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white font-semibold text-xs transition shadow-sm"
                >
                  {isSubmitting ? 'Verifying...' : 'Verify & Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
