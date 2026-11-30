/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MOCK_CHART_WEEKLY_REQUESTS } from '../data/mock';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  Flame,
  AlertCircle,
  FileCheck,
  UserCheck,
  TrendingUp,
  Filter,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const HospitalDashboardPage: React.FC = () => {
  const {
    requests,
    verifyRequest,
    rejectRequest,
    confirmDonation,
    setActiveRequestId,
    showToast,
  } = useApp();
  const navigate = useNavigate();

  const [filterUrgency, setFilterUrgency] = useState<string>('all');

  const filteredRequests = requests.filter((r) => {
    if (filterUrgency === 'all') return true;
    return r.urgency === filterUrgency;
  });

  const handleTrackRequest = (id: string) => {
    setActiveRequestId(id);
    navigate('/tracking');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-24 space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#9B111E]">
              Clinical Triage Portal
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 font-bold text-emerald-800">
              Verified ER Desk
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#2B2224] mt-1">
            St. Jude Metropolitan Hospital Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Emergency OT and trauma verification queue with blood dispatch oversight.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#FFF5F5] border border-[#9B111E]/20 text-center">
            <span className="text-[10px] uppercase font-bold text-zinc-500 block">Pending Verification</span>
            <span className="text-xl font-black text-[#9B111E]">
              {requests.filter((r) => r.status === 'created').length} Cases
            </span>
          </div>
        </div>
      </div>

      {/* Weekly Influx Chart (Recharts Bar Chart) */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#9B111E]" />
              <span>Weekly Emergency Request Volume & Fulfillment</span>
            </h3>
            <p className="text-xs text-zinc-400">Total requests logged vs critical cases fulfilled this week</p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
            94.6% Avg Fulfilled
          </span>
        </div>

        <div className="h-64 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_CHART_WEEKLY_REQUESTS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181B',
                  borderColor: '#27272A',
                  borderRadius: '0.75rem',
                  color: '#FFFFFF',
                  fontSize: '11px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="requests" name="Total Requests" fill="#3B0A12" radius={[4, 4, 0, 0]} />
              <Bar dataKey="fulfilled" name="Fulfilled via Hemos" fill="#9B111E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="critical" name="Critical OT Cases" fill="#F87171" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Incoming Requests Table */}
      <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-[#9B111E]" />
              <span>Incoming Clinical Requests & Donor Check-in</span>
            </h3>
            <p className="text-xs text-zinc-500">
              Verify medical legitimacy, monitor en-route donors, or confirm successful blood bag draws
            </p>
          </div>

          {/* Urgency Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={filterUrgency}
              onChange={(e) => setFilterUrgency(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-zinc-300 text-xs font-bold text-zinc-700"
            >
              <option value="all">All Urgencies</option>
              <option value="Critical">Critical Only</option>
              <option value="Urgent">Urgent Only</option>
              <option value="Planned">Planned</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-50/80 border-b border-zinc-200 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Case ID</th>
                <th className="py-3 px-4">Blood Group</th>
                <th className="py-3 px-4">Units & Component</th>
                <th className="py-3 px-4">Urgency</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Matched Voluntary Donor</th>
                <th className="py-3 px-4 text-right">Triage Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredRequests.map((req) => {
                const isCritical = req.urgency === 'Critical';
                const isCreated = req.status === 'created';
                const isEnRoute = req.status === 'donor_en_route' || req.status === 'donor_accepted';
                const isConfirmed = req.status === 'donation_confirmed';

                return (
                  <tr key={req.id} className="hover:bg-zinc-50/80 transition-colors">
                    {/* Case ID */}
                    <td className="py-3.5 px-4 font-mono font-bold text-zinc-800">
                      <div>{req.id}</div>
                      <div className="text-[10px] text-zinc-400 font-normal">{req.patientCode}</div>
                    </td>

                    {/* Blood Group */}
                    <td className="py-3.5 px-4 font-black">
                      <span className="w-8 h-8 rounded-xl bg-[#FDECEC] text-[#9B111E] inline-flex items-center justify-center text-xs font-extrabold">
                        {req.bloodGroup}
                      </span>
                    </td>

                    {/* Units & Component */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-zinc-900">{req.units} Bag(s)</span>
                      <span className="block text-[10px] text-zinc-500">{req.component}</span>
                    </td>

                    {/* Urgency */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isCritical
                            ? 'bg-red-100 text-red-800 border border-red-200 animate-pulse'
                            : req.urgency === 'Urgent'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {req.urgency}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 font-semibold">
                      <span className="text-[11px] uppercase tracking-wider text-zinc-700">
                        {req.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    {/* Matched Donor */}
                    <td className="py-3.5 px-4">
                      {req.matchedDonor ? (
                        <div>
                          <div className="font-bold text-emerald-800 flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{req.matchedDonor.name}</span>
                          </div>
                          <div className="text-[10px] text-zinc-400 font-mono">
                            {req.matchedDonor.phoneMasked} • {req.etaMinutes ? `${req.etaMinutes}m ETA` : 'Arrived'}
                          </div>
                        </div>
                      ) : (
                        <span className="text-zinc-400 italic text-[11px]">Wave broadcast active...</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {isCreated && (
                          <>
                            <button
                              onClick={() => verifyRequest(req.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => rejectRequest(req.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-zinc-200 hover:bg-zinc-300 text-zinc-700 font-bold text-xs"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {isEnRoute && (
                          <button
                            onClick={() => confirmDonation(req.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#9B111E] hover:bg-[#830E19] text-white font-bold text-xs flex items-center gap-1 shadow-xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Confirm Donation</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleTrackRequest(req.id)}
                          className="px-2 py-1.5 rounded-lg border border-zinc-300 hover:bg-zinc-100 text-zinc-700 text-xs font-semibold"
                          title="Open live tracking view"
                        >
                          Track
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
