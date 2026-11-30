/**
 * Request Controller
 * Handles emergency blood donation requests lifecycle and chat.
 */

const { validationResult } = require('express-validator');
const EmergencyRequest = require('../models/mongo/EmergencyRequest');
const Hospital = require('../models/mongo/Hospital');
const { paginate, generateRequestId, generateCertificateId } = require('../utils/helpers');
const { isValidBloodGroup } = require('../utils/bloodCompatibility');

// PostgreSQL models for analytics logging
let RequestLog, AnalyticsEvent;
try {
  const sqlDb = require('../models/sql');
  RequestLog = sqlDb.RequestLog;
  AnalyticsEvent = sqlDb.AnalyticsEvent;
} catch {
  // Postgres models may not be initialised yet
}

const VALID_STATUSES = [
  'created',
  'verified',
  'searching',
  'alerts_sent',
  'donor_accepted',
  'donor_en_route',
  'donation_confirmed',
  'closed',
];

/**
 * GET /api/requests
 * Query: status, urgency, bloodGroup, page, limit
 */
exports.list = async (req, res) => {
  try {
    const { status, urgency, bloodGroup, page, limit } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (urgency) filter.urgency = urgency;
    if (bloodGroup && isValidBloodGroup(bloodGroup)) filter.bloodGroup = bloodGroup;

    const query = EmergencyRequest.find(filter)
      .populate('hospitalId', 'name address city')
      .populate('matchedDonorId', 'name bloodGroup phoneMasked')
      .sort({ createdAt: -1 });

    const { docs, pagination } = await paginate(query, page, limit);
    res.json({ success: true, data: { requests: docs, pagination } });
  } catch (err) {
    console.error('List requests error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch requests' });
  }
};

/**
 * POST /api/requests
 */
exports.create = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, error: errors.array() });
    }

    const {
      patientCode,
      bloodGroup,
      component,
      units,
      urgency,
      hospitalId,
      hospitalName,
      neededByTime,
      requesterName,
      requesterPhone,
      notes,
    } = req.body;

    let resolvedHospitalName = hospitalName;
    if (hospitalId && !resolvedHospitalName) {
      const hosp = await Hospital.findById(hospitalId);
      if (hosp) resolvedHospitalName = hosp.name;
    }

    const requestId = generateRequestId();
    const request = await EmergencyRequest.create({
      requestId,
      patientCode: patientCode || `PT-${Math.floor(1000 + Math.random() * 9000)}`,
      bloodGroup,
      component: component || 'Whole blood',
      units: units || 1,
      urgency: urgency || 'Urgent',
      hospitalId: hospitalId || undefined,
      hospitalName: resolvedHospitalName || 'General Hospital',
      neededByTime: neededByTime || 'ASAP',
      requesterName: requesterName || req.user.name,
      requesterPhone: requesterPhone || req.user.phone || '',
      notes,
      status: 'created',
      waves: [
        { wave: 1, radiusKm: 3, targetCount: 10, notified: 0, accepted: 0, declined: 0, status: 'pending' },
        { wave: 2, radiusKm: 6, targetCount: 18, notified: 0, accepted: 0, declined: 0, status: 'pending' },
        { wave: 3, radiusKm: 10, targetCount: 30, notified: 0, accepted: 0, declined: 0, status: 'pending' },
      ],
    });

    // Log to PostgreSQL
    if (RequestLog) {
      RequestLog.create({
        requestCode: request.requestId,
        bloodGroup,
        component: request.component,
        units: request.units,
        urgency: request.urgency,
        hospitalName: request.hospitalName,
        status: 'created',
        requesterName: request.requesterName,
      }).catch((e) => console.error('PG RequestLog write failed:', e.message));
    }

    res.status(201).json({ success: true, data: request });
  } catch (err) {
    console.error('Create request error:', err);
    res.status(500).json({ success: false, error: 'Failed to create request' });
  }
};

/**
 * GET /api/requests/:id
 */
exports.getById = async (req, res) => {
  try {
    const request = await EmergencyRequest.findById(req.params.id)
      .populate('hospitalId', 'name address city phone')
      .populate('matchedDonorId', 'name bloodGroup phoneMasked reliabilityScore');

    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }
    res.json({ success: true, data: request });
  } catch (err) {
    console.error('Get request error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch request' });
  }
};

/**
 * PATCH /api/requests/:id/status
 */
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const request = await EmergencyRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    // Update PostgreSQL RequestLog
    if (RequestLog) {
      RequestLog.update(
        { status },
        { where: { requestCode: request.requestId } }
      ).catch((e) => console.error('PG RequestLog update failed:', e.message));
    }

    res.json({ success: true, data: request });
  } catch (err) {
    console.error('Update status error:', err);
    res.status(500).json({ success: false, error: 'Failed to update status' });
  }
};

/**
 * PATCH /api/requests/:id/verify
 */
exports.verify = async (req, res) => {
  try {
    const request = await EmergencyRequest.findByIdAndUpdate(
      req.params.id,
      { status: 'verified' },
      { new: true }
    );
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }
    res.json({ success: true, data: request });
  } catch (err) {
    console.error('Verify request error:', err);
    res.status(500).json({ success: false, error: 'Failed to verify request' });
  }
};

/**
 * PATCH /api/requests/:id/reject
 */
exports.reject = async (req, res) => {
  try {
    const { reason } = req.body;
    const request = await EmergencyRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    request.status = 'closed';
    if (reason) {
      request.notes = request.notes ? `${request.notes} | Rejected: ${reason}` : `Rejected: ${reason}`;
    }
    await request.save();

    res.json({ success: true, data: request });
  } catch (err) {
    console.error('Reject request error:', err);
    res.status(500).json({ success: false, error: 'Failed to reject request' });
  }
};

/**
 * PATCH /api/requests/:id/confirm-donation
 */
exports.confirmDonation = async (req, res) => {
  try {
    const { donorId } = req.body;
    const certificateId = generateCertificateId();

    const request = await EmergencyRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    request.status = 'donation_confirmed';
    if (donorId) {
      request.matchedDonorId = donorId;
    }
    request.chatMessages.push({
      sender: 'system',
      senderName: 'Hemos System',
      text: `Donation confirmed! Certificate issued: ${certificateId}`,
      time: new Date(),
    });
    await request.save();

    // Log analytics event to PostgreSQL
    if (AnalyticsEvent) {
      AnalyticsEvent.create({
        eventType: 'donation_confirmed',
        actor: req.user.id,
        metadata: {
          requestId: request.requestId,
          bloodGroup: request.bloodGroup,
          certificateId,
          donorId: donorId || null,
        },
      }).catch((e) => console.error('PG AnalyticsEvent write failed:', e.message));
    }

    res.json({ success: true, data: { request, certificateId } });
  } catch (err) {
    console.error('Confirm donation error:', err);
    res.status(500).json({ success: false, error: 'Failed to confirm donation' });
  }
};

/**
 * POST /api/requests/:id/chat
 */
exports.sendChat = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, error: errors.array() });
    }

    const request = await EmergencyRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    const text = req.body.text || req.body.message;
    const msg = {
      sender: req.user.role || 'requester',
      senderName: req.user.name,
      text,
      time: new Date(),
    };

    request.chatMessages.push(msg);
    await request.save();

    res.status(201).json({ success: true, data: msg });
  } catch (err) {
    console.error('Send chat error:', err);
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
};

/**
 * GET /api/requests/:id/chat
 */
exports.getChat = async (req, res) => {
  try {
    const request = await EmergencyRequest.findById(req.params.id).select('chatMessages');
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    res.json({ success: true, data: { messages: request.chatMessages || [] } });
  } catch (err) {
    console.error('Get chat error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch messages' });
  }
};
