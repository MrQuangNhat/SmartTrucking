const usersRoutes = require('./users.routes');
const vehiclesRoutes = require('./vehicles.routes');
const shipmentRequestsRoutes = require('./shipmentRequests.routes');
const transportProvidersRoutes = require('./transportProviders.routes');
const providerRoutePricesRoutes = require('./providerRoutePrices.routes');
const adminRoutePricesRoutes = require('./adminRoutePrices.routes');

function route(app) {
    app.post('/api/register', usersRoutes);
    app.post('/api/login', usersRoutes);
    app.post('/api/auth', usersRoutes);
    app.get('/api/refresh-token', usersRoutes);
    app.get('/api/logout', usersRoutes);
    app.post('/api/update-user', usersRoutes);
    app.post('/api/update-avatar', usersRoutes);
    app.post('/api/vehicles/create', vehiclesRoutes);

    //// get vehicles
    app.get('/api/get-vehicles', vehiclesRoutes);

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

    ///// transport prodiver
    app.post('/api/create-transport-provider', transportProvidersRoutes);
    app.get('/api/get-transport-providers', transportProvidersRoutes);
    app.post('/api/add-vehicle', transportProvidersRoutes);
    app.get('/api/filter-vehicle-in-shipment-request', transportProvidersRoutes);
    app.get('/api/filter-vehicles', transportProvidersRoutes);

    //// staff route
    app.get('/api/get-order-staff', shipmentRequestsRoutes);

    //// provider route prices
    app.post('/api/providerRoutePrices/create', providerRoutePricesRoutes);

    //// admin route prices
    app.post('/api/adminRoutePrices/create', adminRoutePricesRoutes);
}

module.exports = route;
