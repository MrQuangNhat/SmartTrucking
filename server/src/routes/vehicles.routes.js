const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authProvider } = require('../auth/checkAuth');

const controllerVehicles = require('../controllers/vehicles.controller');

router.post('/api/vehicles/create', authUser, controllerVehicles.createVehicle);
router.get('/api/get-vehicles-in-provider', authProvider, controllerVehicles.getVehicles);
router.post('/api/vehicles/update', authUser, controllerVehicles.updateVehicle);
router.post('/api/vehicles/delete', authUser, controllerVehicles.deleteVehicle);
router.get('/api/vehicles/get-vehicle-by-provider-id', authUser, controllerVehicles.getVehicleByProviderId);

module.exports = router;
