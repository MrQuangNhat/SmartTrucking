const modelShipmentRequest = require('../models/shipmentRequests.model');
const modelProviderRoutePrices = require('../models/providerRoutePrices.models');
const modelAdminRoutePrices = require('../models/adminRoutePrices.model');
const modelVehicle = require('../models/vehicles.model');
const modelTransportProvider = require('../models/transportProviders.model');
const modelShipmentOrderLcl = require('../models/shipmentOrderLcl.model');
const modelUser = require('../models/users.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

const axios = require('axios');
const crypto = require('crypto');
const haversine = require('haversine-distance');
const { VNPay, ignoreLogger, ProductCode, VnpLocale, dateFormat } = require('vnpay');

async function getCoordinates(address) {
    try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;

        const response = await axios.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            timeout: 5000, // Add timeout
        });

        if (response.data.length === 0) {
            throw new BadRequestError('Không tìm thấy địa chỉ: ' + address);
        }

        const { lat, lon } = response.data[0];
        return { lat: parseFloat(lat), lon: parseFloat(lon) };
    } catch (error) {
        console.error('Error getting coordinates:', error);
        throw new BadRequestError('Không thể lấy tọa độ cho địa chỉ: ' + address);
    }
}

async function getDistanceBetweenAddresses(addr1, addr2) {
    try {
        const coord1 = await getCoordinates(addr1);
        const coord2 = await getCoordinates(addr2);

        const dist = haversine({ lat: coord1.lat, lon: coord1.lon }, { lat: coord2.lat, lon: coord2.lon });

        const distKm = dist / 1000;
        return distKm;
    } catch (error) {
        console.error('Error calculating distance:', error);
        throw error;
    }
}

class controllerShipmentRequests {
    async createShipmentRequest(req, res) {
        const { id } = req.user;
        const {
            type,
            pickupAddress,
            dropoffAddress,
            containerType,
            transportProviderId,
            containerSize,
            weight,
            length,
            goodType,
            width,
            price,
        } = req.body;

        if (type === 'fcl') {
            const shipmentRequest = await modelShipmentRequest.create({
                userId: id,
                type: 'fcl',
                pickupAddress,
                dropoffAddress,
                containerType,
                containerSize,
                transportProviderId,
                price: price.replace(/\./g, ''),
                status: 'pending',
                paymentsStatus: 'pending',
            });

            return new Created({
                message: 'Tạo đơn hàng thành công',
                metadata: shipmentRequest,
            }).send(res);
        }

        if (type === 'lcl') {
            const orderData = await modelShipmentOrderLcl.create({
                userId: id,
                type,
                pickupAddress,
                dropoffAddress,
                weight,
                length,
                width,
                goodType,
                gpOrder: (width * length * weight) / 10000,
            });
            return new Created({
                message: 'Tạo đơn hàng thành công',
                metadata: orderData,
            }).send(res);
        }
    }

    calculatePriceShipmentRequest = async (req, res) => {
        try {
            const { fromLocation, toLocation, containerType, containerSize, providerId } = req.body;

            // Validate input
            if (!fromLocation || !toLocation || !containerType || !containerSize) {
                throw new BadRequestError('Thiếu thông tin cần thiết để tính giá');
            }

            const providerRoutePrices = await modelProviderRoutePrices.find({
                fromLocation,
                toLocation,
                containerType,
                containerSize: { $gte: containerSize },
                providerId,
            });

            if (providerRoutePrices.length === 0) {
                try {
                    const distance = await getDistanceBetweenAddresses(fromLocation, toLocation);

                    if (!distance) {
                        throw new BadRequestError('Không thể tính khoảng cách giữa hai địa điểm');
                    }

                    const adminRoutePrices = await modelAdminRoutePrices.find({
                        containerType,
                        containerSize: { $gte: containerSize },
                    });

                    if (adminRoutePrices.length === 0) {
                        throw new BadRequestError('Không tìm thấy bảng giá phù hợp');
                    }

                    const data = adminRoutePrices.map((adminRoutePrice) => ({
                        ...adminRoutePrice._doc,
                        price: (adminRoutePrice.baseFee + adminRoutePrice.ratePerKm * distance).toFixed(0),
                        distance: distance.toFixed(2),
                    }));

                    return new OK({
                        message: 'Tính giá vận chuyển thành công',
                        metadata: data,
                    }).send(res);
                } catch (error) {
                    if (error instanceof BadRequestError) {
                        throw error;
                    }
                    console.error('Error calculating distance price:', error);
                    throw new BadRequestError('Lỗi khi tính toán giá vận chuyển');
                }
            }

            return new OK({
                message: 'Tính giá vận chuyển thành công',
                metadata: providerRoutePrices,
            }).send(res);
        } catch (error) {
            console.error('Error in calculatePriceShipmentRequest:', error);
            if (error instanceof BadRequestError) {
                throw error;
            }
            throw new BadRequestError('Có lỗi xảy ra khi tính giá vận chuyển');
        }
    };

    paymentsShipmentRequest = async (req, res) => {
        const { id } = req.user;
        const { typePayment, shipmentRequestId, typeOrder } = req.body;

        if (typeOrder === 'fcl') {
            const shipmentRequest = await modelShipmentRequest.findOne({
                _id: shipmentRequestId,
                userId: id,
                paymentsStatus: 'pending',
            });

            if (shipmentRequest === null) {
                throw new BadRequestError('Đơn hàng không tồn tại hoặc đã thanh toán');
            }

            if (typePayment === 'momo') {
                const partnerCode = 'MOMO';
                const accessKey = 'F8BBA842ECF85';
                const secretKey = 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
                const requestId = partnerCode + new Date().getTime();
                const orderId = requestId;
                const orderInfo = `${shipmentRequest._id} + ${typeOrder}`;
                const redirectUrl = `http://localhost:3000/api/checkdata-momo`;
                const ipnUrl = `http://localhost:3000/api/checkdata-momo`;
                const amount = shipmentRequest.price;
                const requestType = 'captureWallet';
                const extraData = `${shipmentRequest.pickupAddress}`; // Include address in extraData

                const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=${requestType}`;

                const signature = crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');

                const requestBody = {
                    partnerCode,
                    accessKey,
                    requestId,
                    amount,
                    orderId,
                    orderInfo,
                    redirectUrl,
                    ipnUrl,
                    extraData,
                    requestType,
                    signature,
                    lang: 'en',
                };

                const response = await axios.post('https://test-payment.momo.vn/v2/gateway/api/create', requestBody, {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                return new OK({
                    message: 'Tạo đơn hàng thành công',
                    metadata: response.data,
                }).send(res);
            }
        } else if (typeOrder === 'lcl') {
            const shipmentRequest = await modelShipmentOrderLcl.findOne({
                _id: shipmentRequestId,
                userId: id,
            });

            if (shipmentRequest === null) {
                throw new BadRequestError('Đơn hàng không tồn tại hoặc đã thanh toán');
            }

            if (typePayment === 'momo') {
                const partnerCode = 'MOMO';
                const accessKey = 'F8BBA842ECF85';
                const secretKey = 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
                const requestId = partnerCode + new Date().getTime();
                const orderId = requestId;
                const orderInfo = `${shipmentRequest._id} + ${typeOrder}`;
                const redirectUrl = `http://localhost:3000/api/checkdata-momo`;
                const ipnUrl = `http://localhost:3000/api/checkdata-momo`;
                const amount = shipmentRequest.price;
                const requestType = 'captureWallet';
                const extraData = `${shipmentRequest.pickupAddress}`; // Include address in extraData

                const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=${requestType}`;

                const signature = crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');

                const requestBody = {
                    partnerCode,
                    accessKey,
                    requestId,
                    amount,
                    orderId,
                    orderInfo,
                    redirectUrl,
                    ipnUrl,
                    extraData,
                    requestType,
                    signature,
                    lang: 'en',
                };

                const response = await axios.post('https://test-payment.momo.vn/v2/gateway/api/create', requestBody, {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                return new OK({
                    message: 'Tạo đơn hàng thành công',
                    metadata: response.data,
                }).send(res);
            }
        }

        // if (typePayment === 'vnpay') {
        //     const vnpay = new VNPay({
        //         tmnCode: 'DH2F13SW',
        //         secureSecret: 'NXZM3DWFR0LC4R5VBK85OJZS1UE9KI6F',
        //         vnpayHost: 'https://sandbox.vnpayment.vn',
        //         testMode: true, // tùy chọn
        //         hashAlgorithm: 'SHA512', // tùy chọn
        //         loggerFn: ignoreLogger, // tùy chọn
        //     });
        //     const tomorrow = new Date();
        //     tomorrow.setDate(tomorrow.getDate() + 1);
        //     const vnpayResponse = await vnpay.buildPaymentUrl({
        //         vnp_Amount: shipmentRequest.price, //
        //         vnp_IpAddr: '127.0.0.1', //
        //         vnp_TxnRef: shipmentRequest._id,
        //         vnp_OrderInfo: `${shipmentRequest._id}`,
        //         vnp_OrderType: ProductCode.Other,
        //         vnp_ReturnUrl: `http://localhost:3000/api/checkdata-vnpay`, //
        //         vnp_Locale: VnpLocale.VN, // 'vn' hoặc 'en'
        //         vnp_CreateDate: dateFormat(new Date()), // tùy chọn, mặc định là hiện tại
        //         vnp_ExpireDate: dateFormat(tomorrow), // tùy chọn
        //     });

        //     new Created({ message: 'Tạo đơn hàng thành công', metadata: vnpayResponse }).send(res);
        // }
    };

    async checkDataMomo(req, res) {
        const { orderInfo } = req.query;

        const str = orderInfo;
        const [id, suffix] = str.split(' + ');

        if (suffix === 'fcl') {
            const shipmentRequest = await modelShipmentRequest.findOne({ _id: id });
            shipmentRequest.paymentsStatus = 'paid';
            await shipmentRequest.save();
        } else if (suffix === 'lcl') {
            const shipmentRequest = await modelShipmentOrderLcl.findOne({ _id: id });
            shipmentRequest.paymentStatus = 'paid';
            await shipmentRequest.save();
        }

        return new OK({
            message: 'Thanh toán thành công',
            metadata: 'Thanh toán thành công',
        }).send(res);
    }

    async checkDataVNPay(req, res) {
        const { vnp_ResponseCode, vnp_OrderInfo } = req.query;

        if (vnp_ResponseCode === '00') {
            const shipmentRequest = await modelShipmentRequest.findOne({ _id: vnp_OrderInfo });
            shipmentRequest.paymentsStatus = 'paid';
            await shipmentRequest.save();

            return new OK({
                message: 'Thanh toán thành công',
                metadata: shipmentRequest,
            }).send(res);
        }
    }

    async getShipmentRequests(req, res) {
        const { id } = req.user;

        const shipmentRequests = await modelShipmentRequest.find({ userId: id });

        const data = await Promise.all(
            shipmentRequests.map(async (shipmentRequest) => {
                const vehicle = await modelVehicle.findOne({ _id: shipmentRequest.vehicleId });
                const transportProvider = await modelTransportProvider.findOne({
                    _id: shipmentRequest.transportProviderId,
                });
                return {
                    ...shipmentRequest._doc,
                    vehicle,
                    transportProvider,
                };
            }),
        );

        return new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: data,
        }).send(res);
    }

    async getOrderStaff(req, res) {
        const dataOrder = await modelShipmentOrderLcl.find({ status: 'pending' });
        const data = await Promise.all(
            dataOrder.map(async (order) => {
                const transportProvider = await modelUser.findOne({
                    _id: order.userId,
                });
                return {
                    ...order._doc,
                    user: transportProvider,
                };
            }),
        );
        new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: data,
        }).send(res);
    }

    async getOrderByType(req, res) {
        const { containerType, pickupAddress, dropoffAddress } = req.query;
        const dataOrder = await modelShipmentOrderLcl.find({
            type: 'lcl',
            containerType,
            pickupAddress,
            dropoffAddress,
        });
        new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: dataOrder,
        }).send(res);
    }

    async createOrderLclToFcl(req, res) {
        const {
            detailOrder,
            pickupAddress,
            dropoffAddress,
            containerType,
            containerSize,
            totalPrice,
            transportProvider,
        } = req.body;

        const createOrderFcl = await modelShipmentRequest.create({
            type: 'fcl',
            pickupAddress,
            dropoffAddress,
            containerType,
            detailOrder,
            containerSize,
            price: totalPrice,
            transportProviderId: transportProvider,
            status: 'pending',
        });

        await detailOrder.map(async (item) => {
            await modelShipmentOrderLcl.findOneAndUpdate(
                { _id: item.orderId },
                {
                    status: 'inProgress',
                    price: item.price,
                    transportProviderId: transportProvider,
                    containerSize,
                    paymentStatus: 'pending',
                },
            );
        });

        new Created({
            message: 'Tạo đơn hàng thành công',
            metadata: createOrderFcl,
        }).send(res);
    }

    async updatePriceOrderLcl(req, res) {
        const { idOrder, price } = req.body;
        const order = await modelShipmentOrderLcl.findOne({ _id: idOrder });
        order.price = price;
        await order.save();
        new OK({
            message: 'Cập nhật giá thành công',
        }).send(res);
    }

    async getOrderLclByAddress(req, res) {
        const { pickupAddress, dropoffAddress } = req.query;
        const order = await modelShipmentOrderLcl.find({ pickupAddress, dropoffAddress });
        new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: order,
        }).send(res);
    }

    async getAllOrderFCL(req, res) {
        const order = await modelShipmentRequest.find({ type: 'fcl', detailOrder: { $ne: [] } });

        const data = await Promise.all(
            order
                .filter((item) => !item.price)
                .map(async (item) => {
                    const data = await Promise.all(
                        item.detailOrder.map(async (item2) => {
                            const order = await modelShipmentOrderLcl.findOne({ _id: item2?.orderId });
                            const user = await modelUser.findOne({ _id: order?.userId });
                            return {
                                ...order?._doc,
                                user,
                            };
                        }),
                    );

                    return {
                        ...item._doc,
                        detailOrder: data,
                    };
                }),
        );

        new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: data,
        }).send(res);
    }

    async updateStatusOrderFcl(req, res) {
        const { id, status } = req.body;

        const order = await modelShipmentRequest.findOneAndUpdate({ _id: id }, { status });
        new OK({
            message: 'Cập nhật trạng thái đơn hàng thành công',
            metadata: order,
        }).send(res);
    }

    async findTransportProviderInOrder(req, res) {
        try {
            const { pickupAddress, dropoffAddress, containerType, containerSize } = req.query;

            // Find providers with exact matching routes
            const providerRoutePrices = await modelProviderRoutePrices.find({
                fromLocation: pickupAddress,
                toLocation: dropoffAddress,
                containerType,
                containerSize: { $gte: containerSize },
            });

            // If we have direct routes, return those providers with their prices
            if (providerRoutePrices.length > 0) {
                // Get provider details for each route
                const result = await Promise.all(
                    providerRoutePrices.map(async (route) => {
                        console.log(route);

                        const provider = await modelTransportProvider.findOne({
                            _id: route.providerId,
                        });

                        return {
                            provider,
                            price: route.price,
                            isDirectRoute: true,
                            containerType,
                            containerSize,
                            pickupAddress,
                            dropoffAddress,
                        };
                    }),
                );

                return new OK({
                    message: 'Danh sách nhà vận chuyển và giá vận chuyển',
                    metadata: result,
                }).send(res);
            }

            // If no direct routes, get all active providers and calculate admin prices
            const activeProviders = await modelTransportProvider.find({
                status: 'active',
            });

            if (activeProviders.length === 0) {
                throw new BadRequestError('Không tìm thấy nhà vận chuyển nào');
            }

            // Calculate distance for price calculation
            const distance = await getDistanceBetweenAddresses(pickupAddress, dropoffAddress);

            // Get admin prices for the container type and size
            const adminRoutePrices = await modelAdminRoutePrices.find({
                containerType,
                containerSize: { $gte: containerSize },
            });

            if (adminRoutePrices.length === 0) {
                throw new BadRequestError('Không tìm thấy bảng giá phù hợp');
            }

            // Use the first matching admin price for calculations
            const adminPrice = adminRoutePrices[0];

            // Apply admin pricing to all active providers
            const result = activeProviders.map((provider) => {
                const calculatedPrice = (adminPrice.baseFee + adminPrice.ratePerKm * distance).toFixed(0);
                return {
                    provider,
                    price: parseInt(calculatedPrice),
                    isDirectRoute: false,
                    containerType,
                    containerSize,
                    pickupAddress,
                    dropoffAddress,
                    distance: distance.toFixed(2),
                };
            });

            return new OK({
                message: 'Danh sách nhà vận chuyển và giá vận chuyển',
                metadata: result,
            }).send(res);
        } catch (error) {
            console.error('Error in findTransportProviderInOrder:', error);
            if (error instanceof BadRequestError) {
                throw error;
            }
            throw new BadRequestError('Có lỗi xảy ra khi tìm nhà vận chuyển');
        }
    }

    async findOneShipmentRequest(req, res) {
        const { id } = req.query;
        const shipmentRequest = await modelShipmentRequest.findOne({ _id: id });
        new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: shipmentRequest,
        }).send(res);
    }

    async updateProviderInOrderFCLNew(req, res) {
        const { id, transportProvider, detailOrder, totalPrice } = req.body;
        const order = await modelShipmentRequest.findOneAndUpdate(
            { _id: id },
            { detailOrder, transportProviderId: transportProvider, price: totalPrice },
        );
        await Promise.all(
            detailOrder.map(async (item) => {
                await modelShipmentOrderLcl.findOneAndUpdate(
                    { _id: item.orderId },
                    { transportProviderId: transportProvider, price: item.price, paymentStatus: 'pending' },
                );
            }),
        );
        new OK({
            message: 'Cập nhật nhà vận chuyển thành công',
            metadata: order,
        }).send(res);
    }

    async getOrderLclToFcl(req, res) {
        const findOrder = await modelShipmentRequest.find({
            type: 'fcl',
            detailOrder: { $ne: [] },
        });

        const data = await Promise.all(
            findOrder.map(async (item) => {
                const transportProvider = await modelTransportProvider.findOne({ _id: item.transportProviderId });
                const findOrderLcl = await modelShipmentOrderLcl.find({
                    _id: { $in: item.detailOrder.map((item) => item.orderId) },
                });
                const data = await Promise.all(
                    findOrderLcl.map(async (item2) => {
                        const user = await modelUser.findOne({ _id: item2.userId });
                        return {
                            ...item2._doc,
                            user,
                        };
                    }),
                );
                return {
                    ...item._doc,
                    transportProvider,
                    detailOrder: data,
                };
            }),
        );

        new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: data,
        }).send(res);
    }

    async getOrderFclByProvider(req, res) {
        const { id } = req.user;
        const findIdProvider = await modelTransportProvider.findOne({ contactUserId: id });
        const findOrder = await modelShipmentRequest.find({ transportProviderId: findIdProvider._id });

        const data = await Promise.all(
            findOrder.map(async (item) => {
                const transportProvider = await modelTransportProvider.findOne({ _id: item.transportProviderId });
                const findOrderLcl = await modelShipmentOrderLcl.find({
                    _id: { $in: item.detailOrder.map((item) => item.orderId) },
                });
                const data = await Promise.all(
                    findOrderLcl.map(async (item2) => {
                        const user = await modelUser.findOne({ _id: item2.userId });

                        return {
                            ...item2._doc,
                            user,
                        };
                    }),
                );
                return {
                    ...item._doc,
                    transportProvider,
                    detailOrder: data,
                };
            }),
        );

        new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: data,
        }).send(res);
    }

    async updateStatusOrderFclProvider(req, res) {
        const { id, status } = req.body;
        const order = await modelShipmentRequest.findOneAndUpdate({ _id: id }, { status });
        new OK({
            message: 'Cập nhật trạng thái đơn hàng thành công',
            metadata: order,
        }).send(res);
    }

    async getOrderByUser(req, res) {
        const { id } = req.user;
        const findOrderFcl = await modelShipmentRequest.find({ userId: id });
        const newDataOrderFcl = await Promise.all(
            findOrderFcl.map(async (item) => {
                const transportProvider = await modelTransportProvider.findOne({ _id: item.transportProviderId });
                return {
                    ...item._doc,
                    transportProvider,
                };
            }),
        );

        const findOrderLclToFcl = await modelShipmentRequest.find({
            type: 'fcl',
            detailOrder: { $ne: [] },
        });

        const data = await Promise.all(
            findOrderLclToFcl.flatMap((item) =>
                item.detailOrder
                    .filter((item2) => item2.price > 0)
                    .map(async (item2) => {
                        const order = await modelShipmentOrderLcl.findOne({ _id: item2.orderId });
                        const findTransportProvider = await modelTransportProvider.findOne({
                            _id: item.transportProviderId,
                        });
                        return {
                            ...order._doc,
                            transportProvider: findTransportProvider,
                            price: item2.price,
                            paymentsStatus: item.paymentsStatus,
                            status: item.status,
                        };
                    }),
            ),
        );

        const dataLcl = data.filter((item) => item.userId.toString() === id);
        const newData = newDataOrderFcl.concat(dataLcl);

        new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: newData,
        }).send(res);
    }
}

module.exports = new controllerShipmentRequests();
