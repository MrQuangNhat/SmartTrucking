const mongoose = require('mongoose');

const shipmentOrderLclSchema = new mongoose.Schema(
    {
        type: { type: String },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        status: {
            type: String,
            enum: ['pending', 'inProgress', 'confirmed', 'completed', 'cancelled'],
            default: 'pending',
        },

        goodType: {
            type: String, // [hàng khô hàng, hàng lạnh, hàng dễ vỡ]
            enum: ['dry', 'refrigerated', 'hazardous'],
        },
        price: {
            type: Number,
        },
        pickupAddress: {
            type: String,
        },
        dropoffAddress: {
            type: String,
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
        paymentStatus: {
            type: String,
            enum: ['pending', 'paid'],
            default: 'pending',
        },
        containerSize: {
            type: String,
        },
        transportProviderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'TransportProvider',
        },
        noteCancel: {
            type: String,
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('shipmentOrderLcl', shipmentOrderLclSchema);
