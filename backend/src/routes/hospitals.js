/**
 * Hospital & BloodBank Routes — /api/hospitals & /api/bloodbanks
 */

const express = require('express');
const hospitalController = require('../controllers/hospitalController');

const hospitalRouter = express.Router();
hospitalRouter.get('/', hospitalController.listHospitals);
hospitalRouter.get('/:id', hospitalController.getHospital);

const bloodBankRouter = express.Router();
bloodBankRouter.get('/', hospitalController.listBloodBanks);
bloodBankRouter.get('/:id', hospitalController.getBloodBank);

module.exports = { hospitalRouter, bloodBankRouter };
