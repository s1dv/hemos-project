/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Donor, Hospital, BloodBank } from '../types';
import { MapPin, Navigation, Building2, Plus, Minus, RotateCcw } from 'lucide-react';

interface SvgBloodMapProps {
  hospital?: Hospital;
  donors?: Donor[];
  bloodBanks?: BloodBank[];
  highlightRadiusKm?: number;
  selectedDonorId?: string;
  onSelectDonor?: (donor: Donor) => void;
  showWaves?: boolean;
}

export const SvgBloodMap: React.FC<SvgBloodMapProps> = ({
  hospital = {
    id: 'hosp-1',
    name: 'St. Jude Metropolitan Hospital',
    address: '402 Health Avenue',
    city: 'Metro City',
    phone: '555-0199',
    verified: true,
    mapCoord: { x: 400, y: 300 },
    emergencyContact: 'ER Desk',
  },
  donors = [],
  bloodBanks = [],
  highlightRadiusKm = 10,
  selectedDonorId,
  onSelectDonor,
  showWaves = true,
}) => {
  const [hoveredEntity, setHoveredEntity] = useState<{
    type: 'hospital' | 'donor' | 'bank';
    title: string;
    subtitle: string;
    x: number;
    y: number;
    badge?: string;
  } | null>(null);

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Map coordinate center is (400, 300)
  const center = hospital.mapCoord || { x: 400, y: 300 };

  // 1 km ≈ 22 SVG units
  const kmToUnits = (km: number) => km * 22;

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.min(2, Math.max(0.7, prev + delta)));
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="relative w-full h-[380px] md:h-[480px] bg-[#0E151E] rounded-2xl overflow-hidden border border-zinc-800 shadow-inner select-none">
      {/* Map Controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5 bg-zinc-900/90 backdrop-blur-md p-1.5 rounded-xl border border-zinc-700 shadow-lg">
        <button
          onClick={() => handleZoom(0.2)}
          className="p-1.5 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 transition text-xs flex items-center justify-center"
          title="Zoom In"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleZoom(-0.2)}
          className="p-1.5 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 transition text-xs flex items-center justify-center"
          title="Zoom Out"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          onClick={handleReset}
          className="p-1.5 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 transition text-xs flex items-center justify-center"
          title="Reset Map"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-3 left-3 z-20 bg-zinc-950/85 backdrop-blur-md px-3 py-2 rounded-xl border border-zinc-800 text-[11px] text-zinc-300 flex flex-wrap items-center gap-3 shadow-lg">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#9B111E] ring-2 ring-white/30"></div>
          <span>Hospital (ER Hub)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
          <span>Available Donor</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
          <span>Cooling Off</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
          <span>Blood Bank</span>
        </div>
      </div>

      {/* SVG Canvas */}
      <svg
        viewBox="0 0 800 600"
        className="w-full h-full cursor-grab active:cursor-grabbing transition-transform duration-200"
        style={{
          transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
          transformOrigin: 'center center',
        }}
      >
        <defs>
          {/* Grid pattern */}
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
          {/* Radial gradient for map center */}
          <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#9B111E" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#9B111E" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Background base */}
        <rect width="800" height="600" fill="#0D131C" />
        <rect width="800" height="600" fill="url(#grid)" />

        {/* Realistic stylized river / highway GIS lines */}
        <path
          d="M -20,280 C 180,240 220,380 430,340 C 620,300 700,420 820,390"
          fill="none"
          stroke="#1E293B"
          strokeWidth="16"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M -20,280 C 180,240 220,380 430,340 C 620,300 700,420 820,390"
          fill="none"
          stroke="#0284C7"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.3"
        />

        {/* Stylized Ring Road */}
        <ellipse
          cx="400"
          cy="300"
          rx="290"
          ry="210"
          fill="none"
          stroke="#1F2937"
          strokeWidth="2.5"
          strokeDasharray="6,4"
        />

        {/* Radius Waves around Hospital */}
        {showWaves && (
          <g>
            {/* Wave 1: 3 km */}
            <circle
              cx={center.x}
              cy={center.y}
              r={kmToUnits(3)}
              fill="rgba(155, 17, 30, 0.08)"
              stroke="#9B111E"
              strokeWidth="1.2"
              strokeDasharray="4,3"
            />
            <text x={center.x + kmToUnits(3) - 24} y={center.y - 6} fill="#FCA5A5" fontSize="10" fontWeight="600">
              Wave 1 (3 km)
            </text>

            {/* Wave 2: 6 km */}
            <circle
              cx={center.x}
              cy={center.y}
              r={kmToUnits(6)}
              fill="rgba(155, 17, 30, 0.04)"
              stroke="#9B111E"
              strokeWidth="1.2"
              strokeDasharray="5,4"
            />
            <text x={center.x + kmToUnits(6) - 28} y={center.y - 6} fill="#FCA5A5" fontSize="10" opacity="0.8">
              Wave 2 (6 km)
            </text>

            {/* Wave 3: 10 km */}
            <circle
              cx={center.x}
              cy={center.y}
              r={kmToUnits(10)}
              fill="rgba(155, 17, 30, 0.02)"
              stroke="#9B111E"
              strokeWidth="1"
              strokeDasharray="6,6"
            />
            <text x={center.x + kmToUnits(10) - 30} y={center.y - 6} fill="#F87171" fontSize="10" opacity="0.6">
              Wave 3 (10 km)
            </text>

            {/* Highlight Slider Radius if specified */}
            {highlightRadiusKm > 0 && highlightRadiusKm !== 10 && (
              <circle
                cx={center.x}
                cy={center.y}
                r={kmToUnits(highlightRadiusKm)}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="1.8"
                strokeDasharray="3,3"
              />
            )}

            {/* Radar Pulsing Wave */}
            <circle
              cx={center.x}
              cy={center.y}
              r={kmToUnits(3.5)}
              fill="none"
              stroke="#EF4444"
              strokeWidth="1.5"
              className="animate-radar origin-center"
              style={{ transformOrigin: `${center.x}px ${center.y}px` }}
            />
          </g>
        )}

        {/* Blood Banks */}
        {bloodBanks.map((bank) => (
          <g
            key={bank.id}
            transform={`translate(${bank.mapCoord.x}, ${bank.mapCoord.y})`}
            className="cursor-pointer group"
            onMouseEnter={() =>
              setHoveredEntity({
                type: 'bank',
                title: bank.name,
                subtitle: `~${bank.distanceKm} km away • ${bank.phone}`,
                x: bank.mapCoord.x,
                y: bank.mapCoord.y,
                badge: 'Blood Bank',
              })
            }
            onMouseLeave={() => setHoveredEntity(null)}
          >
            <circle r="12" fill="#1E3A8A" opacity="0.4" />
            <circle r="8" fill="#2563EB" stroke="#60A5FA" strokeWidth="1.5" />
            <rect x="-3" y="-1" width="6" height="2" fill="white" />
            <rect x="-1" y="-3" width="2" height="6" fill="white" />
          </g>
        ))}

        {/* Donors Pins */}
        {donors.map((donor) => {
          const isSelected = selectedDonorId === donor.id;
          const isCompatible = donor.isAvailable && donor.isEligible;
          const pinColor = isCompatible ? '#10B981' : donor.isAvailable ? '#F59E0B' : '#6B7280';

          return (
            <g
              key={donor.id}
              transform={`translate(${donor.mapCoord.x}, ${donor.mapCoord.y})`}
              className="cursor-pointer group"
              onClick={() => onSelectDonor && onSelectDonor(donor)}
              onMouseEnter={() =>
                setHoveredEntity({
                  type: 'donor',
                  title: `${donor.name} (${donor.bloodGroup})`,
                  subtitle: `Approx ~${donor.distanceKm} km • ${donor.isAvailable ? 'Available' : 'Unavailable'}`,
                  x: donor.mapCoord.x,
                  y: donor.mapCoord.y,
                  badge: `${donor.reliabilityScore}% reliability`,
                })
              }
              onMouseLeave={() => setHoveredEntity(null)}
            >
              {isSelected && (
                <circle r="18" fill="none" stroke="#F43F5E" strokeWidth="2" strokeDasharray="3,2" className="animate-spin" />
              )}
              {/* Outer halo */}
              <circle r="11" fill={pinColor} opacity="0.25" />
              {/* Main pin body */}
              <circle
                r="7"
                fill={pinColor}
                stroke="#FFFFFF"
                strokeWidth={isSelected ? '2.5' : '1.5'}
                className="transition-transform group-hover:scale-125"
              />
              {/* Blood group tag */}
              <text
                x="0"
                y="18"
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="9"
                fontWeight="700"
                className="pointer-events-none drop-shadow"
              >
                {donor.bloodGroup}
              </text>
            </g>
          );
        })}

        {/* Central Hospital Pin */}
        <g
          transform={`translate(${center.x}, ${center.y})`}
          className="cursor-pointer"
          onMouseEnter={() =>
            setHoveredEntity({
              type: 'hospital',
              title: hospital.name,
              subtitle: `${hospital.address} • Dispatch Hub`,
              x: center.x,
              y: center.y,
              badge: 'Central Triage',
            })
          }
          onMouseLeave={() => setHoveredEntity(null)}
        >
          {/* Hospital Pulse Aura */}
          <circle r="22" fill="#9B111E" opacity="0.2" className="animate-ping origin-center" />
          <circle r="15" fill="#9B111E" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Cross symbol */}
          <rect x="-6" y="-2" width="12" height="4" fill="#FFFFFF" rx="0.5" />
          <rect x="-2" y="-6" width="4" height="12" fill="#FFFFFF" rx="0.5" />
          {/* Label banner */}
          <rect x="-55" y="20" width="110" height="20" rx="10" fill="#3B0A12" stroke="#9B111E" strokeWidth="1" />
          <text x="0" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
            {hospital.name.slice(0, 16)}...
          </text>
        </g>
      </svg>

      {/* Floating Hover Tooltip */}
      {hoveredEntity && (
        <div
          className="absolute z-30 pointer-events-none bg-zinc-900/95 text-white px-3 py-2 rounded-xl border border-zinc-700 shadow-xl text-xs max-w-xs transition-opacity duration-150"
          style={{
            left: `${Math.min(75, Math.max(10, (hoveredEntity.x / 800) * 100))}%`,
            top: `${Math.min(75, Math.max(10, (hoveredEntity.y / 600) * 100))}%`,
            transform: 'translate(-50%, -120%)',
          }}
        >
          <div className="flex items-center gap-1.5 font-semibold text-white">
            <span>{hoveredEntity.title}</span>
            {hoveredEntity.badge && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#9B111E] text-white">
                {hoveredEntity.badge}
              </span>
            )}
          </div>
          <div className="text-[11px] text-zinc-300 mt-0.5">{hoveredEntity.subtitle}</div>
          <div className="text-[10px] text-zinc-400 mt-1 italic">
            Approximate distance only (Privacy protected)
          </div>
        </div>
      )}
    </div>
  );
};
