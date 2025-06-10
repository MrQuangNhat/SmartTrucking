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
            enum: ['pending', 'inProgress', 'completed', 'cancelled'],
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
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('shipmentOrderLcl', shipmentOrderLclSchema);
