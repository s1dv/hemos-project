/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BloodGroup, BloodComponent } from '../types';

/**
 * Red Blood Cell / Whole Blood Compatibility Matrix:
 * O- is Universal RBC Donor. AB+ is Universal RBC Recipient.
 */
const RBC_COMPATIBILITY: Record<BloodGroup, BloodGroup[]> = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], // Universal Recipient
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'], // Can only receive O-
};

/**
 * Plasma Compatibility Matrix (Reverse of RBC):
 * AB is Universal Plasma Donor (has no anti-A or anti-B antibodies).
 * O is Universal Plasma Recipient.
 */
const PLASMA_COMPATIBILITY: Record<BloodGroup, BloodGroup[]> = {
  'AB+': ['AB+', 'AB-'], // AB recipient can only receive AB plasma
  'AB-': ['AB+', 'AB-'],
  'A+': ['A+', 'A-', 'AB+', 'AB-'],
  'A-': ['A+', 'A-', 'AB+', 'AB-'],
  'B+': ['B+', 'B-', 'AB+', 'AB-'],
  'B-': ['B+', 'B-', 'AB+', 'AB-'],
  'O+': ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'], // Universal recipient for plasma
  'O-': ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
};

/**
 * Platelet compatibility generally prioritizes identical or RBC-compatible matching
 */
const PLATELET_COMPATIBILITY: Record<BloodGroup, BloodGroup[]> = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'B+', 'O+'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'],
};

export function getCompatibleDonorGroups(
  recipientGroup: BloodGroup,
  component: BloodComponent = 'Whole blood'
): BloodGroup[] {
  if (component === 'Plasma') {
    return PLASMA_COMPATIBILITY[recipientGroup] || [recipientGroup];
  }
  if (component === 'Platelets') {
    return PLATELET_COMPATIBILITY[recipientGroup] || [recipientGroup];
  }
  return RBC_COMPATIBILITY[recipientGroup] || [recipientGroup];
}

export function isDonorCompatible(
  donorGroup: BloodGroup,
  recipientGroup: BloodGroup,
  component: BloodComponent = 'Whole blood'
): boolean {
  const compatibleList = getCompatibleDonorGroups(recipientGroup, component);
  return compatibleList.includes(donorGroup);
}

export function getCompatibilityNote(
  recipientGroup: BloodGroup,
  component: BloodComponent = 'Whole blood'
): string {
  if (component === 'Plasma') {
    if (recipientGroup.startsWith('O')) {
      return 'O patients are universal plasma recipients (can accept from O, A, B, AB).';
    }
    if (recipientGroup.startsWith('AB')) {
      return 'AB patients must receive AB plasma. AB donors are universal plasma donors.';
    }
    return `Accepts ${component} from groups matching: ${getCompatibleDonorGroups(recipientGroup, component).join(', ')}`;
  }

  if (recipientGroup === 'AB+') {
    return 'AB+ is the universal recipient for Red Blood Cells & Whole Blood.';
  }
  if (recipientGroup === 'O-') {
    return 'O- patients can only receive O- red cells (Universal Donor to others).';
  }
  return `Accepts ${component} from donors with: ${getCompatibleDonorGroups(recipientGroup, component).join(', ')}`;
}
