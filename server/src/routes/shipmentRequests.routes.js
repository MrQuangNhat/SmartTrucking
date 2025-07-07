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

//////////////
router.get(
    '/api/find-transport-in-order',
    authUser,
    asyncHandler(controllerShipmentRequests.findTransportProviderInOrder),
);

router.get('/api/find-one-shipment-request', authUser, asyncHandler(controllerShipmentRequests.findOneShipmentRequest));
router.post(
    '/api/shipmentRequests/update-provider-in-order-fcl-new',
    authUser,
    asyncHandler(controllerShipmentRequests.updateProviderInOrderFCLNew),
);

router.get('/api/get-order-lcl-to-fcl', authUser, asyncHandler(controllerShipmentRequests.getOrderLclToFcl));

router.get('/api/get-order-fcl-by-provider', authUser, asyncHandler(controllerShipmentRequests.getOrderFclByProvider));

router.post(
    '/api/shipmentRequests/update-status-order-fcl-provider',
    authUser,
    asyncHandler(controllerShipmentRequests.updateStatusOrderFclProvider),
);

router.get('/api/get-order-by-user', authUser, asyncHandler(controllerShipmentRequests.getOrderByUser));

router.post(
    '/api/shipmentRequests/cancel-order-fcl',
    authUser,
    asyncHandler(controllerShipmentRequests.cancelOrderFcl),
);

router.get('/api/get-order-admin', asyncHandler(controllerShipmentRequests.getOrderAdmin));

router.get('/api/get-order-by-id', authUser, asyncHandler(controllerShipmentRequests.getOrderById));

router.post(
    '/api/shipmentRequests/cancel-order-fcl-provider',
    authUser,
    asyncHandler(controllerShipmentRequests.cancelOrderFclProvider),
);

module.exports = router;
