/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Heart,
  Radar,
  Radio,
  PlusCircle,
  Award,
  ShieldCheck,
  Flame,
  Search,
} from 'lucide-react';

interface BottomNavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  highlight?: boolean;
}

export const BottomNav: React.FC = () => {
  const { role, activeRequest } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const isDonor = role === 'donor';
  const isRequester = role === 'requester';

  if (!isDonor && !isRequester) {
    return null;
  }

  const items: BottomNavItem[] = isDonor
    ? [
        { label: 'Donor Hub', path: '/donor', icon: Heart },
        { label: 'Dispatch', path: '/tracking', icon: Radio, badge: activeRequest?.status === 'donor_en_route' ? 'Live' : undefined },
        { label: 'Find Donors', path: '/finder', icon: Search },
        { label: 'Rewards', path: '/engagement', icon: Award },
        { label: 'Privacy', path: '/privacy', icon: ShieldCheck },
      ]
    : [
        { label: 'Request', path: '/create-request', icon: PlusCircle, highlight: true },
        { label: 'Live Track', path: '/tracking', icon: Radio, badge: 'Live' },
        { label: 'Donor Map', path: '/finder', icon: Radar },
        { label: 'Privacy', path: '/privacy', icon: ShieldCheck },
      ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-zinc-200 shadow-lg px-2 py-1.5 flex items-center justify-around max-w-md mx-auto sm:max-w-lg md:max-w-none">
      {items.map((item) => {
        const isActive = location.pathname === item.path;
        const Icon = item.icon;

        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
              isActive
                ? 'text-[#9B111E] font-bold'
                : 'text-zinc-500 hover:text-zinc-800 font-medium'
            }`}
          >
            {item.highlight ? (
              <div className="w-10 h-10 rounded-full bg-[#9B111E] text-white flex items-center justify-center shadow-md shadow-red-900/30 -mt-4 ring-4 ring-white">
                <Icon className="w-5 h-5 stroke-[2.5]" />
              </div>
            ) : (
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                {item.badge && (
                  <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-red-600 text-white text-[9px] font-bold rounded-full animate-pulse">
                    {item.badge}
                  </span>
                )}
              </div>
            )}
            <span className={`text-[10px] tracking-tight mt-0.5 ${item.highlight ? 'mt-1' : ''}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
