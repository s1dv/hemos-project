'use strict';

const { DataTypes } = require('sequelize');

/**
 * InventorySnapshot — Time-series snapshots of blood bank inventory.
 * Captured periodically (e.g. every hour or on each transaction) to power
 * trend charts, low-stock alerts, and predictive analytics dashboards.
 */
module.exports = (sequelize) => {
  const InventorySnapshot = sequelize.define(
    'InventorySnapshot',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      bloodGroup: {
        type: DataTypes.ENUM(
          'A+', 'A-', 'B+', 'B-',
          'AB+', 'AB-', 'O+', 'O-',
        ),
        allowNull: false,
      },

      units: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },

      /** Minimum safe threshold — crossing this triggers low-stock alerts */
      minThreshold: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10,
        validate: { min: 0 },
      },

      recordedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },

      bloodBankName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: 'inventory_snapshots',
      timestamps: false, // uses explicit recordedAt instead
      indexes: [
        { fields: ['bloodGroup'] },
        { fields: ['bloodBankName'] },
        { fields: ['recordedAt'] },
        { fields: ['bloodGroup', 'bloodBankName', 'recordedAt'] },
      ],
    },
  );

  // No associations — standalone analytics table
  InventorySnapshot.associate = () => {};

  return InventorySnapshot;
};
