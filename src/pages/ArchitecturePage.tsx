/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Cpu,
  Layers,
  Server,
  Database,
  Radio,
  Bell,
  ShieldCheck,
  Smartphone,
  Globe,
  Boxes,
  Zap,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Download,
  Share2,
} from 'lucide-react';

export const ArchitecturePage: React.FC = () => {
  const stackItems = [
    { name: 'Next.js Web Portal', role: 'Frontend Web', desc: 'Hospital triage desk & public emergency portal with SSR', icon: Globe, tag: 'App Router' },
    { name: 'React Native Mobile App', role: 'Mobile Client', desc: 'Cross-platform iOS & Android voluntary donor application', icon: Smartphone, tag: 'Expo / Bare' },
    { name: 'Node.js + TypeScript API', role: 'Backend Core', desc: 'High-throughput microservices for dispatch and intake', icon: Server, tag: 'Fastify / Express' },
    { name: 'PostgreSQL / PostGIS', role: 'Primary DB & GIS', desc: 'Spatial geometric indexing for radius calculations (ST_DWithin)', icon: Database, tag: 'Spatial SQL' },
    { name: 'Redis + BullMQ', role: 'Queue & Wave Engine', desc: 'Asynchronous task runner managing 3km, 6km, 10km delayed waves', icon: Zap, tag: 'Pub/Sub' },
    { name: 'WebSockets (Socket.io)', role: 'Real-Time', desc: 'Bi-directional live tracking of donor coordinates & chat', icon: Radio, tag: 'Event-Driven' },
    { name: 'Docker & Containers', role: 'Deployment', desc: 'Containerized orchestration with automatic scale-to-zero', icon: Boxes, tag: 'Containers' },
    { name: 'NGINX Reverse Proxy', role: 'Gateway', desc: 'SSL termination, HTTP/2 load balancing, and rate limiting', icon: Cpu, tag: 'Proxy' },
    { name: 'Cloudflare Edge', role: 'Security & CDN', desc: 'DDoS mitigation and global edge caching for GIS assets', icon: ShieldCheck, tag: 'Edge' },
    { name: 'Twilio Gateway', role: 'SMS & Voice', desc: 'High-reliability SMS fallback and automated emergency IVR', icon: Bell, tag: 'Telecom' },
    { name: 'Firebase FCM', role: 'Push Notifications', desc: 'Zero-latency mobile notification delivery with wake locks', icon: Radio, tag: 'FCM' },
  ];

  const nineModules = [
    { id: 1, name: 'Auth & Identity', desc: 'Phone-based Twilio OTP verification and RBAC access tokens', color: 'border-rose-400 bg-rose-50/50' },
    { id: 2, name: 'Donor Profile', desc: '90-day recovery intervals, health screening, and voluntary streak metrics', color: 'border-red-400 bg-red-50/50' },
    { id: 3, name: 'Emergency Request', desc: 'Clinical intake form with hospital authentication and urgency classification', color: 'border-amber-400 bg-amber-50/50' },
    { id: 4, name: 'Geo-Matching Engine', desc: 'PostGIS spatial queries matching ABO compatibility to nearest donor centroids', color: 'border-emerald-400 bg-emerald-50/50' },
    { id: 5, name: 'Notification Hub', desc: 'Cascading broadcast pipeline: Push (FCM) → SMS (Twilio) → IVR Voice', color: 'border-blue-400 bg-blue-50/50' },
    { id: 6, name: 'Live Tracking Engine', desc: 'WebSocket synchronization of donor route, ETA countdown, and in-app chat', color: 'border-indigo-400 bg-indigo-50/50' },
    { id: 7, name: 'Blood Bank Inventory', desc: 'Real-time stock ledger, near-expiry alerts (35-day shelf life), and inter-bank transfers', color: 'border-cyan-400 bg-cyan-50/50' },
    { id: 8, name: 'Engagement Centre', desc: 'Community donation drives, health reminders, and non-monetary certificates', color: 'border-purple-400 bg-purple-50/50' },
    { id: 9, name: 'Admin & Audit Trail', desc: 'Anti-commercial abuse moderation, institutional verification, and immutable logs', color: 'border-zinc-400 bg-zinc-50/50' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-24 space-y-6">
      {/* Prototype Banner Required */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#3B0A12] to-[#1F0409] text-white border-2 border-[#9B111E] shadow-md flex items-start gap-4">
        <div className="w-10 h-10 rounded-2xl bg-[#9B111E] flex items-center justify-center shrink-0 text-white shadow-sm">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-red-300">
            System Specification
          </span>
          <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
            Production Architecture Blueprint
          </h2>
          <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
            This prototype uses mock data; the production version connects these screens to the real stack.
          </p>
        </div>
      </div>

      {/* 9 System Modules Layered Diagram */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-zinc-200 shadow-xs space-y-5">
        <div>
          <h3 className="text-base font-extrabold text-[#2B2224] flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#9B111E]" />
            <span>9 Core Architectural Modules</span>
          </h3>
          <p className="text-xs text-zinc-500">
            Modular distributed services powering the Hemos real-time lifecycle
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {nineModules.map((m) => (
            <div
              key={m.id}
              className={`p-4 rounded-2xl border-2 ${m.color} transition-all hover:shadow-xs space-y-1`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-zinc-500">
                  MODULE 0{m.id}
                </span>
                <span className="w-2 h-2 rounded-full bg-[#9B111E]"></span>
              </div>
              <h4 className="text-xs font-bold text-[#2B2224]">{m.name}</h4>
              <p className="text-[11px] text-zinc-600 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Production Stack Cards */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-zinc-200 shadow-xs space-y-5">
        <div>
          <h3 className="text-base font-extrabold text-[#2B2224] flex items-center gap-2">
            <Server className="w-5 h-5 text-[#9B111E]" />
            <span>Planned Production Technology Stack</span>
          </h3>
          <p className="text-xs text-zinc-500">
            Engineered for high-availability clinical grade emergency response
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {stackItems.map((tech, idx) => {
            const Icon = tech.icon;
            return (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 hover:border-[#9B111E]/40 transition space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#9B111E] flex items-center justify-center border border-zinc-200 shadow-2xs">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-zinc-200/80 text-zinc-700">
                    {tech.tag}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#2B2224]">{tech.name}</h4>
                  <span className="text-[10px] font-semibold text-[#9B111E] block">{tech.role}</span>
                  <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">{tech.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Download Source Code ZIP & AI Studio Collaboration Guide */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-zinc-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Ready for Export
              </span>
              <span className="text-xs text-zinc-400">Complete Codebase Bundle</span>
            </div>
            <h3 className="text-base font-extrabold text-[#2B2224] mt-1 flex items-center gap-2">
              <Download className="w-5 h-5 text-[#9B111E]" />
              <span>Download Project ZIP & Co-Work on AI Studio</span>
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Contains all configuration files, TypeScript types, mock datasets, SVG GIS maps, and 11 complete stakeholder screens.
            </p>
          </div>

          <a
            href="/hemos-project-source.zip"
            download="hemos-project-source.zip"
            className="px-5 py-3 rounded-2xl bg-[#9B111E] hover:bg-[#830E19] text-white font-bold text-xs shadow-md shadow-red-950/20 transition flex items-center justify-center gap-2 shrink-0 active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Download hemos-project-source.zip</span>
          </a>
        </div>

        {/* Instructions for the friend */}
        <div className="grid md:grid-cols-3 gap-3 pt-2">
          <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs space-y-1">
            <div className="font-bold text-zinc-800 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#9B111E] text-white text-[10px] flex items-center justify-center font-bold">1</span>
              <span>Send ZIP to Friend</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Share <code>hemos-project-source.zip</code> via Drive, Slack, or email. The archive is self-contained and clean.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs space-y-1">
            <div className="font-bold text-zinc-800 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#9B111E] text-white text-[10px] flex items-center justify-center font-bold">2</span>
              <span>Push to GitHub</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Unzip and push to a new repo (or run <code>npm install && npm run dev</code> for local development on port 3000).
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs space-y-1">
            <div className="font-bold text-zinc-800 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#9B111E] text-white text-[10px] flex items-center justify-center font-bold">3</span>
              <span>Import in AI Studio</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              In your friend's Google AI Studio, select <strong>Import from GitHub</strong> to resume prompting and building together.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
