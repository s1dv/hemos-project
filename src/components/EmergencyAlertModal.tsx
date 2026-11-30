/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Flame, MapPin, Clock, Hospital, AlertTriangle, ShieldCheck, HeartHandshake, X } from 'lucide-react';

export const EmergencyAlertModal: React.FC = () => {
  const { incomingAlert, acceptIncomingAlert, declineIncomingAlert } = useApp();
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState<number>(45);

  useEffect(() => {
    if (!incomingAlert) return;
    setTimeLeft(45);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          declineIncomingAlert();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [incomingAlert]);

  if (!incomingAlert) return null;

  const handleAccept = () => {
    acceptIncomingAlert();
    navigate('/tracking');
  };

  const handleDecline = () => {
    declineIncomingAlert();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#18080B] border-2 border-[#9B111E] rounded-3xl p-6 sm:p-8 text-white shadow-2xl overflow-hidden ring-4 ring-[#9B111E]/30">
        {/* Urgent beacon background glow */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#9B111E] rounded-full blur-[90px] opacity-40 pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-[#3B0A12] rounded-full blur-[80px] opacity-60 pointer-events-none" />

        {/* Top Header */}
        <div className="relative flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-[#9B111E]"></span>
            </span>
            <div>
              <span className="text-xs uppercase tracking-widest font-extrabold text-red-400 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> Emergency Dispatch Broadcast
              </span>
              <p className="text-[11px] text-zinc-400">Wave 1 Immediate Match: Radius 3 km</p>
            </div>
          </div>

          {/* Countdown Clock */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-red-950/80 border border-red-700/60 rounded-full font-mono text-sm font-bold text-red-200">
            <Clock className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            <span>00:{String(timeLeft).padStart(2, '0')}</span>
          </div>
        </div>

        {/* Main Blood Match Banner */}
        <div className="relative my-6 p-4 rounded-2xl bg-[#280B10] border border-red-900/60 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#9B111E] flex flex-col items-center justify-center text-white shadow-lg ring-2 ring-red-400/30">
              <span className="text-2xl font-black leading-none">{incomingAlert.bloodGroup}</span>
              <span className="text-[10px] uppercase font-bold tracking-tighter opacity-80 mt-0.5">Needed</span>
            </div>
            <div>
              <div className="text-lg font-bold text-white flex items-center gap-2">
                <span>{incomingAlert.component}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40">
                  {incomingAlert.urgency}
                </span>
              </div>
              <p className="text-xs text-zinc-300 mt-0.5">
                Units required:{' '}
                <span className="text-white font-semibold">{incomingAlert.units} Bag(s)</span>
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wide text-zinc-400">Distance</div>
            <div className="text-lg font-bold text-white">~1.4 km</div>
            <div className="text-[10px] text-emerald-400 font-medium">Est. 12m away</div>
          </div>
        </div>

        {/* Details list */}
        <div className="space-y-3 text-xs text-zinc-300">
          <div className="flex items-start gap-2.5">
            <Hospital className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-white font-semibold">{incomingAlert.hospitalName}</p>
              <p className="text-zinc-400 text-[11px]">Emergency Triage / OT-3 Blood Bank Reception Desk</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-white font-semibold">Needed-by Deadline: {incomingAlert.neededByTime}</p>
              <p className="text-zinc-400 text-[11px]">Patient undergoing critical resuscitation</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-emerald-300 font-semibold">Verified Clinical Emergency</p>
              <p className="text-zinc-400 text-[11px]">Verified by St. Jude Trauma Unit • Voluntary donation only</p>
            </div>
          </div>
        </div>

        {/* Voluntary Notice */}
        <div className="mt-5 p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 text-[11px] text-zinc-400 flex items-center gap-2">
          <HeartHandshake className="w-4 h-4 text-[#9B111E] shrink-0" />
          <span>Hemos connects voluntary donors. No financial transactions are ever requested or permitted.</span>
        </div>

        {/* Action Buttons */}
        <div className="relative mt-6 grid grid-cols-2 gap-3">
          <button
            onClick={handleDecline}
            className="w-full py-3.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-semibold text-sm transition border border-zinc-700 active:scale-[0.98]"
          >
            Pass / Decline
          </button>
          <button
            onClick={handleAccept}
            className="w-full py-3.5 px-4 rounded-xl bg-[#9B111E] hover:bg-[#B31424] text-white font-bold text-sm transition shadow-lg shadow-red-950/50 flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <span>Accept & Route</span>
          </button>
        </div>
      </div>
    </div>
  );
};
