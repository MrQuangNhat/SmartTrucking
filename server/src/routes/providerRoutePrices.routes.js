const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerProviderRoutePrices = require('../controllers/providerRoutePrices.controller');

router.post(
    '/api/providerRoutePrices/create',
    authUser,
    asyncHandler(controllerProviderRoutePrices.CreateProviderRoutePrices),
);

router.get(
    '/api/providerRoutePrices/get',
    authUser,
    asyncHandler(controllerProviderRoutePrices.GetProviderRoutePrices),
);

router.post(
    '/api/providerRoutePrices/update',
    authUser,
    asyncHandler(controllerProviderRoutePrices.UpdateProviderRoutePrices),
);

router.post(
    '/api/providerRoutePrices/delete',
    authUser,
    asyncHandler(controllerProviderRoutePrices.DeleteProviderRoutePrices),
);

module.exports = router;
