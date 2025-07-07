import axios from 'axios';

import Cookies from 'js-cookie';

const request = axios.create({
    baseURL: 'http://localhost:3000',
    withCredentials: true,
});

export const requestRegister = async (data) => {
    const res = await request.post('/api/register', data);
    return res.data;
};

export const requestLogin = async (data) => {
    const res = await request.post('/api/login', data);
    return res.data;
};

export const requestLoginGoogle = async (data) => {
    const res = await request.post('/api/login', data);
    return res.data;
};

export const requestRefreshToken = async () => {
    const res = await request.get('/api/refresh-token');
    return res.data;
};

export const requestAuth = async () => {
    const res = await request.post('/api/auth');
    return res.data;
};

export const requestGetTransportProvider = async () => {
    const res = await request.get('/api/get-transport-providers');
    return res.data;
};

export const requestCreateBooking = async (data) => {
    const res = await request.post('/api/create-booking', data);
    return res.data;
};

export const requestCalculatePrice = async (data) => {
    const res = await request.post('/api/shipmentRequests/calculate-price', data);
    return res.data;
};

export const requestCreateShipmentRequest = async (data) => {
    const res = await request.post('/api/shipmentRequests/create', data);
    return res.data;
};

export const requestGetOrderStaff = async () => {
    const res = await request.get('api/get-order-staff');
    return res.data;
};

export const requestUpdatePriceOrderLcl = async (data) => {
    const res = await request.post('/api/shipmentRequests/update-price-order-lcl', data);
    return res.data;
};

export const requestGetOrderLclByAddress = async (data) => {
    const res = await request.get('/api/get-order-lcl-by-address', { params: data });
    return res.data;
};

export const requestGetTransportProviders = async () => {
    const res = await request.get('/api/get-transport-providers');
    return res.data;
};

export const requestGetVehicles = async (data) => {
    const res = await request.get('/api/get-vehicles', { params: data });
    return res.data;
};

export const requestGetOrderByType = async (data) => {
    const res = await request.get('/api/shipmentRequests/type', { params: data });
    return res.data;
};

export const requestCreateOrderLclToFcl = async (data) => {
    const res = await request.post('/api/shipmentRequests/create-order-lcl-to-fcl', data);
    return res.data;
};

export const requestGetAllOrderFCL = async () => {
    const res = await request.get('/api/get-all-order-fcl');
    return res.data;
};

export const requestFilterVehicles = async (data) => {
    const res = await request.get('/api/filter-vehicles', { params: data });
    return res.data;
};

export const requestAddVehicleToShipmentRequest = async (data) => {
    const res = await request.post('/api/add-vehicle', data);
    return res.data;
};

export const requestGetAllVehicles = async () => {
    const res = await request.get('/api/get-vehicles-in-provider');
    return res.data;
};

export const requestUpdateVehicle = async (data) => {
    const res = await request.post('/api/vehicles/update', data);
    return res.data;
};

export const requestAddVehicle = async (data) => {
    const res = await request.post('/api/vehicles/create', data);
    return res.data;
};

export const requestDeleteVehicle = async (data) => {
    const res = await request.post('/api/vehicles/delete', data);
    return res.data;
};

export const requestUpdateStatusOrderFcl = async (data) => {
    const res = await request.post('/api/shipmentRequests/update-status-order-fcl', data);
    return res.data;
};

export const requestGetAllTransportProviders = async () => {
    const res = await request.get('/api/get-all-transport-providers');
    return res.data;
};

export const requestUpdateTransportProviderStatus = async (data) => {
    const res = await request.post('/api/update-transport-provider-status', data);
    return res.data;
};

export const requestDeleteTransportProvider = async (data) => {
    const res = await request.post('/api/delete-transport-provider', data);
    return res.data;
};

export const requestCreateAdminRoutePrices = async (data) => {
    const res = await request.post('/api/adminRoutePrices/create', data);
    return res.data;
};

export const requestGetAdminRoutePrices = async () => {
    const res = await request.get('/api/adminRoutePrices/get');
    return res.data;
};

export const requestUpdateAdminRoutePrices = async (data) => {
    const res = await request.post('/api/adminRoutePrices/update', data);
    return res.data;
};

export const requestDeleteAdminRoutePrices = async (data) => {
    const res = await request.post('/api/adminRoutePrices/delete', data);
    return res.data;
};

export const requestGetUsersAdmin = async () => {
    const res = await request.get('/api/get-users-admin');
    return res.data;
};

export const requestUpdateUser = async (data) => {
    const res = await request.post('/api/update-user', data);
    return res.data;
};

export const requestUpdateUserAdmin = async (data) => {
    const res = await request.post('/api/update-user-admin', data);
    return res.data;
};

export const requestDeleteUserAdmin = async (data) => {
    const res = await request.post('/api/delete-user-admin', data);
    return res.data;
};

//////////////
export const requestFindTransportInOrder = async (data: any) => {
    const res = await request.get('/api/find-transport-in-order', { params: data });
    return res.data;
};

export const requestGetTransportProviderByIdUser = async () => {
    const res = await request.get('/api/get-transport-provider-by-id-user');
    return res.data;
};

export const requestUpdateTransportProvider = async (data) => {
    const res = await request.post('/api/update-transport-provider', data);
    return res.data;
};

export const requestCreateProviderRoutePrices = async (data) => {
    const res = await request.post('/api/providerRoutePrices/create', data);
    return res.data;
};

export const requestGetProviderRoutePrices = async () => {
    const res = await request.get('/api/providerRoutePrices/get');
    return res.data;
};

export const requestUpdateProviderRoutePrices = async (data) => {
    const res = await request.post('/api/providerRoutePrices/update', data);
    return res.data;
};

export const requestDeleteProviderRoutePrices = async (data) => {
    const res = await request.post('/api/providerRoutePrices/delete', data);
    return res.data;
};

export const requestGetAllOrderLcl = async () => {
    const res = await request.get('/api/get-order-staff');
    return res.data;
};

export const requestFindOneShipmentRequest = async (data) => {
    const res = await request.get('/api/find-one-shipment-request', { params: data });
    return res.data;
};

export const requestUpdateProviderInOrderFCLNew = async (data) => {
    const res = await request.post('/api/shipmentRequests/update-provider-in-order-fcl-new', data);
    return res.data;
};

export const requestGetOrderLclToFcl = async () => {
    const res = await request.get('/api/get-order-lcl-to-fcl');
    return res.data;
};

export const requestGetOrderFclByProvider = async () => {
    const res = await request.get('/api/get-order-fcl-by-provider');
    return res.data;
};

export const requestGetVehicleByProviderId = async () => {
    const res = await request.get('/api/vehicles/get-vehicle-by-provider-id');
    return res.data;
};

export const requestUpdateStatusOrderFclProvider = async (data) => {
    const res = await request.post('/api/shipmentRequests/update-status-order-fcl-provider', data);
    return res.data;
};

export const requestGetOrderByUser = async () => {
    const res = await request.get('/api/get-order-by-user');
    return res.data;
};

export const requestPaymentsShipmentRequest = async (data) => {
    const res = await request.post('/api/shipmentRequests/payments', data);
    return res.data;
};

export const requestLogout = async () => {
    const res = await request.get('/api/logout');
    return res.data;
};

export const requestCreatePreviewOrder = async (data) => {
    const res = await request.post('/api/previewOrder/create', data);
    return res.data;
};

export const requestCancelOrderFcl = async (data) => {
    const res = await request.post('/api/shipmentRequests/cancel-order-fcl', data);
    return res.data;
};

export const requestGetOrderAdmin = async () => {
    const res = await request.get('/api/get-order-admin');
    return res.data;
};

export const requestGetTransportProviderAdmin = async () => {
    const res = await request.get('/api/get-transport-provider-admin');
    return res.data;
};

export const requestCheckProvider = async () => {
    const res = await request.get('/api/check-provider');
    return res.data;
};

export const requestCheckStaff = async () => {
    const res = await request.get('/api/check-staff');
    return res.data;
};

export const requestCheckAdmin = async () => {
    const res = await request.get('/api/check-admin');
    return res.data;
};

export const requestGetStatisticsDashboard = async () => {
    const res = await request.get('/api/get-statistics-dashboard');
    return res.data;
};

export const requestGetStatisticsStaff = async () => {
    const res = await request.get('/api/get-statistics-staff');
    return res.data;
};

export const requestGetStatisticsProvider = async () => {
    const res = await request.get('/api/get-statistics-provider');
    return res.data;
};

export const requestGetOrderById = async (data: any) => {
    const res = await request.get('/api/get-order-by-id', { params: data });
    return res.data;
};

export const requestCancelOrderFclProvider = async (data) => {
    const res = await request.post('/api/shipmentRequests/cancel-order-fcl-provider', data);
    return res.data;
};

let isRefreshing = false;
let failedRequestsQueue = [];

request.interceptors.response.use(
    (response) => response, // Trả về nếu không có lỗi
    async (error) => {
        const originalRequest = error.config;

        // Nếu lỗi 401 (Unauthorized) và request chưa từng thử refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            if (!isRefreshing) {
                isRefreshing = true;

                try {
                    // Gửi yêu cầu refresh token
                    const token = Cookies.get('logged');
                    if (!token) {
                        return;
                    }
                    await requestRefreshToken();

                    // Xử lý lại tất cả các request bị lỗi 401 trước đó
                    failedRequestsQueue.forEach((req) => req.resolve());
                    failedRequestsQueue = [];
                } catch (refreshError) {
                    // Nếu refresh thất bại, đăng xuất
                    failedRequestsQueue.forEach((req) => req.reject(refreshError));
                    failedRequestsQueue = [];
                    localStorage.clear();
                    window.location.href = '/login'; // Chuyển về trang đăng nhập
                } finally {
                    isRefreshing = false;
                }
            }

            // Trả về một Promise để retry request sau khi token mới được cập nhật
            return new Promise((resolve, reject) => {
                failedRequestsQueue.push({
                    resolve: () => {
                        resolve(request(originalRequest));
                    },
                    reject: (err) => reject(err),
                });
            });
        }

        return Promise.reject(error);
    },
);
