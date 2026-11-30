/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { SvgBloodMap } from '../components/SvgBloodMap';
import { RequestStatus } from '../types';
import { MOCK_HOSPITALS, MOCK_BLOOD_BANKS } from '../data/mock';
import {
  Radio,
  Clock,
  Phone,
  MessageSquare,
  ShieldCheck,
  Send,
  FastForward,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  ChevronRight,
  Hospital,
  Flame,
  UserCheck,
} from 'lucide-react';

const STATUS_STEPS: { key: RequestStatus; label: string }[] = [
  { key: 'created', label: 'Request created' },
  { key: 'verified', label: 'Verified' },
  { key: 'searching', label: 'Searching donors' },
  { key: 'alerts_sent', label: 'Alerts sent in waves' },
  { key: 'donor_accepted', label: 'Donor accepted' },
  { key: 'donor_en_route', label: 'Donor en route' },
  { key: 'donation_confirmed', label: 'Donation confirmed' },
  { key: 'closed', label: 'Closed' },
];

export const RequestTrackingPage: React.FC = () => {
  const {
    activeRequest,
    activeRequestId,
    setActiveRequestId,
    requests,
    advanceRequestStep,
    sendChatMessage,
    donors,
    role,
    showToast,
  } = useApp();

  const [autoSimulate, setAutoSimulate] = useState<boolean>(true);
  const [chatInput, setChatInput] = useState<string>('');

  const req = activeRequest || requests[0];
  const matchedHospital = MOCK_HOSPITALS.find((h) => h.id === req.hospitalId) || MOCK_HOSPITALS[0];

  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === req.status);

  // Auto-advance WebSocket simulation timer
  useEffect(() => {
    if (!autoSimulate) return;
    if (req.status === 'donation_confirmed' || req.status === 'closed') return;

    const timer = setTimeout(() => {
      advanceRequestStep(req.id);
    }, 7000);

    return () => clearTimeout(timer);
  }, [autoSimulate, req.status, req.id, advanceRequestStep]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(req.id, chatInput, role === 'donor' ? 'donor' : 'requester');
    setChatInput('');

    // Optional simulated reply after 2 seconds
    setTimeout(() => {
      const mockReply =
        role === 'donor'
          ? 'Understood! Our floor nurse is ready at the blood bank reception counter.'
          : 'I am nearby traffic signal, parking vehicle and heading in.';
      sendChatMessage(req.id, mockReply, role === 'donor' ? 'requester' : 'donor');
    }, 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-24 space-y-6">
      {/* Top Header & Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-zinc-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#9B111E]">
              Live Dispatch Engine
            </span>
            <span className="text-xs px-2 py-0.5 rounded-md font-mono bg-zinc-100 font-bold text-zinc-700">
              {req.id}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#2B2224] mt-1">
            Tracking: {req.units} Unit(s) {req.bloodGroup} {req.component}
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5 flex items-center gap-1.5">
            <Hospital className="w-3.5 h-3.5 text-zinc-400" />
            <span>{req.hospitalName}</span>
            <span>•</span>
            <span className="font-semibold text-[#9B111E]">Urgency: {req.urgency}</span>
          </p>
        </div>

        {/* Dispatch Controls & Request Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Switch Request Dropdown */}
          <select
            value={activeRequestId}
            onChange={(e) => setActiveRequestId(e.target.value)}
            className="text-xs font-semibold px-3 py-2 rounded-xl border border-zinc-300 bg-white"
          >
            {requests.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id}: {r.bloodGroup} ({r.status})
              </option>
            ))}
          </select>

          {/* Auto Advance Toggle */}
          <button
            onClick={() => setAutoSimulate(!autoSimulate)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
              autoSimulate
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-zinc-100 text-zinc-600 border-zinc-300'
            }`}
            title="Simulate real-time WebSocket state transitions"
          >
            {autoSimulate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{autoSimulate ? 'Live Auto-Sim On' : 'Simulation Paused'}</span>
          </button>

          {/* Manual Step Forward */}
          <button
            onClick={() => advanceRequestStep(req.id)}
            className="px-3 py-2 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white text-xs font-bold flex items-center gap-1 shadow-sm transition active:scale-95"
            title="Advance timeline step manually"
          >
            <span>Advance Step</span>
            <FastForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Status Timeline Bar */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs overflow-x-auto">
        <div className="flex items-center justify-between min-w-[700px] relative">
          {/* Background Line */}
          <div className="absolute top-4 left-6 right-6 h-1 bg-zinc-200 -z-0" />
          <div
            className="absolute top-4 left-6 h-1 bg-[#9B111E] transition-all duration-700 -z-0"
            style={{
              width: `${(Math.max(0, currentStepIndex) / (STATUS_STEPS.length - 1)) * 100}%`,
            }}
          />

          {STATUS_STEPS.map((step, idx) => {
            const isCompleted = idx <= currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <div key={step.key} className="flex flex-col items-center relative z-10 text-center px-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                    isCurrent
                      ? 'bg-[#9B111E] text-white ring-4 ring-[#FDECEC] scale-110 shadow-md'
                      : isCompleted
                      ? 'bg-[#9B111E] text-white'
                      : 'bg-white border-2 border-zinc-300 text-zinc-400'
                  }`}
                >
                  {isCompleted ? '✓' : idx + 1}
                </div>
                <span
                  className={`text-[11px] mt-2 max-w-[90px] font-semibold leading-tight ${
                    isCurrent ? 'text-[#9B111E] font-bold' : isCompleted ? 'text-zinc-800' : 'text-zinc-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid: GIS Map + Alert Wave Panels */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: SVG Blood Map */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
                  <Radio className="w-4 h-4 text-[#9B111E] animate-pulse" />
                  <span>Real-Time Wave GIS Radar</span>
                </h3>
                <p className="text-xs text-zinc-500">
                  Visualizing Hospital Hub, Alert Waves (3 km, 6 km, 10 km) & Available Donors
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 font-bold">
                Center: {matchedHospital.name.slice(0, 15)}...
              </span>
            </div>

            <SvgBloodMap
              hospital={matchedHospital}
              donors={donors.slice(0, 16)}
              bloodBanks={MOCK_BLOOD_BANKS}
              highlightRadiusKm={req.waves[req.currentWave - 1]?.radiusKm || 6}
              showWaves={true}
            />
          </div>

          {/* Matched Donor Card */}
          {req.matchedDonor ? (
            <div className="bg-gradient-to-br from-emerald-950 to-zinc-900 text-white rounded-3xl p-5 border border-emerald-600/40 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center text-white text-xl font-black shadow-md">
                    {req.matchedDonor.bloodGroup}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-400">
                        Donor Accepted
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-900 border border-emerald-500/40 text-emerald-200">
                        Reliability: {req.matchedDonor.reliabilityScore}%
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-0.5">{req.matchedDonor.name}</h3>
                    <p className="text-xs text-zinc-300">
                      Masked Contact: <span className="font-mono text-emerald-300">{req.matchedDonor.phoneMasked}</span>
                    </p>
                  </div>
                </div>

                {/* ETA Countdown */}
                <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/15 text-center shrink-0">
                  <div className="text-[11px] uppercase tracking-wider text-emerald-300 font-bold flex items-center justify-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Est. Arrival (ETA)
                  </div>
                  <div className="text-2xl font-black text-white mt-0.5">
                    {req.etaMinutes ? `${req.etaMinutes} mins` : 'Arrived at Triage'}
                  </div>
                  <div className="text-[10px] text-zinc-400">Heading to St. Jude Blood Bank</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#FFF9F9] border border-[#9B111E]/20 text-xs text-[#9B111E] flex items-center gap-2 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span>
              <span>Dispatches radiating through Wave {req.currentWave}. Awaiting first voluntary donor acceptance...</span>
            </div>
          )}
        </div>

        {/* Right: Wave Panels & Notification Pipeline & In-app Chat */}
        <div className="lg:col-span-5 space-y-4">
          {/* Wave Dispatches Panel */}
          <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs space-y-3">
            <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center justify-between">
              <span>Alert Waves Breakdown</span>
              <span className="text-xs font-semibold text-[#9B111E]">Current: Wave {req.currentWave}</span>
            </h3>

            <div className="space-y-2.5">
              {req.waves.map((wave) => (
                <div
                  key={wave.wave}
                  className={`p-3 rounded-2xl border transition-all text-xs ${
                    wave.status === 'active'
                      ? 'bg-[#FFF5F5] border-[#9B111E]/40 ring-1 ring-[#9B111E]/30'
                      : wave.status === 'completed'
                      ? 'bg-zinc-50 border-zinc-200'
                      : 'bg-zinc-50/50 border-zinc-200 text-zinc-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-[#2B2224] flex items-center gap-1.5">
                      <span>Wave {wave.wave}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 font-semibold">
                        Radius: {wave.radiusKm} km
                      </span>
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        wave.status === 'active'
                          ? 'text-red-600 animate-pulse'
                          : wave.status === 'completed'
                          ? 'text-emerald-700'
                          : 'text-zinc-400'
                      }`}
                    >
                      {wave.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-zinc-200/60 text-center text-[11px]">
                    <div>
                      <span className="text-zinc-500 block">Notified</span>
                      <strong className="text-zinc-800">{wave.notified}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Accepted</span>
                      <strong className="text-emerald-600 font-black">{wave.accepted}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Declined</span>
                      <strong className="text-zinc-600">{wave.declined}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notification Channel Fallback Panel */}
          <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#2B2224]">Notification Fallback Chain</h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Twilio & FCM
              </span>
            </div>
            <p className="text-[11px] text-zinc-500">
              Escalates channel if notification is unacknowledged within 180 seconds.
            </p>

            <div className="space-y-2">
              {req.notificationPipeline.map((pipe, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                >
                  <div>
                    <span className="font-bold text-zinc-800">{pipe.channel}</span>
                    <span className="text-[10px] text-zinc-500 block">
                      Recipients: {pipe.recipientCount} • Latency: {pipe.latencyMs}ms
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      pipe.status === 'delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : pipe.status === 'calling'
                        ? 'bg-amber-100 text-amber-800 animate-pulse'
                        : 'bg-zinc-200 text-zinc-500'
                    }`}
                  >
                    {pipe.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* In-App Direct Chat */}
          <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs flex flex-col h-80">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100 mb-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#9B111E]" />
                <h3 className="text-xs font-bold text-[#2B2224]">In-App Attendant & Donor Chat</h3>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">End-to-End Privacy</span>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto space-y-2 p-1 text-xs">
              {req.chatMessages.map((msg) => {
                const isSystem = msg.sender === 'system';
                const isDonor = msg.sender === 'donor';

                if (isSystem) {
                  return (
                    <div
                      key={msg.id}
                      className="text-center my-1.5 p-1.5 rounded-lg bg-zinc-100 text-[10px] text-zinc-600 font-medium"
                    >
                      {msg.text}
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isDonor ? 'items-start' : 'items-end'}`}
                  >
                    <div className="text-[10px] text-zinc-400 mb-0.5">{msg.senderName} • {msg.time}</div>
                    <div
                      className={`p-2.5 rounded-2xl max-w-[85%] ${
                        isDonor
                          ? 'bg-[#FDECEC] text-[#2B2224] rounded-tl-xs'
                          : 'bg-[#9B111E] text-white rounded-tr-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input field */}
            <form onSubmit={handleSendMessage} className="mt-2 pt-2 border-t border-zinc-100 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type coordination message..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#9B111E]/30"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-[#9B111E] text-white hover:bg-[#830E19] shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
