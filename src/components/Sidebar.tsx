/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Layers,
  Radio,
  Search,
  ShieldAlert,
  FileText,
  Boxes,
  Cpu,
  Building2,
  AlertCircle,
} from 'lucide-react';

interface SidebarNavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const Sidebar: React.FC = () => {
  const { role, requests, inventory } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const isHospital = role === 'hospital';
  const isAdmin = role === 'admin';

  if (!isHospital && !isAdmin) {
    return null;
  }

  const criticalCount = requests.filter((r) => r.urgency === 'Critical' && r.status !== 'closed').length;
  const lowStockCount = inventory.filter((i) => i.units <= i.minThreshold).length;

  const hospitalNav: SidebarNavItem[] = [
    { label: 'Hospital Triage Desk', path: '/hospital', icon: LayoutDashboard },
    { label: 'Blood Bank Inventory', path: '/inventory', icon: Boxes, badge: lowStockCount > 0 ? `${lowStockCount} low` : undefined },
    { label: 'Live Emergency Dispatches', path: '/tracking', icon: Radio, badge: criticalCount > 0 ? `${criticalCount} urgent` : undefined },
    { label: 'Donor Finder & GIS Map', path: '/finder', icon: Search },
    { label: 'System Architecture', path: '/architecture', icon: Cpu },
  ];

  const adminNav: SidebarNavItem[] = [
    { label: 'Admin Command Center', path: '/admin', icon: LayoutDashboard },
    { label: 'Hospital & Donor Queue', path: '/admin', icon: ShieldAlert },
    { label: 'Inventory Overview', path: '/inventory', icon: Boxes },
    { label: 'Real-time Dispatches', path: '/tracking', icon: Radio },
    { label: 'Stack Architecture', path: '/architecture', icon: Cpu },
  ];

  const navItems = isHospital ? hospitalNav : adminNav;

  return (
    <aside className="w-64 bg-[#23080D] text-white border-r border-[#3B0A12] flex flex-col shrink-0 min-h-[calc(100vh-4rem)]">
      {/* Role Banner */}
      <div className="p-4 border-b border-[#3B0A12]/80 bg-[#1D060B]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#9B111E] flex items-center justify-center text-white shadow-sm">
            {isHospital ? <Building2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-red-300 tracking-wider">
              {isHospital ? 'Clinical Portal' : 'Security & Ops'}
            </span>
            <h3 className="text-xs font-bold text-white truncate">
              {isHospital ? 'St. Jude Metro Hospital' : 'Root Administrator'}
            </h3>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="p-3 space-y-1 flex-1">
        {navItems.map((item, idx) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <button
              key={idx}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                isActive
                  ? 'bg-[#9B111E] text-white font-semibold shadow-sm'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 text-zinc-300" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-950 text-red-200 border border-red-800">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* System Status Footnote */}
      <div className="p-4 border-t border-[#3B0A12] bg-[#1A050A]">
        <div className="flex items-center gap-2 text-[11px] text-zinc-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Hemos Dispatch Engine: Active</span>
        </div>
        <p className="text-[10px] text-zinc-500 mt-1">Twilio Fallback & BullMQ Ready</p>
      </div>
    </aside>
  );
};
