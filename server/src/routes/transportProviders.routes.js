const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerTransportProviders = require('../controllers/transportProviders.controller');

router.post(
    '/api/create-transport-provider',
    authUser,
    asyncHandler(controllerTransportProviders.createTransportProvider),
);
router.get('/api/get-transport-providers', asyncHandler(controllerTransportProviders.getTransportProviders));
router.post('/api/add-vehicle', asyncHandler(controllerTransportProviders.addVehicleToShipmentRequest));

router.get('/api/filter-vehicles', asyncHandler(controllerTransportProviders.filterVehicleInShipmentRequest));

router.get('/api/get-all-transport-providers', asyncHandler(controllerTransportProviders.getAllTransportProviders));

router.post(
    '/api/update-transport-provider-status',
    asyncHandler(controllerTransportProviders.updateTransportProviderStatus),
);

router.post('/api/delete-transport-provider', asyncHandler(controllerTransportProviders.deleteTransportProvider));

router.get(
    '/api/get-transport-provider-by-id-user',
    authUser,
    asyncHandler(controllerTransportProviders.getTransportProviderByIdUser),
);

router.post(
    '/api/update-transport-provider',
    authUser,
    asyncHandler(controllerTransportProviders.updateTransportProvider),
);

module.exports = router;
