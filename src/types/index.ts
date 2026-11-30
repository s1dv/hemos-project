/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'donor' | 'requester' | 'hospital' | 'admin';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type BloodComponent = 'Whole blood' | 'Platelets' | 'Plasma';

export type UrgencyLevel = 'Critical' | 'Urgent' | 'Planned';

export type RequestStatus = 
  | 'created'
  | 'verified'
  | 'searching'
  | 'alerts_sent'
  | 'donor_accepted'
  | 'donor_en_route'
  | 'donation_confirmed'
  | 'closed';

export interface DonorBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedDate?: string;
  unlocked: boolean;
}

export interface DonorHistoryItem {
  id: string;
  date: string;
  hospitalName: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  units: number;
  impactNote: string;
  certificateId: string;
}

export interface Donor {
  id: string;
  name: string; // e.g. "Dev M."
  bloodGroup: BloodGroup;
  distanceKm: number;
  isAvailable: boolean;
  isEligible: boolean;
  lastDonationDate: string;
  nextEligibleDate: string;
  daysUntilEligible: number;
  eligibilityProgressPercent: number;
  reliabilityScore: number; // e.g. 98
  phoneMasked: string;
  totalDonations: number;
  livesHelped: number;
  currentStreak: number;
  verified: boolean;
  badges: DonorBadge[];
  donationHistory: DonorHistoryItem[];
  // SVG relative map coordinates (0-800, 0-600)
  mapCoord: { x: number; y: number };
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  verified: boolean;
  mapCoord: { x: number; y: number };
  emergencyContact: string;
}

export interface BloodBank {
  id: string;
  name: string;
  distanceKm: number;
  phone: string;
  stockOverview: Record<BloodGroup, number>;
  mapCoord: { x: number; y: number };
}

export interface AlertWave {
  wave: number;
  radiusKm: number;
  targetCount: number;
  notified: number;
  accepted: number;
  declined: number;
  status: 'completed' | 'active' | 'queued';
}

export interface NotificationFallback {
  channel: 'Push (FCM)' | 'SMS (Twilio)' | 'Voice Call';
  status: 'delivered' | 'calling' | 'fallback' | 'pending';
  timestamp: string;
  recipientCount: number;
  latencyMs: number;
}

export interface ChatMessage {
  id: string;
  sender: 'donor' | 'requester' | 'system';
  senderName: string;
  text: string;
  time: string;
}

export interface EmergencyRequest {
  id: string;
  patientCode: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  units: number;
  urgency: UrgencyLevel;
  hospitalId: string;
  hospitalName: string;
  neededByTime: string;
  createdAt: string;
  status: RequestStatus;
  requesterName: string;
  requesterPhone: string;
  notes?: string;
  matchedDonor?: Donor;
  etaMinutes?: number;
  currentWave: number;
  waves: AlertWave[];
  notificationPipeline: NotificationFallback[];
  chatMessages: ChatMessage[];
}

export interface InventoryItem {
  bloodGroup: BloodGroup;
  units: number;
  minThreshold: number;
  expiryDate: string;
  daysToExpiry: number;
  shelfLifeDays: number;
  lastUpdated: string;
}

export interface DonationCamp {
  id: string;
  title: string;
  organizer: string;
  location: string;
  date: string;
  time: string;
  rsvpd: boolean;
  attendeeCount: number;
  targetBeds: number;
}

export interface AbuseReport {
  id: string;
  reportedName: string;
  reporterRole: string;
  reason: string;
  timestamp: string;
  evidence: string;
  status: 'pending' | 'banned' | 'dismissed';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
  severity: 'info' | 'warning' | 'critical';
}
