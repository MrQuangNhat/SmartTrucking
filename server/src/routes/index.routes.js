const usersRoutes = require('./users.routes');
const vehiclesRoutes = require('./vehicles.routes');
const shipmentRequestsRoutes = require('./shipmentRequests.routes');
const transportProvidersRoutes = require('./transportProviders.routes');
const providerRoutePricesRoutes = require('./providerRoutePrices.routes');
const adminRoutePricesRoutes = require('./adminRoutePrices.routes');
const previewOrderRoutes = require('./previewOrder.routes');

function route(app) {
    app.post('/api/register', usersRoutes);
    app.post('/api/login', usersRoutes);
    app.post('/api/auth', usersRoutes);
    app.get('/api/refresh-token', usersRoutes);
    app.get('/api/logout', usersRoutes);
    app.post('/api/update-user', usersRoutes);
    app.post('/api/update-avatar', usersRoutes);
    app.post('/api/vehicles/create', vehiclesRoutes);
    app.get('/api/get-users-admin', usersRoutes);
    app.post('/api/update-user-admin', usersRoutes);
    app.post('/api/delete-user-admin', usersRoutes);
    app.get('/api/get-statistics-dashboard', usersRoutes);
    app.get('/api/get-statistics-staff', usersRoutes);
    app.get('/api/get-statistics-provider', usersRoutes);

    app.get('/api/check-provider', usersRoutes);
    app.get('/api/check-staff', usersRoutes);
    app.get('/api/check-admin', usersRoutes);
    //// get vehicles
    app.get('/api/get-vehicles-in-provider', vehiclesRoutes);
    app.post('/api/vehicles/update', vehiclesRoutes);
    app.post('/api/vehicles/delete', vehiclesRoutes);
    app.get('/api/vehicles/get-vehicle-by-provider-id', vehiclesRoutes);
    //// shipment requests
    app.post('/api/shipmentRequests/calculate-price', shipmentRequestsRoutes);
    app.post('/api/shipmentRequests/create', shipmentRequestsRoutes);
    app.post('/api/shipmentRequests/payments', shipmentRequestsRoutes);
    app.get('/api/checkdata-momo', shipmentRequestsRoutes);
    app.get('/api/checkdata-vnpay', shipmentRequestsRoutes);
    app.get('/api/shipmentRequests', shipmentRequestsRoutes);
    app.get('/api/shipmentRequests/type', shipmentRequestsRoutes);
    app.post('/api/shipmentRequests/create-order-lcl-to-fcl', shipmentRequestsRoutes);
    app.post('/api/shipmentRequests/update-price-order-lcl', shipmentRequestsRoutes);
    app.get('/api/get-order-lcl-by-address', shipmentRequestsRoutes);
    app.get('/api/get-all-order-fcl', shipmentRequestsRoutes);
    app.post('/api/shipmentRequests/update-status-order-fcl', shipmentRequestsRoutes);
    app.post('/api/shipmentRequests/update-status-order-fcl-provider', shipmentRequestsRoutes);
    app.get('/api/get-order-by-user', shipmentRequestsRoutes);
    app.post('/api/shipmentRequests/cancel-order-fcl', shipmentRequestsRoutes);
    app.get('/api/get-order-admin', shipmentRequestsRoutes);
    app.get('/api/get-order-by-id', shipmentRequestsRoutes);
    app.post('/api/shipmentRequests/cancel-order-fcl-provider', shipmentRequestsRoutes);

    ///// transport prodiver
    app.post('/api/create-transport-provider', transportProvidersRoutes);
    app.get('/api/get-transport-providers', transportProvidersRoutes);
    app.post('/api/add-vehicle', transportProvidersRoutes);
    app.get('/api/filter-vehicle-in-shipment-request', transportProvidersRoutes);
    app.get('/api/filter-vehicles', transportProvidersRoutes);
    app.get('/api/get-all-transport-providers', transportProvidersRoutes);
    app.post('/api/update-transport-provider-status', transportProvidersRoutes);
    app.post('/api/delete-transport-provider', transportProvidersRoutes);
    app.get('/api/get-transport-provider-by-id-user', transportProvidersRoutes);
    app.post('/api/update-transport-provider', transportProvidersRoutes);
    app.get('/api/get-order-fcl-by-provider', shipmentRequestsRoutes);
    app.get('/api/get-transport-provider-admin', transportProvidersRoutes);

    ////// new find transport in order
    app.get('/api/find-transport-in-order', shipmentRequestsRoutes);
    app.get('/api/find-one-shipment-request', shipmentRequestsRoutes);
    app.post('/api/shipmentRequests/update-provider-in-order-fcl-new', shipmentRequestsRoutes);
    app.get('/api/get-order-lcl-to-fcl', shipmentRequestsRoutes);

    //// staff route
    app.get('/api/get-order-staff', shipmentRequestsRoutes);

    //// provider route prices
    app.post('/api/providerRoutePrices/create', providerRoutePricesRoutes);
    app.get('/api/providerRoutePrices/get', providerRoutePricesRoutes);
    app.post('/api/providerRoutePrices/update', providerRoutePricesRoutes);
    app.post('/api/providerRoutePrices/delete', providerRoutePricesRoutes);

    //// admin route prices
    app.post('/api/adminRoutePrices/create', adminRoutePricesRoutes);
    app.get('/api/adminRoutePrices/get', adminRoutePricesRoutes);
    app.post('/api/adminRoutePrices/update', adminRoutePricesRoutes);
    app.post('/api/adminRoutePrices/delete', adminRoutePricesRoutes);

    //// preview order
    app.post('/api/previewOrder/create', previewOrderRoutes);
}

module.exports = route;
