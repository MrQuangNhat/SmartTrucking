const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerProviderRoutePrices = require('../controllers/providerRoutePrices.controller');

router.post(
    '/api/providerRoutePrices/create',
    authUser,
    asyncHandler(controllerProviderRoutePrices.CreateProviderRoutePrices),
);

module.exports = router;
