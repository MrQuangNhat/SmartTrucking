const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerAdminRoutePrices = require('../controllers/adminRoutePrices.controller');

router.post('/api/adminRoutePrices/create', authUser, asyncHandler(controllerAdminRoutePrices.CreateAdminRoutePrices));
router.get('/api/adminRoutePrices/get', authUser, asyncHandler(controllerAdminRoutePrices.getAdminRoutePrices));
router.post('/api/adminRoutePrices/update', authUser, asyncHandler(controllerAdminRoutePrices.updateAdminRoutePrices));
router.post('/api/adminRoutePrices/delete', authUser, asyncHandler(controllerAdminRoutePrices.deleteAdminRoutePrices));

module.exports = router;
