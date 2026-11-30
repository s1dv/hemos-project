/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  UserRole,
  EmergencyRequest,
  Donor,
  InventoryItem,
  DonationCamp,
  AbuseReport,
  AuditLog,
  BloodGroup,
  BloodComponent,
  UrgencyLevel,
} from '../types';
import {
  MOCK_DONORS,
  MOCK_REQUESTS,
  INITIAL_INVENTORY,
  MOCK_DONATION_CAMPS,
  MOCK_ABUSE_REPORTS,
  MOCK_AUDIT_LOGS,
  MOCK_HOSPITALS,
} from '../data/mock';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'emergency';
}

export interface PrivacySettings {
  coarseLocationOnly: boolean;
  pushNotifications: boolean;
  smsFallback: boolean;
  voiceCallUrgent: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  isLoggedIn: boolean;
  userPhone: string;
  loginUser: (phone: string) => void;
  logoutUser: () => void;
  isPhoneMockup: boolean;
  setIsPhoneMockup: (val: boolean) => void;

  // Data states
  donors: Donor[];
  setDonors: React.Dispatch<React.SetStateAction<Donor[]>>;
  toggleDonorAvailability: (donorId?: string) => void;
  currentDonor: Donor;

  requests: EmergencyRequest[];
  activeRequestId: string;
  setActiveRequestId: (id: string) => void;
  activeRequest: EmergencyRequest | undefined;
  createNewRequest: (params: {
    bloodGroup: BloodGroup;
    component: BloodComponent;
    units: number;
    urgency: UrgencyLevel;
    hospitalId: string;
    neededByTime: string;
    notes?: string;
  }) => string;
  advanceRequestStep: (requestId: string) => void;
  verifyRequest: (requestId: string) => void;
  rejectRequest: (requestId: string) => void;
  confirmDonation: (requestId: string) => void;
  sendChatMessage: (requestId: string, text: string, sender: 'donor' | 'requester') => void;

  inventory: InventoryItem[];
  updateInventoryStock: (bloodGroup: BloodGroup, delta: number) => void;

  camps: DonationCamp[];
  toggleCampRsvp: (campId: string) => void;
  addNewCamp: (camp: Omit<DonationCamp, 'id' | 'rsvpd' | 'attendeeCount'>) => void;

  abuseReports: AbuseReport[];
  resolveAbuseReport: (reportId: string, action: 'banned' | 'dismissed') => void;

  auditLogs: AuditLog[];
  addAuditLog: (actor: string, action: string, details: string, severity?: 'info' | 'warning' | 'critical') => void;

  // Incoming Alert Simulator (for Donor)
  incomingAlert: EmergencyRequest | null;
  triggerIncomingAlert: () => void;
  acceptIncomingAlert: () => void;
  declineIncomingAlert: () => void;

  // Privacy & Settings
  privacySettings: PrivacySettings;
  updatePrivacySettings: (settings: Partial<PrivacySettings>) => void;

  // Toasts
  toasts: ToastItem[];
  showToast: (title: string, message: string, type?: ToastItem['type']) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('donor');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [userPhone, setUserPhone] = useState<string>('9876543210');
  const [isPhoneMockup, setIsPhoneMockup] = useState<boolean>(false);

  const [donors, setDonors] = useState<Donor[]>(MOCK_DONORS);
  const [requests, setRequests] = useState<EmergencyRequest[]>(MOCK_REQUESTS);
  const [activeRequestId, setActiveRequestId] = useState<string>('REQ-901');
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [camps, setCamps] = useState<DonationCamp[]>(MOCK_DONATION_CAMPS);
  const [abuseReports, setAbuseReports] = useState<AbuseReport[]>(MOCK_ABUSE_REPORTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(MOCK_AUDIT_LOGS);
  const [incomingAlert, setIncomingAlert] = useState<EmergencyRequest | null>(null);

  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    coarseLocationOnly: true,
    pushNotifications: true,
    smsFallback: true,
    voiceCallUrgent: true,
    quietHoursEnabled: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '06:00',
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = (title: string, message: string, type: ToastItem['type'] = 'info') => {
    const id = 'toast-' + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loginUser = (phone: string) => {
    setUserPhone(phone);
    setIsLoggedIn(true);
    showToast('Login Verified', 'Simulated via Twilio SMS code validation', 'success');
  };

  const logoutUser = () => {
    setIsLoggedIn(false);
    showToast('Logged Out', 'Session cleared for demo', 'info');
  };

  const currentDonor = donors[0]; // Arjun M. default

  const toggleDonorAvailability = (donorId: string = 'donor-1') => {
    setDonors((prev) =>
      prev.map((d) => {
        if (d.id === donorId) {
          const updated = !d.isAvailable;
          showToast(
            'Availability Updated',
            updated ? 'You are now marked Available for immediate dispatches' : 'Marked offline',
            updated ? 'success' : 'warning'
          );
          return { ...d, isAvailable: updated };
        }
        return d;
      })
    );
  };

  const addAuditLog = (
    actor: string,
    action: string,
    details: string,
    severity: 'info' | 'warning' | 'critical' = 'info'
  ) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const newLog: AuditLog = {
      id: 'log-' + Math.random().toString(36).substr(2, 6),
      timestamp: timeStr,
      actor,
      action,
      details,
      severity,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const activeRequest = requests.find((r) => r.id === activeRequestId) || requests[0];

  const createNewRequest = ({
    bloodGroup,
    component,
    units,
    urgency,
    hospitalId,
    neededByTime,
    notes,
  }: {
    bloodGroup: BloodGroup;
    component: BloodComponent;
    units: number;
    urgency: UrgencyLevel;
    hospitalId: string;
    neededByTime: string;
    notes?: string;
  }): string => {
    const matchedHospital = MOCK_HOSPITALS.find((h) => h.id === hospitalId) || MOCK_HOSPITALS[0];
    const newId = 'REQ-' + (900 + requests.length + 1);
    const newReq: EmergencyRequest = {
      id: newId,
      patientCode: 'PT-' + Math.floor(1000 + Math.random() * 9000),
      bloodGroup,
      component,
      units,
      urgency,
      hospitalId,
      hospitalName: matchedHospital.name,
      neededByTime,
      createdAt: 'Just now',
      status: 'created',
      requesterName: 'Admitted Patient Kin',
      requesterPhone: userPhone || '98XXXXXX00',
      notes,
      currentWave: 1,
      waves: [
        { wave: 1, radiusKm: 3, targetCount: 10, notified: 10, accepted: 0, declined: 0, status: 'active' },
        { wave: 2, radiusKm: 6, targetCount: 18, notified: 0, accepted: 0, declined: 0, status: 'queued' },
        { wave: 3, radiusKm: 10, targetCount: 30, notified: 0, accepted: 0, declined: 0, status: 'queued' },
      ],
      notificationPipeline: [
        { channel: 'Push (FCM)', status: 'delivered', timestamp: 'Just now', recipientCount: 10, latencyMs: 140 },
        { channel: 'SMS (Twilio)', status: 'pending', timestamp: '--', recipientCount: 0, latencyMs: 0 },
        { channel: 'Voice Call', status: 'pending', timestamp: '--', recipientCount: 0, latencyMs: 0 },
      ],
      chatMessages: [
        {
          id: 'cm-init',
          sender: 'system',
          senderName: 'Hemos Engine',
          text: `Emergency request ${newId} created for ${units} unit(s) of ${bloodGroup} ${component} at ${matchedHospital.name}. Broadcast Wave 1 initiated.`,
          time: 'Just now',
        },
      ],
    };

    setRequests((prev) => [newReq, ...prev]);
    setActiveRequestId(newId);
    addAuditLog('REQUESTER_CLIENT', 'REQUEST_CREATED', `Created emergency dispatch ${newId} for ${bloodGroup}`);
    showToast('Emergency Broadcast Sent', `Wave 1 dispatched to nearest ${bloodGroup} donors`, 'emergency');

    // Simulate auto-advancing after a short delay
    setTimeout(() => {
      setRequests((prev) =>
        prev.map((r) => {
          if (r.id === newId) {
            return {
              ...r,
              status: 'verified',
              chatMessages: [
                ...r.chatMessages,
                {
                  id: 'cm-ver',
                  sender: 'system',
                  senderName: 'Hospital Triage',
                  text: 'Request clinical verification confirmed by St. Jude ER triage desk.',
                  time: '1m ago',
                },
              ],
            };
          }
          return r;
        })
      );
    }, 4000);

    return newId;
  };

  const advanceRequestStep = (requestId: string) => {
    const statusOrder: EmergencyRequest['status'][] = [
      'created',
      'verified',
      'searching',
      'alerts_sent',
      'donor_accepted',
      'donor_en_route',
      'donation_confirmed',
      'closed',
    ];

    setRequests((prev) =>
      prev.map((req) => {
        if (req.id === requestId) {
          const currentIndex = statusOrder.indexOf(req.status);
          const nextIndex = Math.min(currentIndex + 1, statusOrder.length - 1);
          const nextStatus = statusOrder[nextIndex];

          let updatedReq = { ...req, status: nextStatus };

          if (nextStatus === 'donor_accepted') {
            updatedReq.matchedDonor = donors[0];
            updatedReq.etaMinutes = 18;
            updatedReq.waves = req.waves.map((w, idx) =>
              idx === 0 ? { ...w, accepted: 1, status: 'completed' } : w
            );
            updatedReq.chatMessages = [
              ...req.chatMessages,
              {
                id: 'm-' + Date.now(),
                sender: 'donor',
                senderName: donors[0].name,
                text: 'I have accepted this emergency dispatch. I will arrive at the blood bank shortly.',
                time: 'Just now',
              },
            ];
          } else if (nextStatus === 'donor_en_route') {
            updatedReq.etaMinutes = 10;
          } else if (nextStatus === 'donation_confirmed') {
            updatedReq.etaMinutes = 0;
            updatedReq.chatMessages = [
              ...req.chatMessages,
              {
                id: 'm-' + Date.now(),
                sender: 'system',
                senderName: 'Hospital Blood Bank',
                text: 'Donor check-in and blood collection verified. Gratitude to our voluntary lifesaver!',
                time: 'Just now',
              },
            ];
          }

          addAuditLog('DISPATCH_SIMULATOR', 'STEP_ADVANCED', `Request ${req.id} advanced to ${nextStatus}`);
          showToast('Status Advanced', `Request ${req.id} is now ${nextStatus.replace('_', ' ').toUpperCase()}`, 'info');
          return updatedReq;
        }
        return req;
      })
    );
  };

  const verifyRequest = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'searching' } : r))
    );
    addAuditLog('HOSPITAL_STAFF', 'REQUEST_VERIFIED', `Staff verified medical authenticity of ${requestId}`);
    showToast('Verified', `Request ${requestId} approved & wave dispatched`, 'success');
  };

  const rejectRequest = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'closed' } : r))
    );
    addAuditLog('HOSPITAL_STAFF', 'REQUEST_REJECTED', `Staff flagged ${requestId} as invalid/duplicate`, 'warning');
    showToast('Rejected', `Request ${requestId} cancelled`, 'warning');
  };

  const confirmDonation = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'donation_confirmed' } : r))
    );
    addAuditLog('HOSPITAL_STAFF', 'DONATION_CONFIRMED', `Blood donation confirmed for ${requestId}`);
    showToast('Donation Confirmed', 'Certificate issued & points allocated to voluntary donor!', 'success');
  };

  const sendChatMessage = (requestId: string, text: string, sender: 'donor' | 'requester') => {
    if (!text.trim()) return;
    const newMsg = {
      id: 'msg-' + Date.now(),
      sender,
      senderName: sender === 'donor' ? currentDonor.name : 'Requester Attendant',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setRequests((prev) =>
      prev.map((req) => {
        if (req.id === requestId) {
          return {
            ...req,
            chatMessages: [...req.chatMessages, newMsg],
          };
        }
        return req;
      })
    );
  };

  const updateInventoryStock = (bloodGroup: BloodGroup, delta: number) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.bloodGroup === bloodGroup) {
          const updatedUnits = Math.max(0, item.units + delta);
          return {
            ...item,
            units: updatedUnits,
            lastUpdated: 'Just now',
          };
        }
        return item;
      })
    );
    addAuditLog('BLOOD_BANK_MANAGER', 'INVENTORY_STOCK_UPDATE', `Updated ${bloodGroup} stock by ${delta > 0 ? '+' : ''}${delta}`);
    showToast('Inventory Updated', `${bloodGroup} stock adjusted by ${delta > 0 ? '+' : ''}${delta}`, 'info');
  };

  const toggleCampRsvp = (campId: string) => {
    setCamps((prev) =>
      prev.map((c) => {
        if (c.id === campId) {
          const rsvpd = !c.rsvpd;
          showToast(
            rsvpd ? 'RSVP Confirmed' : 'RSVP Cancelled',
            rsvpd ? `You are registered for ${c.title}` : `Withdrawn from ${c.title}`,
            rsvpd ? 'success' : 'info'
          );
          return {
            ...c,
            rsvpd,
            attendeeCount: rsvpd ? c.attendeeCount + 1 : c.attendeeCount - 1,
          };
        }
        return c;
      })
    );
  };

  const addNewCamp = (campData: Omit<DonationCamp, 'id' | 'rsvpd' | 'attendeeCount'>) => {
    const newCamp: DonationCamp = {
      ...campData,
      id: 'camp-' + (camps.length + 1),
      rsvpd: false,
      attendeeCount: 1,
    };
    setCamps((prev) => [newCamp, ...prev]);
    showToast('Donation Camp Published', `${campData.title} is now visible to all voluntary donors`, 'success');
  };

  const resolveAbuseReport = (reportId: string, action: 'banned' | 'dismissed') => {
    setAbuseReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: action } : r))
    );
    addAuditLog('ADMIN_SECURITY', action === 'banned' ? 'ACCOUNT_BANNED' : 'REPORT_DISMISSED', `Processed report ${reportId}`);
    showToast(
      action === 'banned' ? 'Account Banned' : 'Report Dismissed',
      `Audit entry logged with security token`,
      action === 'banned' ? 'warning' : 'info'
    );
  };

  const triggerIncomingAlert = () => {
    // Pick or create emergency alert card
    const target = requests.find((r) => r.status === 'searching' || r.urgency === 'Critical') || requests[0];
    setIncomingAlert(target);
    showToast('Simulated Incoming Dispatch', `Critical request matched to your blood profile!`, 'emergency');
  };

  const acceptIncomingAlert = () => {
    if (incomingAlert) {
      advanceRequestStep(incomingAlert.id);
      setActiveRequestId(incomingAlert.id);
      setIncomingAlert(null);
      showToast('Dispatch Accepted', 'Routing to live tracking and hospital triage directions', 'success');
    }
  };

  const declineIncomingAlert = () => {
    if (incomingAlert) {
      addAuditLog('DONOR_APP', 'DISPATCH_DECLINED', `Donor declined dispatch for ${incomingAlert.id}`);
      showToast('Dispatch Declined', 'Alert passed to next matched wave donor', 'warning');
      setIncomingAlert(null);
    }
  };

  const updatePrivacySettings = (settings: Partial<PrivacySettings>) => {
    setPrivacySettings((prev) => ({ ...prev, ...settings }));
    showToast('Privacy Preferences Saved', 'Settings updated locally on device', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        isLoggedIn,
        userPhone,
        loginUser,
        logoutUser,
        isPhoneMockup,
        setIsPhoneMockup,
        donors,
        setDonors,
        toggleDonorAvailability,
        currentDonor,
        requests,
        activeRequestId,
        setActiveRequestId,
        activeRequest,
        createNewRequest,
        advanceRequestStep,
        verifyRequest,
        rejectRequest,
        confirmDonation,
        sendChatMessage,
        inventory,
        updateInventoryStock,
        camps,
        toggleCampRsvp,
        addNewCamp,
        abuseReports,
        resolveAbuseReport,
        auditLogs,
        addAuditLog,
        incomingAlert,
        triggerIncomingAlert,
        acceptIncomingAlert,
        declineIncomingAlert,
        privacySettings,
        updatePrivacySettings,
        toasts,
        showToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
