/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BloodGroup, BloodComponent, UrgencyLevel } from '../types';
import { MOCK_HOSPITALS } from '../data/mock';
import { getCompatibilityNote } from '../utils/bloodCompatibility';
import {
  Flame,
  AlertTriangle,
  Building2,
  Clock,
  Droplet,
  ShieldAlert,
  HeartHandshake,
  CheckCircle2,
  Info,
} from 'lucide-react';

export const CreateRequestPage: React.FC = () => {
  const { createNewRequest, showToast, isPhoneMockup } = useApp();
  const navigate = useNavigate();

  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-');
  const [component, setComponent] = useState<BloodComponent>('Whole blood');
  const [units, setUnits] = useState<number>(2);
  const [urgency, setUrgency] = useState<UrgencyLevel>('Critical');
  const [hospitalId, setHospitalId] = useState<string>(MOCK_HOSPITALS[0].id);
  const [neededByTime, setNeededByTime] = useState<string>('Within 45 mins');
  const [notes, setNotes] = useState<string>('Emergency OT surgery standby. Urgent requirement.');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const components: BloodComponent[] = ['Whole blood', 'Platelets', 'Plasma'];
  const urgencies: { level: UrgencyLevel; desc: string; badgeClass: string }[] = [
    { level: 'Critical', desc: 'Life-threatening: OT, ICU, Massive trauma (Wave 1: 0-15m)', badgeClass: 'bg-red-600 text-white' },
    { level: 'Urgent', desc: 'Need within 2-4 hours: Chemotherapy, Dengue, Scheduled OT', badgeClass: 'bg-amber-600 text-white' },
    { level: 'Planned', desc: 'Next 24-48 hours: Elective procedure, Thalassemia top-up', badgeClass: 'bg-blue-600 text-white' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const newId = createNewRequest({
        bloodGroup,
        component,
        units,
        urgency,
        hospitalId,
        neededByTime,
        notes,
      });
      navigate('/tracking');
    }, 700);
  };

  const compatibilityNote = getCompatibilityNote(bloodGroup, component);

  return (
    <div className={`mx-auto ${isPhoneMockup ? 'max-w-md' : 'max-w-3xl'} px-4 py-6 pb-24 space-y-6`}>
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#9B111E] to-[#670A13] text-white p-5 sm:p-6 rounded-3xl shadow-md relative overflow-hidden">
        <div className="relative z-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold tracking-wider uppercase">
            <Flame className="w-3.5 h-3.5 fill-white" /> Emergency Dispatch Engine
          </div>
          <h1 className="text-xl sm:text-2xl font-black">Request Emergency Blood</h1>
          <p className="text-xs sm:text-sm text-red-100 max-w-xl">
            Broadcast a verified wave dispatch to nearby compatible voluntary donors.
          </p>
        </div>
      </div>

      {/* Mandatory Voluntary Notice */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3 shadow-xs">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold block text-sm text-amber-950">Strict Voluntary Non-Commercial Policy</strong>
          Blood donation is voluntary. Payment requests are strictly prohibited and will lead to an immediate ban and legal reporting.
        </div>
      </div>

      {/* Main Request Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 sm:p-7 border border-zinc-200 shadow-sm space-y-6">
        {/* 1. Blood Group Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">
            1. Patient Blood Group
          </label>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {bloodGroups.map((group) => {
              const selected = bloodGroup === group;
              return (
                <button
                  type="button"
                  key={group}
                  onClick={() => setBloodGroup(group)}
                  className={`py-3 rounded-xl font-black text-sm transition-all border-2 ${
                    selected
                      ? 'bg-[#9B111E] text-white border-[#9B111E] shadow-md shadow-red-950/20 scale-105'
                      : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>

          {/* Real compatibility advice */}
          <div className="mt-2.5 p-2.5 rounded-xl bg-[#FDECEC] text-[#9B111E] text-xs flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 shrink-0" />
            <span>{compatibilityNote}</span>
          </div>
        </div>

        {/* 2. Blood Component & Units */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">
              2. Blood Component
            </label>
            <div className="grid grid-cols-3 gap-2">
              {components.map((comp) => {
                const selected = component === comp;
                return (
                  <button
                    type="button"
                    key={comp}
                    onClick={() => setComponent(comp)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold transition border ${
                      selected
                        ? 'bg-[#3B0A12] text-white border-[#3B0A12]'
                        : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-600 border-zinc-200'
                    }`}
                  >
                    {comp}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">
              Units Required (Bags)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="6"
                value={units}
                onChange={(e) => setUnits(parseInt(e.target.value))}
                className="w-full accent-[#9B111E]"
              />
              <span className="w-12 text-center py-2 px-3 bg-[#FDECEC] text-[#9B111E] font-black text-sm rounded-xl border border-[#9B111E]/20">
                {units}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              Standard bag size is ~350-450 mL per unit.
            </p>
          </div>
        </div>

        {/* 3. Urgency Level */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">
            3. Urgency Level
          </label>
          <div className="space-y-2">
            {urgencies.map((u) => {
              const selected = urgency === u.level;
              return (
                <div
                  key={u.level}
                  onClick={() => setUrgency(u.level)}
                  className={`p-3.5 rounded-2xl border-2 transition cursor-pointer flex items-center justify-between ${
                    selected
                      ? 'border-[#9B111E] bg-[#FFF5F5]'
                      : 'border-zinc-200 hover:border-zinc-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${u.badgeClass}`}>
                      {u.level}
                    </span>
                    <span className="text-xs text-zinc-600">{u.desc}</span>
                  </div>
                  <input
                    type="radio"
                    name="urgency"
                    checked={selected}
                    onChange={() => setUrgency(u.level)}
                    className="accent-[#9B111E]"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Hospital Dropdown & Needed-By Time */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">
              Hospital / Triage Center
            </label>
            <div className="relative">
              <select
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#9B111E]/30"
              >
                {MOCK_HOSPITALS.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.address})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">
              Needed By Timeframe
            </label>
            <select
              value={neededByTime}
              onChange={(e) => setNeededByTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#9B111E]/30"
            >
              <option value="Within 30 mins">Immediately / Within 30 mins</option>
              <option value="Within 45 mins">Within 45 mins (OT Standby)</option>
              <option value="Within 2 hours">Within 2 hours</option>
              <option value="Today by 18:00">Today by 18:00</option>
              <option value="Tomorrow Morning">Tomorrow 09:00 AM</option>
            </select>
          </div>
        </div>

        {/* Clinical Case Notes */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">
            Clinical Notes & Patient Triage Desk
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="e.g., Admitted in OT-3, patient kin phone number, specific transfusion instructions"
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#9B111E]/30"
          />
        </div>

        {/* Action Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 rounded-2xl bg-[#9B111E] hover:bg-[#B31424] text-white font-extrabold text-sm shadow-lg shadow-red-950/30 transition flex items-center justify-center gap-2 active:scale-95"
        >
          <Flame className="w-4 h-4 fill-white" />
          <span>{isSubmitting ? 'Initializing Wave Dispatches...' : 'BROADCAST EMERGENCY DISPATCH'}</span>
        </button>
      </form>
    </div>
  );
};
