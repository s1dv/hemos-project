/**
 * Blood Compatibility Utility
 * Determines donor-recipient compatibility for red blood cell transfusions.
 */

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

/**
 * Map of blood groups to the groups they can DONATE to.
 */
const DONATION_COMPATIBILITY = {
  'O-':  ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+':  ['O+', 'A+', 'B+', 'AB+'],
  'A-':  ['A-', 'A+', 'AB-', 'AB+'],
  'A+':  ['A+', 'AB+'],
  'B-':  ['B-', 'B+', 'AB-', 'AB+'],
  'B+':  ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

/**
 * Map of blood groups to the groups they can RECEIVE from.
 */
const RECEIVE_COMPATIBILITY = {
  'O-':  ['O-'],
  'O+':  ['O-', 'O+'],
  'A-':  ['O-', 'A-'],
  'A+':  ['O-', 'O+', 'A-', 'A+'],
  'B-':  ['O-', 'B-'],
  'B+':  ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
};

/**
 * Check if a donor blood group can donate to a recipient blood group.
 * @param {string} donorGroup
 * @param {string} recipientGroup
 * @returns {boolean}
 */
function canDonate(donorGroup, recipientGroup) {
  const targets = DONATION_COMPATIBILITY[donorGroup];
  if (!targets) return false;
  return targets.includes(recipientGroup);
}

/**
 * Get all compatible donor groups for a given recipient blood group.
 * @param {string} recipientGroup
 * @returns {string[]}
 */
function getCompatibleDonors(recipientGroup) {
  return RECEIVE_COMPATIBILITY[recipientGroup] || [];
}

/**
 * Get all compatible recipient groups for a given donor blood group.
 * @param {string} donorGroup
 * @returns {string[]}
 */
function getCompatibleRecipients(donorGroup) {
  return DONATION_COMPATIBILITY[donorGroup] || [];
}

/**
 * Check if a blood group string is valid.
 * @param {string} group
 * @returns {boolean}
 */
function isValidBloodGroup(group) {
  return BLOOD_GROUPS.includes(group);
}

module.exports = {
  BLOOD_GROUPS,
  DONATION_COMPATIBILITY,
  RECEIVE_COMPATIBILITY,
  canDonate,
  getCompatibleDonors,
  getCompatibleRecipients,
  isValidBloodGroup,
};
