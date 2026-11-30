/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  MOCK_CHART_RESPONSE_TIMES,
  MOCK_CHART_BLOOD_GROUP_DISTRIBUTION,
} from '../data/mock';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  Users,
  Droplet,
  AlertTriangle,
  History,
  Ban,
  Check,
  Building2,
  Lock,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const {
    donors,
    setDonors,
    abuseReports,
    resolveAbuseReport,
    auditLogs,
    addAuditLog,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'queue' | 'abuse' | 'audit'>('overview');

  // Unverified donors queue
  const unverifiedDonors = donors.filter((d) => !d.verified);

  const handleVerifyDonor = (donorId: string) => {
    setDonors((prev) =>
      prev.map((d) => (d.id === donorId ? { ...d, verified: true } : d))
    );
    addAuditLog('ADMIN_SECURITY', 'DONOR_VERIFIED', `Government ID verified for donor ID ${donorId}`);
    showToast('Donor Verified', `Donor credentials and eligibility confirmed`, 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-24 space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#9B111E]">
              Security & Operations
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 font-bold text-red-800">
              Root Level Access
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#2B2224] mt-1">
            Hemos Emergency Engine Command Center
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Real-time latency metrics, automated anti-commercial compliance, and audit ledger.
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex flex-wrap items-center gap-1.5 bg-zinc-100 p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'overview' ? 'bg-white text-[#9B111E] shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            KPIs & Trends
          </button>
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'queue' ? 'bg-white text-[#9B111E] shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Verification ({unverifiedDonors.length})
          </button>
          <button
            onClick={() => setActiveTab('abuse')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'abuse' ? 'bg-white text-[#9B111E] shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Abuse Reports ({abuseReports.filter((r) => r.status === 'pending').length})
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'audit' ? 'bg-white text-[#9B111E] shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Audit Logs
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-[#FDECEC] text-[#9B111E] flex items-center justify-center mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#2B2224]">7.2 min</div>
          <div className="text-xs font-bold text-zinc-700 mt-0.5">Average Response Time</div>
          <div className="text-[10px] text-emerald-600 font-medium mt-1">↓ 1.4m faster than baseline</div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700">94.6%</div>
          <div className="text-xs font-bold text-zinc-700 mt-0.5">Fulfilment Rate</div>
          <div className="text-[10px] text-zinc-400 mt-1">Wave 1 & 2 resolution index</div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
            <Users className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#2B2224]">1,420</div>
          <div className="text-xs font-bold text-zinc-700 mt-0.5">Active Donors</div>
          <div className="text-[10px] text-emerald-600 font-medium mt-1">88% standby in 5km radius</div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
            <Droplet className="w-5 h-5 fill-current" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#9B111E]">348</div>
          <div className="text-xs font-bold text-zinc-700 mt-0.5">Bags Saved from Expiry</div>
          <div className="text-[10px] text-zinc-400 mt-1">Inter-bank redistribution</div>
        </div>
      </div>

      {/* Tab: Overview (Charts) */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Response Time Trend (Line Chart) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#2B2224]">Response Time Trend (24h Window)</h3>
                <p className="text-xs text-zinc-400">Time from emergency trigger to first donor acceptance (mins)</p>
              </div>
              <span className="text-[10px] font-bold text-[#9B111E] bg-[#FDECEC] px-2 py-0.5 rounded-full">
                Target &lt; 8 mins
              </span>
            </div>

            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MOCK_CHART_RESPONSE_TIMES} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} unit="m" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181B',
                      borderColor: '#27272A',
                      borderRadius: '0.75rem',
                      color: '#FFFFFF',
                      fontSize: '11px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="responseMinutes"
                    name="Actual (Mins)"
                    stroke="#9B111E"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#9B111E' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="target"
                    name="SLA Threshold"
                    stroke="#D4D4D8"
                    strokeDasharray="4 4"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Blood Group Distribution (Pie Chart) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#2B2224]">Requests by Blood Group</h3>
                <p className="text-xs text-zinc-400">Distribution of all active & fulfilled cases</p>
              </div>
            </div>

            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={MOCK_CHART_BLOOD_GROUP_DISTRIBUTION}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {MOCK_CHART_BLOOD_GROUP_DISTRIBUTION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181B',
                      borderColor: '#27272A',
                      borderRadius: '0.75rem',
                      color: '#FFFFFF',
                      fontSize: '11px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Verification Queue */}
      {activeTab === 'queue' && (
        <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-zinc-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#2B2224]">Donor & Institution Verification Queue</h3>
              <p className="text-xs text-zinc-500">Review government photo IDs and clinical license records</p>
            </div>
          </div>

          <div className="p-5 space-y-3">
            {unverifiedDonors.length === 0 ? (
              <div className="text-center py-8 text-zinc-400 text-xs">
                All donors and hospital institutions currently verified.
              </div>
            ) : (
              unverifiedDonors.map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm">
                      {d.bloodGroup}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#2B2224]">{d.name}</h4>
                      <p className="text-xs text-zinc-500">
                        Phone: {d.phoneMasked} • Reliability Score: {d.reliabilityScore}%
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleVerifyDonor(d.id)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1 shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve Credentials</span>
                    </button>
                    <button
                      onClick={() => showToast('Hold Placed', 'Requested additional ID proof', 'warning')}
                      className="px-3 py-1.5 rounded-xl border border-zinc-300 hover:bg-zinc-100 text-zinc-700 font-bold text-xs"
                    >
                      Request Info
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab: Abuse Reports */}
      {activeTab === 'abuse' && (
        <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-zinc-100">
            <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#9B111E]" />
              <span>Anti-Commercial & Abuse Moderation Queue</span>
            </h3>
            <p className="text-xs text-zinc-500">
              Hemos strictly forbids financial solicitation. Violators are banned from the emergency wave network.
            </p>
          </div>

          <div className="divide-y divide-zinc-100">
            {abuseReports.map((report) => (
              <div key={report.id} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#2B2224]">{report.reportedName}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          report.status === 'banned'
                            ? 'bg-red-100 text-red-800'
                            : report.status === 'dismissed'
                            ? 'bg-zinc-100 text-zinc-600'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {report.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Reported by: <strong>{report.reporterRole}</strong> • {report.timestamp}
                    </p>
                  </div>

                  {report.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => resolveAbuseReport(report.id, 'dismissed')}
                        className="px-3 py-1.5 rounded-xl border border-zinc-300 hover:bg-zinc-100 text-xs font-bold text-zinc-700"
                      >
                        Dismiss
                      </button>
                      <button
                        onClick={() => resolveAbuseReport(report.id, 'banned')}
                        className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Ban User Account</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-1">
                  <div>
                    <strong className="text-zinc-700">Reason: </strong>
                    <span className="text-zinc-600">{report.reason}</span>
                  </div>
                  <div>
                    <strong className="text-zinc-700">Evidence Log: </strong>
                    <span className="font-mono text-zinc-600">{report.evidence}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Audit Log Table */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-zinc-100 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
              <History className="w-4 h-4 text-[#9B111E]" />
              <span>Immutable Dispatch & Security Audit Trail</span>
            </h3>
            <span className="text-xs text-zinc-400 font-mono">Total {auditLogs.length} events logged</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-50/80 border-b border-zinc-200 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-mono">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-50/80">
                    <td className="py-3 px-4 text-zinc-500 whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-3 px-4 font-bold text-zinc-800">{log.actor}</td>
                    <td className="py-3 px-4 text-[#9B111E] font-bold">{log.action}</td>
                    <td className="py-3 px-4 text-zinc-600 font-sans">{log.details}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          log.severity === 'critical'
                            ? 'bg-red-100 text-red-800'
                            : log.severity === 'warning'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-zinc-100 text-zinc-600'
                        }`}
                      >
                        {log.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
