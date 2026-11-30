'use strict';

const { DataTypes } = require('sequelize');

/**
 * DonationRecord — Immutable ledger entry for every completed blood donation.
 * Each record is linked to a donor's UserProfile and carries a unique
 * certificate ID for verification / PDF generation.
 */
module.exports = (sequelize) => {
  const DonationRecord = sequelize.define(
    'DonationRecord',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      donorProfileId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'user_profiles', key: 'id' },
        comment: 'FK → user_profiles.id (the donor)',
      },

      hospitalName: {
        type: DataTypes.STRING,
        allowNull: false,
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

      /** Short note shown on the donor's impact dashboard */
      impactNote: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      certificateId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        comment: 'Unique certificate identifier for verification',
      },

      donationDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
    },
    {
      tableName: 'donation_records',
      timestamps: true,
      updatedAt: false, // immutable ledger — no updates
      indexes: [
        { fields: ['donorProfileId'] },
        { fields: ['bloodGroup'] },
        { fields: ['donationDate'] },
        { fields: ['certificateId'], unique: true },
        { fields: ['hospitalName'] },
      ],
    },
  );

  DonationRecord.associate = (models) => {
    DonationRecord.belongsTo(models.UserProfile, {
      foreignKey: 'donorProfileId',
      as: 'donorProfile',
    });
  };

  return DonationRecord;
};
