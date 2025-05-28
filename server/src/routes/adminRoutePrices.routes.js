const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerAdminRoutePrices = require('../controllers/adminRoutePrices.controller');

router.post('/api/adminRoutePrices/create', authUser, asyncHandler(controllerAdminRoutePrices.CreateAdminRoutePrices));

module.exports = router;
