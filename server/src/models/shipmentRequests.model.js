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
        weight: {
            type: Number, // trọng lượng hàng hóa
        },
        length: {
            type: Number, // độ dài hàng hoá
        },
        width: {
            type: Number, // độ rộng hàng hoá
        },
        height: {
            type: Number, // độ cao hàng hoá
        },
        gpOrder: {
            type: Number,
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('ShippingOrder', ShippingOrderSchema);
