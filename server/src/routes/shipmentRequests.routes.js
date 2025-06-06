const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerShipmentRequests = require('../controllers/shipmentRequests.controller');

router.post('/api/shipmentRequests/create', authUser, asyncHandler(controllerShipmentRequests.createShipmentRequest));
router.post(
    '/api/shipmentRequests/calculate-price',
    authUser,
    asyncHandler(controllerShipmentRequests.calculatePriceShipmentRequest),
);

router.post(
    '/api/shipmentRequests/payments',
    authUser,
    asyncHandler(controllerShipmentRequests.paymentsShipmentRequest),
);

router.get('/api/checkdata-momo', asyncHandler(controllerShipmentRequests.checkDataMomo));
router.get('/api/checkdata-vnpay', asyncHandler(controllerShipmentRequests.checkDataVNPay));
router.get('/api/shipmentRequests', authUser, asyncHandler(controllerShipmentRequests.getShipmentRequests));

router.get('/api/get-order-staff', controllerShipmentRequests.getOrderStaff);

module.exports = router;
