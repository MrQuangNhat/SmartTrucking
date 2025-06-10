const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerVehicles = require('../controllers/vehicles.controller');

router.post('/api/vehicles/create', authUser, controllerVehicles.createVehicle);
router.get('/api/get-vehicles', authUser, controllerVehicles.getVehicles);
router.post('/api/vehicles/update', authUser, controllerVehicles.updateVehicle);
router.post('/api/vehicles/delete', authUser, controllerVehicles.deleteVehicle);

module.exports = router;
