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
    const res = await request.get('/api/get-vehicles');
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
