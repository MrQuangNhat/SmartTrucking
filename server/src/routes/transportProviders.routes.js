const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authProvider } = require('../auth/checkAuth');

const controllerTransportProviders = require('../controllers/transportProviders.controller');

const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'src/uploads/avatars');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

var upload = multer({ storage: storage });

router.post(
    '/api/create-transport-provider',
    authProvider,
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
    upload.single('avatar'),
    asyncHandler(controllerTransportProviders.updateTransportProvider),
);

router.get('/api/get-transport-provider-admin', asyncHandler(controllerTransportProviders.getTransportProviderAdmin));

module.exports = router;
