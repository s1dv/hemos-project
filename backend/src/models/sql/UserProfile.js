'use strict';

const { DataTypes } = require('sequelize');

/**
 * UserProfile — Relational mirror of core user identity.
 * Links back to the authoritative MongoDB User document via `mongoUserId`.
 * Used for structured queries, joins, and analytics that benefit from SQL.
 */
module.exports = (sequelize) => {
  const UserProfile = sequelize.define(
    'UserProfile',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },

      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      role: {
        type: DataTypes.ENUM('donor', 'requester', 'hospital', 'admin'),
        allowNull: false,
        defaultValue: 'donor',
      },

      /** ObjectId string referencing the MongoDB User document */
      mongoUserId: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'References the _id of the MongoDB User document',
      },

      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      lastLoginAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'user_profiles',
      timestamps: true, // createdAt, updatedAt
      indexes: [
        { fields: ['email'], unique: true },
        { fields: ['role'] },
        { fields: ['mongoUserId'] },
        { fields: ['isActive'] },
      ],
    },
  );

  /**
   * Called by the index loader to wire up associations.
   * @param {object} models — hash of all loaded models
   */
  UserProfile.associate = (models) => {
    // A user can have many donation records
    UserProfile.hasMany(models.DonationRecord, {
      foreignKey: 'donorProfileId',
      as: 'donations',
    });

    // A user can be matched to many request logs
    UserProfile.hasMany(models.RequestLog, {
      foreignKey: 'matchedDonorProfileId',
      as: 'matchedRequests',
    });
  };

  return UserProfile;
};
