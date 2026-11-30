'use strict';

const { DataTypes } = require('sequelize');

/**
 * RequestLog — Tracks the full lifecycle of a blood request.
 * Transitions through a state-machine (created → … → closed) and
 * optionally links to the donor who fulfilled the request.
 */
module.exports = (sequelize) => {
  const RequestLog = sequelize.define(
    'RequestLog',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      /** Human-readable code, e.g. REQ-901 */
      requestCode: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },

      bloodGroup: {
        type: DataTypes.ENUM(
          'A+', 'A-', 'B+', 'B-',
          'AB+', 'AB-', 'O+', 'O-',
        ),
        allowNull: false,
      },

      component: {
        type: DataTypes.ENUM('Whole blood', 'Platelets', 'Plasma'),
        allowNull: false,
        defaultValue: 'Whole blood',
      },

      units: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: { min: 1 },
      },

      urgency: {
        type: DataTypes.ENUM('Critical', 'Urgent', 'Planned'),
        allowNull: false,
        defaultValue: 'Planned',
      },

      hospitalName: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM(
          'created',
          'verified',
          'searching',
          'alerts_sent',
          'donor_accepted',
          'donor_en_route',
          'donation_confirmed',
          'closed',
        ),
        allowNull: false,
        defaultValue: 'created',
      },

      requesterName: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      /** FK → user_profiles.id — set once a matching donor is found */
      matchedDonorProfileId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'user_profiles', key: 'id' },
      },

      /** Time (in minutes) from creation to donor acceptance */
      responseTimeMinutes: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      fulfilledAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'request_logs',
      timestamps: true, // createdAt, updatedAt
      indexes: [
        { fields: ['requestCode'], unique: true },
        { fields: ['bloodGroup'] },
        { fields: ['status'] },
        { fields: ['urgency'] },
        { fields: ['matchedDonorProfileId'] },
        { fields: ['createdAt'] },
      ],
    },
  );

  RequestLog.associate = (models) => {
    RequestLog.belongsTo(models.UserProfile, {
      foreignKey: 'matchedDonorProfileId',
      as: 'matchedDonor',
    });
  };

  return RequestLog;
};
