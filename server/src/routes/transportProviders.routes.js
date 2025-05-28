const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerTransportProviders = require('../controllers/transportProviders.controller');

router.post('/api/create-transport-provider', asyncHandler(controllerTransportProviders.createTransportProvider));
router.get('/api/get-transport-providers', asyncHandler(controllerTransportProviders.getTransportProviders));
router.post(
    '/api/add-vehicle-to-shipment-request',
    asyncHandler(controllerTransportProviders.addVehicleToShipmentRequest),
);

router.get(
    '/api/filter-vehicle-in-shipment-request',
    asyncHandler(controllerTransportProviders.filterVehicleInShipmentRequest),
);

module.exports = router;
