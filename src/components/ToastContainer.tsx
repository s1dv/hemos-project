/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../context/AppContext';
import { AlertCircle, CheckCircle2, Info, X, Flame } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-3">
      {toasts.map((toast) => {
        const isEmergency = toast.type === 'emergency';
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl shadow-xl transition-all duration-300 border text-sm backdrop-blur-md ${
              isEmergency
                ? 'bg-[#3B0A12]/95 border-[#9B111E] text-white ring-2 ring-[#9B111E]/50 animate-pulse-subtle'
                : isSuccess
                ? 'bg-emerald-950/95 border-emerald-500/50 text-white'
                : isWarning
                ? 'bg-amber-950/95 border-amber-500/50 text-white'
                : 'bg-[#2B2224]/95 border-zinc-700 text-white'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isEmergency && <Flame className="w-5 h-5 text-red-400 animate-bounce" />}
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              {isWarning && <AlertCircle className="w-5 h-5 text-amber-400" />}
              {toast.type === 'info' && <Info className="w-5 h-5 text-sky-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-xs tracking-wide uppercase opacity-90">{toast.title}</h4>
              <p className="text-xs text-zinc-200 mt-0.5 leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-zinc-400 hover:text-white shrink-0 p-0.5 rounded transition"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
