/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BloodGroup, InventoryItem } from '../types';
import { MOCK_BLOOD_BANKS } from '../data/mock';
import {
  Boxes,
  AlertTriangle,
  Clock,
  Plus,
  Minus,
  RefreshCw,
  Building2,
  Calendar,
  Share2,
  CheckCircle2,
  X,
  Send,
} from 'lucide-react';

export const BloodInventoryPage: React.FC = () => {
  const { inventory, updateInventoryStock, addNewCamp, showToast } = useApp();

  const [selectedGroupToUpdate, setSelectedGroupToUpdate] = useState<BloodGroup | null>(null);
  const [stockDelta, setStockDelta] = useState<number>(1);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState<boolean>(false);

  // Transfer modal
  const [isTransferModalOpen, setIsTransferModalOpen] = useState<boolean>(false);
  const [transferGroup, setTransferGroup] = useState<BloodGroup>('O-');
  const [transferUnits, setTransferUnits] = useState<number>(2);
  const [transferSourceBank, setTransferSourceBank] = useState<string>(MOCK_BLOOD_BANKS[0].name);

  // Donation camp modal
  const [isCampModalOpen, setIsCampModalOpen] = useState<boolean>(false);
  const [campTitle, setCampTitle] = useState<string>('Weekend Lifesaver Camp');
  const [campLocation, setCampLocation] = useState<string>('City Plaza Atrium');
  const [campDate, setCampDate] = useState<string>('Saturday, 25 Oct 2026');
  const [campTargetBeds, setCampTargetBeds] = useState<number>(20);

  const handleOpenUpdate = (group: BloodGroup) => {
    setSelectedGroupToUpdate(group);
    setStockDelta(1);
    setIsUpdateModalOpen(true);
  };

  const handleConfirmStockUpdate = (isAddition: boolean) => {
    if (!selectedGroupToUpdate) return;
    updateInventoryStock(selectedGroupToUpdate, isAddition ? stockDelta : -stockDelta);
    setIsUpdateModalOpen(false);
  };

  const handleRequestTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setIsTransferModalOpen(false);
    showToast(
      'Cryo-Transfer Dispatched',
      `Requested ${transferUnits} unit(s) of ${transferGroup} from ${transferSourceBank}. ETA ~35 mins.`,
      'success'
    );
  };

  const handlePublishCamp = (e: React.FormEvent) => {
    e.preventDefault();
    addNewCamp({
      title: campTitle,
      organizer: 'St. Jude Blood Bank Transfusion Division',
      location: campLocation,
      date: campDate,
      time: '09:00 AM – 04:00 PM',
      targetBeds: campTargetBeds,
    });
    setIsCampModalOpen(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-24 space-y-6">
      {/* Top Banner & Fast Actions */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#9B111E]">
              Hospital Transfusion Logistics
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#FDECEC] font-bold text-[#9B111E]">
              Cryo Inventory
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#2B2224] mt-1">
            Blood Bank Stock & Expiry Ledger
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Real-time threshold monitoring. Automated alerts for bags near 35-day shelf life.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-xs font-bold text-zinc-700 transition flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5 text-[#9B111E]" />
            <span>Request Transfer</span>
          </button>
          <button
            onClick={() => setIsCampModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Publish Donation Camp</span>
          </button>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
            <Boxes className="w-4 h-4 text-[#9B111E]" />
            <span>8 Blood Groups Capacity & Shelf Life</span>
          </h3>
          <span className="text-xs text-zinc-400">Target minimum threshold per group</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-50/80 border-b border-zinc-200 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Blood Group</th>
                <th className="py-3 px-4">Available Units</th>
                <th className="py-3 px-4">Min. Threshold</th>
                <th className="py-3 px-4">Stock Level Gauge</th>
                <th className="py-3 px-4">Days to Expiry</th>
                <th className="py-3 px-4">Status Flag</th>
                <th className="py-3 px-4 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {inventory.map((item) => {
                const isLowStock = item.units <= item.minThreshold;
                const isNearExpiry = item.daysToExpiry <= 5;
                const stockPercent = Math.min(100, Math.round((item.units / (item.minThreshold * 2)) * 100));

                return (
                  <tr
                    key={item.bloodGroup}
                    className={`hover:bg-zinc-50/80 transition-colors ${
                      isLowStock ? 'bg-red-50/40' : isNearExpiry ? 'bg-amber-50/30' : ''
                    }`}
                  >
                    {/* Blood Group */}
                    <td className="py-3.5 px-4 font-black text-sm text-[#2B2224]">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#FDECEC] text-[#9B111E] font-extrabold text-xs">
                        {item.bloodGroup}
                      </span>
                    </td>

                    {/* Available Units */}
                    <td className="py-3.5 px-4 font-bold text-sm text-zinc-900">
                      {item.units} Bags
                    </td>

                    {/* Threshold */}
                    <td className="py-3.5 px-4 text-zinc-500 font-medium">
                      {item.minThreshold} Units
                    </td>

                    {/* Coloured Stock Bar */}
                    <td className="py-3.5 px-4 w-48">
                      <div className="w-full bg-zinc-200 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isLowStock
                              ? 'bg-red-600'
                              : stockPercent > 70
                              ? 'bg-emerald-600'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${Math.max(5, stockPercent)}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-zinc-400 mt-0.5 block">{stockPercent}% of capacity</span>
                    </td>

                    {/* Expiry Date */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-zinc-800">{item.daysToExpiry} days left</div>
                      <div className="text-[10px] text-zinc-400">Expires {item.expiryDate}</div>
                    </td>

                    {/* Status Chips */}
                    <td className="py-3.5 px-4">
                      {isLowStock ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200">
                          <AlertTriangle className="w-3 h-3 text-red-600" />
                          Low Stock Alert
                        </span>
                      ) : isNearExpiry ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-600" />
                          Near Expiry
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Stable
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenUpdate(item.bloodGroup)}
                        className="px-2.5 py-1.5 rounded-lg border border-zinc-300 hover:border-[#9B111E] text-zinc-700 hover:text-[#9B111E] text-xs font-bold transition"
                      >
                        Update Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mini List of Nearby Blood Banks for Emergency Inter-Bank Transfer */}
      <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#2B2224] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#9B111E]" />
              <span>Regional Cryo-Repositories (Inter-Bank Network)</span>
            </h3>
            <p className="text-xs text-zinc-500">Live stock sharing agreement across 5 certified blood banks</p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
            Connected via Hemos Cryo-Link
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MOCK_BLOOD_BANKS.map((bank) => (
            <div
              key={bank.id}
              className="p-4 rounded-2xl bg-zinc-50 hover:bg-zinc-100/80 border border-zinc-200 transition space-y-2"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-xs text-[#2B2224]">{bank.name}</h4>
                  <p className="text-[11px] text-zinc-500">Approx ~{bank.distanceKm} km away</p>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">{bank.phone}</span>
              </div>

              {/* Quick stock chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.entries(bank.stockOverview).map(([bg, count]) => (
                  <span
                    key={bg}
                    className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      count < 3
                        ? 'bg-red-100 text-red-800'
                        : 'bg-white text-zinc-700 border border-zinc-200'
                    }`}
                  >
                    {bg}: {count}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Update Stock */}
      {isUpdateModalOpen && selectedGroupToUpdate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-zinc-200 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-zinc-100">
              <h3 className="font-bold text-sm text-[#2B2224]">
                Update Stock for {selectedGroupToUpdate}
              </h3>
              <button onClick={() => setIsUpdateModalOpen(false)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-5 text-center space-y-4">
              <div className="text-xs text-zinc-500">Select quantity of whole blood/apheresis bags:</div>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => setStockDelta(Math.max(1, stockDelta - 1))}
                  className="w-10 h-10 rounded-xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center font-bold text-zinc-700"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-3xl font-black text-[#9B111E] w-16">{stockDelta}</span>
                <button
                  onClick={() => setStockDelta(stockDelta + 1)}
                  className="w-10 h-10 rounded-xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center font-bold text-zinc-700"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleConfirmStockUpdate(false)}
                className="py-2.5 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold text-xs"
              >
                Deduct Units (-)
              </button>
              <button
                onClick={() => handleConfirmStockUpdate(true)}
                className="py-2.5 px-3 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white font-bold text-xs"
              >
                Add Units (+)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Request Transfer */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleRequestTransfer}
            className="bg-white rounded-3xl p-6 max-w-md w-full border border-zinc-200 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-zinc-100">
              <h3 className="font-bold text-sm text-[#2B2224] flex items-center gap-2">
                <Share2 className="w-4 h-4 text-[#9B111E]" />
                <span>Inter-Bank Cryo Transfer Request</span>
              </h3>
              <button type="button" onClick={() => setIsTransferModalOpen(false)} className="text-zinc-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">Target Blood Group</label>
              <select
                value={transferGroup}
                onChange={(e) => setTransferGroup(e.target.value as BloodGroup)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs font-bold"
              >
                {(['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] as BloodGroup[]).map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">Source Blood Bank</label>
              <select
                value={transferSourceBank}
                onChange={(e) => setTransferSourceBank(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs"
              >
                {MOCK_BLOOD_BANKS.map((bb) => (
                  <option key={bb.id} value={bb.name}>
                    {bb.name} (~{bb.distanceKm} km)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">Units Required</label>
              <input
                type="number"
                min="1"
                max="5"
                value={transferUnits}
                onChange={(e) => setTransferUnits(parseInt(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs font-bold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white font-bold text-xs shadow-sm"
            >
              Dispatch Cryo-Courier Transfer
            </button>
          </form>
        </div>
      )}

      {/* Modal: Publish Donation Camp */}
      {isCampModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handlePublishCamp}
            className="bg-white rounded-3xl p-6 max-w-md w-full border border-zinc-200 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-zinc-100">
              <h3 className="font-bold text-sm text-[#2B2224] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#9B111E]" />
                <span>Publish Voluntary Donation Camp</span>
              </h3>
              <button type="button" onClick={() => setIsCampModalOpen(false)} className="text-zinc-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">Camp Title</label>
              <input
                type="text"
                value={campTitle}
                onChange={(e) => setCampTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">Location & Venue</label>
              <input
                type="text"
                value={campLocation}
                onChange={(e) => setCampLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Date</label>
                <input
                  type="text"
                  value={campDate}
                  onChange={(e) => setCampDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Target Beds</label>
                <input
                  type="number"
                  min="5"
                  max="50"
                  value={campTargetBeds}
                  onChange={(e) => setCampTargetBeds(parseInt(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#9B111E] hover:bg-[#830E19] text-white font-bold text-xs shadow-sm"
            >
              Publish to Donor Engagement Hub
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
