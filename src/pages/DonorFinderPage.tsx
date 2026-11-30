/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { BloodGroup, BloodComponent, Donor } from '../types';
import { isDonorCompatible, getCompatibleDonorGroups, getCompatibilityNote } from '../utils/bloodCompatibility';
import { SvgBloodMap } from '../components/SvgBloodMap';
import { MOCK_HOSPITALS, MOCK_BLOOD_BANKS } from '../data/mock';
import {
  Search,
  Filter,
  MapPin,
  Heart,
  Droplet,
  ShieldCheck,
  Clock,
  Send,
  Sparkles,
  Info,
  Sliders,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DonorFinderPage: React.FC = () => {
  const { donors, showToast, createNewRequest } = useApp();
  const navigate = useNavigate();

  const [targetGroup, setTargetGroup] = useState<BloodGroup>('O-');
  const [component, setComponent] = useState<BloodComponent>('Whole blood');
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(10);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(true);
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const components: BloodComponent[] = ['Whole blood', 'Platelets', 'Plasma'];

  // Filter & sort donors
  const filteredDonors = useMemo(() => {
    return donors
      .filter((d) => {
        // Radius filter
        if (d.distanceKm > maxRadiusKm) return false;
        // Availability filter
        if (onlyAvailable && (!d.isAvailable || !d.isEligible)) return false;
        // Blood compatibility check
        return isDonorCompatible(d.bloodGroup, targetGroup, component);
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [donors, targetGroup, component, maxRadiusKm, onlyAvailable]);

  const compatibleGroups = getCompatibleDonorGroups(targetGroup, component);
  const compatibilityNote = getCompatibilityNote(targetGroup, component);

  const handleDispatchDirect = (donor: Donor) => {
    showToast(
      'Targeted Dispatch Transmitted',
      `Alert routed to ${donor.name} (approx ~${donor.distanceKm} km away)`,
      'emergency'
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-24 space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#9B111E]">
              Spatial Geo-Index
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#FDECEC] font-bold text-[#9B111E]">
              Real Compatibility Engine
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#2B2224] mt-1">
            Voluntary Donor Finder & Radius Map
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Fictional anonymous profiles. Approximate distances only to safeguard donor privacy.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs font-semibold text-zinc-500 block">Matched Donors</span>
            <span className="text-xl font-black text-[#9B111E]">
              {filteredDonors.length} <span className="text-xs font-normal text-zinc-500">available</span>
            </span>
          </div>
        </div>
      </div>

      {/* Filter Bar Controls */}
      <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs space-y-5">
        <div className="grid md:grid-cols-12 gap-4 items-center">
          {/* Blood Group Select */}
          <div className="md:col-span-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
              Recipient Blood Group
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {bloodGroups.map((bg) => (
                <button
                  key={bg}
                  onClick={() => setTargetGroup(bg)}
                  className={`py-2 rounded-xl text-xs font-black transition border ${
                    targetGroup === bg
                      ? 'bg-[#9B111E] text-white border-[#9B111E] shadow-sm'
                      : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          {/* Component Select */}
          <div className="md:col-span-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
              Component
            </label>
            <div className="flex flex-col gap-1.5">
              {components.map((c) => (
                <button
                  key={c}
                  onClick={() => setComponent(c)}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold transition text-left border ${
                    component === c
                      ? 'bg-[#3B0A12] text-white border-[#3B0A12]'
                      : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-600 border-zinc-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Radius Slider & Availability */}
          <div className="md:col-span-5 space-y-3">
            <div>
              <div className="flex justify-between items-center text-xs font-bold text-zinc-700 mb-1">
                <span>Maximum Radius</span>
                <span className="text-[#9B111E] font-black">{maxRadiusKm} km</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                step="1"
                value={maxRadiusKm}
                onChange={(e) => setMaxRadiusKm(parseInt(e.target.value))}
                className="w-full accent-[#9B111E]"
              />
              <div className="flex justify-between text-[10px] text-zinc-400 mt-0.5">
                <span>1 km (Local)</span>
                <span>5 km</span>
                <span>10 km</span>
                <span>15 km (Wide Wave)</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="text-xs font-semibold text-zinc-700 flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="rounded text-[#9B111E] focus:ring-[#9B111E] accent-[#9B111E]"
                />
                <span>Only show immediately available & eligible donors</span>
              </label>
            </div>
          </div>
        </div>

        {/* Compatibility Explainer Banner */}
        <div className="p-3.5 rounded-2xl bg-[#FFF5F5] border border-[#9B111E]/20 text-xs text-[#9B111E] flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0" />
            <div>
              <strong>Compatibility Logic: </strong>
              <span>{compatibilityNote}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] uppercase font-bold text-zinc-500">Matching groups:</span>
            {compatibleGroups.map((g) => (
              <span key={g} className="px-1.5 py-0.5 rounded bg-[#9B111E] text-white font-bold text-[10px]">
                {g}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Interactive Map & Donor List */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Map View */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#9B111E]" />
                <span>GIS Plot of Compatible Donors (~{maxRadiusKm} km)</span>
              </h3>
              <span className="text-[10px] text-zinc-400">Click any pin to inspect</span>
            </div>

            <SvgBloodMap
              hospital={MOCK_HOSPITALS[0]}
              donors={filteredDonors}
              bloodBanks={MOCK_BLOOD_BANKS}
              highlightRadiusKm={maxRadiusKm}
              selectedDonorId={selectedDonor?.id}
              onSelectDonor={(d) => setSelectedDonor(d)}
            />
          </div>
        </div>

        {/* Donor Results List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-zinc-700">
              Sorted by Proximity ({filteredDonors.length} results)
            </span>
            <span className="text-[10px] text-zinc-400">First name + Initial only</span>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {filteredDonors.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-zinc-200">
                <Droplet className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-zinc-700">No compatible donors in radius</h4>
                <p className="text-xs text-zinc-400 mt-1">
                  Try widening the radius slider to 10 or 15 km, or deselect availability filter.
                </p>
              </div>
            ) : (
              filteredDonors.map((donor) => {
                const isSelected = selectedDonor?.id === donor.id;

                return (
                  <div
                    key={donor.id}
                    onClick={() => setSelectedDonor(donor)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF8F8] border-[#9B111E] ring-2 ring-[#9B111E]/20 shadow-md'
                        : 'bg-white hover:bg-zinc-50 border-zinc-200 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#FDECEC] text-[#9B111E] font-black text-base flex items-center justify-center border border-[#9B111E]/20">
                          {donor.bloodGroup}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-sm font-bold text-[#2B2224]">{donor.name}</h4>
                            {donor.verified && (
                              <span title="Verified Volunteer">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500">
                            Approx ~{donor.distanceKm} km away
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-black text-emerald-700 block">
                          {donor.reliabilityScore}% reliability
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          {donor.totalDonations} lifetime donations
                        </span>
                      </div>
                    </div>

                    {/* Action Bar on select */}
                    {isSelected && (
                      <div className="mt-3 pt-3 border-t border-red-100 flex items-center justify-between text-xs animate-in fade-in">
                        <div className="text-zinc-600 text-[11px]">
                          Masked Phone: <span className="font-mono font-bold">{donor.phoneMasked}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDispatchDirect(donor);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#9B111E] hover:bg-[#830E19] text-white font-bold text-xs flex items-center gap-1 shadow-xs"
                        >
                          <Send className="w-3 h-3" />
                          <span>Dispatch Alert</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
