const modelShipmentRequest = require('../models/shipmentRequests.model');
const modelProviderRoutePrices = require('../models/providerRoutePrices.models');
const modelAdminRoutePrices = require('../models/adminRoutePrices.model');
const modelVehicle = require('../models/vehicles.model');
const modelTransportProvider = require('../models/transportProviders.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

const axios = require('axios');
const crypto = require('crypto');
const haversine = require('haversine-distance');
const { VNPay, ignoreLogger, ProductCode, VnpLocale, dateFormat } = require('vnpay');

async function getCoordinates(address) {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;

    const response = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
    });

    if (response.data.length === 0) {
        throw new Error('Không tìm thấy địa chỉ: ' + address);
    }

    const { lat, lon } = response.data[0];
    return { lat: parseFloat(lat), lon: parseFloat(lon) };
}

async function getDistanceBetweenAddresses(addr1, addr2) {
    try {
        const coord1 = await getCoordinates(addr1);
        const coord2 = await getCoordinates(addr2);

        const dist = haversine({ lat: coord1.lat, lon: coord1.lon }, { lat: coord2.lat, lon: coord2.lon });

        const distKm = dist / 1000;
        return distKm;
    } catch (err) {
        console.error(err.message);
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
            specialRequirements,
            transportProviderId,
            containerSize,
            weight,
            length,
            width,
        } = req.body;

        if (type === 'fcl') {
            const providerRoutePrices = await modelProviderRoutePrices.find({
                pickupAddress,
                dropoffAddress,
                containerType,
                containerSize: { $gte: containerSize },
                providerId: transportProviderId,
            });

            if (providerRoutePrices.length === 0) {
                const distance = await getDistanceBetweenAddresses(pickupAddress, dropoffAddress);
                const adminRoutePrices = await modelAdminRoutePrices.find({
                    containerType,
                    containerSize: { $gte: containerSize },
                });

                const data = await Promise.all(
                    adminRoutePrices.map(async (adminRoutePrice) => {
                        return {
                            ...adminRoutePrice._doc,
                            price: (adminRoutePrice.baseFee + adminRoutePrice.ratePerKm * distance).toFixed(0),
                        };
                    }),
                );
                const shipmentRequest = await modelShipmentRequest.create({
                    userId: id,
                    type,
                    pickupAddress,
                    dropoffAddress,
                    containerType,
                    specialRequirements,
                    transportProviderId,
                    containerSize,
                    price: data[0].price,
                });

                return new Created({
                    message: 'Shipment request created successfully',
                    metadata: shipmentRequest,
                }).send(res);
            }

            const shipmentRequest = await modelShipmentRequest.create({
                userId: id,
                type,
                pickupAddress,
                dropoffAddress,
                containerType,
                specialRequirements,
                transportProviderId,
                containerSize,
                price: providerRoutePrices[0].price,
            });

            return new Created({
                message: 'Shipment request created successfully',
                metadata: shipmentRequest,
            }).send(res);
        }

        if (type === 'lcl') {
            const orderData = await modelShipmentRequest.create({
                userId: id,
                type,
                pickupAddress,
                dropoffAddress,
                weight,
                length,
                width,
                gpOrder: (width * length * weight) / 1000,
            });
            return new Created({
                message: 'Shipment request created successfully',
                metadata: orderData,
            }).send(res);
        }
    }

    calculatePriceShipmentRequest = async (req, res) => {
        const { fromLocation, toLocation, containerType, containerSize, providerId } = req.body;

        const providerRoutePrices = await modelProviderRoutePrices.find({
            fromLocation,
            toLocation,
            containerType,
            containerSize: { $gte: containerSize },
            providerId,
        });

        if (providerRoutePrices.length === 0) {
            const distance = await getDistanceBetweenAddresses(fromLocation, toLocation);
            const adminRoutePrices = await modelAdminRoutePrices.find({
                containerType,
                containerSize: { $gte: containerSize },
            });

            const data = await Promise.all(
                adminRoutePrices.map(async (adminRoutePrice) => {
                    return {
                        ...adminRoutePrice._doc,
                        price: (adminRoutePrice.baseFee + adminRoutePrice.ratePerKm * distance).toFixed(0),
                    };
                }),
            );

            return new OK({
                message: 'Tính giá vận chuyển thành công',
                metadata: data,
            }).send(res);
        }

        new OK({
            message: 'Tính giá vận chuyển thành công',
            metadata: providerRoutePrices,
        }).send(res);
    };

    paymentsShipmentRequest = async (req, res) => {
        const { id } = req.user;
        const { typePayment, shipmentRequestId } = req.body;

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
            const orderInfo = `${shipmentRequest._id}`;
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
        if (typePayment === 'vnpay') {
            const vnpay = new VNPay({
                tmnCode: 'DH2F13SW',
                secureSecret: 'NXZM3DWFR0LC4R5VBK85OJZS1UE9KI6F',
                vnpayHost: 'https://sandbox.vnpayment.vn',
                testMode: true, // tùy chọn
                hashAlgorithm: 'SHA512', // tùy chọn
                loggerFn: ignoreLogger, // tùy chọn
            });
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const vnpayResponse = await vnpay.buildPaymentUrl({
                vnp_Amount: shipmentRequest.price, //
                vnp_IpAddr: '127.0.0.1', //
                vnp_TxnRef: shipmentRequest._id,
                vnp_OrderInfo: `${shipmentRequest._id}`,
                vnp_OrderType: ProductCode.Other,
                vnp_ReturnUrl: `http://localhost:3000/api/checkdata-vnpay`, //
                vnp_Locale: VnpLocale.VN, // 'vn' hoặc 'en'
                vnp_CreateDate: dateFormat(new Date()), // tùy chọn, mặc định là hiện tại
                vnp_ExpireDate: dateFormat(tomorrow), // tùy chọn
            });

            new Created({ message: 'Tạo đơn hàng thành công', metadata: vnpayResponse }).send(res);
        }
    };

    async checkDataMomo(req, res) {
        const { orderInfo } = req.query;

        const shipmentRequest = await modelShipmentRequest.findOne({ _id: orderInfo });
        shipmentRequest.paymentsStatus = 'paid';
        await shipmentRequest.save();

        return new OK({
            message: 'Thanh toán thành công',
            metadata: shipmentRequest,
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
        const dataOrder = await modelShipmentRequest.find({ status: 'pending', type: 'lcl' });
        new OK({
            message: 'Lấy danh sách đơn hàng thành công',
            metadata: dataOrder,
        }).send(res);
    }
}

module.exports = new controllerShipmentRequests();
