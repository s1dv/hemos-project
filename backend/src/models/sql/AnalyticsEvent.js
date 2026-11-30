'use strict';

const { DataTypes } = require('sequelize');

/**
 * AnalyticsEvent — Lightweight, schema-flexible event log.
 * Stores arbitrary events (e.g. "donor_onboarded", "request_escalated")
 * with JSONB metadata for dashboard aggregation and audit trails.
 */
module.exports = (sequelize) => {
  const AnalyticsEvent = sequelize.define(
    'AnalyticsEvent',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      /** Dot-namespaced event type, e.g. "donor.registered", "request.escalated" */
      eventType: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      /** Who or what triggered this event (userId, service name, "system", etc.) */
      actor: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      /** Arbitrary payload — indexed with GIN for fast @> / ? queries */
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },
    },
    {
      tableName: 'analytics_events',
      timestamps: true,
      updatedAt: false, // append-only log
      indexes: [
        { fields: ['eventType'] },
        { fields: ['actor'] },
        { fields: ['createdAt'] },
        {
          fields: ['metadata'],
          using: 'GIN',
          name: 'idx_analytics_events_metadata_gin',
        },
      ],
    },
  );

  // No associations — standalone analytics table
  AnalyticsEvent.associate = () => {};

  return AnalyticsEvent;
};
