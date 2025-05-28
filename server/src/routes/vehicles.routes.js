const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerVehicles = require('../controllers/vehicles.controller');

router.post('/api/vehicles/create', controllerVehicles.createVehicle);

module.exports = router;
