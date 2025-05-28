const mongoose = require('mongoose');

const ShippingOrderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        type: {
            type: String,
            enum: ['fcl', 'lcl'], // fcl: tải container đầy đủ, lcl: tải container ít hơn,
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'inProgress', 'completed', 'cancelled'], // trạng thái đơn hàng
            default: 'pending',
        },
        paymentsStatus: {
            type: String,
            enum: ['pending', 'paid'],
            default: 'pending',
        },
        pickupAddress: {
            type: String, // địa chỉ lấy hàng
            required: true,
        },
        dropoffAddress: {
            type: String, // địa chỉ giao hàng
            required: true,
        },
        containerType: {
            type: String, // [hàng khô hàng, hàng lạnh, hàng dễ vỡ]
            enum: ['dry', 'refrigerated', 'hazardous'],
        },
        containerSize: {
            type: String, // kích thước container
            required: true,
        },
        transportProviderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'TransportProvider',
            required: true,
        },
        specialRequirements: {
            type: String, // hoặc Array nếu có nhiều yêu cầu
        },
        price: {
            type: Number,
            required: true,
        },
        vehicleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Vehicle',
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('ShippingOrder', ShippingOrderSchema);
