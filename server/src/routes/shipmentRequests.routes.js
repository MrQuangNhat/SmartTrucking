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
router.get('/api/shipmentRequests/type', authUser, asyncHandler(controllerShipmentRequests.getOrderByType));
router.post(
    '/api/shipmentRequests/create-order-lcl-to-fcl',
    authUser,
    asyncHandler(controllerShipmentRequests.createOrderLclToFcl),
);

router.get('/api/get-order-staff', controllerShipmentRequests.getOrderStaff);

router.post(
    '/api/shipmentRequests/update-price-order-lcl',
    authUser,
    asyncHandler(controllerShipmentRequests.updatePriceOrderLcl),
);

router.get('/api/get-order-lcl-by-address', authUser, asyncHandler(controllerShipmentRequests.getOrderLclByAddress));
router.get('/api/get-all-order-fcl', authUser, asyncHandler(controllerShipmentRequests.getAllOrderFCL));
router.post(
    '/api/shipmentRequests/update-status-order-fcl',
    authUser,
    asyncHandler(controllerShipmentRequests.updateStatusOrderFcl),
);

module.exports = router;
