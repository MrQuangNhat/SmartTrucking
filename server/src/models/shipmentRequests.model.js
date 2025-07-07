const mongoose = require('mongoose');

const ShippingOrderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        type: {
            type: String,
            enum: ['fcl', 'lcl'], // fcl: tải container đầy đủ, lcl: tải container ít hơn,
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'pendingPayment', 'confirmed', 'inProgress', 'completed', 'cancelled'], // trạng thái đơn hàng
        },
        paymentsStatus: {
            type: String,
            enum: ['pending', 'paid'],
        },
        detailOrder: {
            type: Array,
        },
        pickupAddress: {
            type: String, // địa chỉ lấy hàng
        },
        dropoffAddress: {
            type: String, // địa chỉ giao hàng
        },
        containerType: {
            type: String, // [hàng khô hàng, hàng lạnh, hàng dễ vỡ]
            enum: ['dry', 'refrigerated', 'hazardous'],
        },
        containerSize: {
            type: String, // kích thước container
        },
        transportProviderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'TransportProvider',
        },
        specialRequirements: {
            type: String, // hoặc Array nếu có nhiều yêu cầu
        },
        price: {
            type: Number,
        },
        vehicleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Vehicle',
        },
        noteCancel: {
            type: String,
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('ShippingOrder', ShippingOrderSchema);
