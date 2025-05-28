const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const modelAdminRoutePrices = new Schema(
    {
        containerType: { type: String, require: true },
        containerSize: { type: String, require: true },
        baseFee: { type: Number, require: true },
        ratePerKm: { type: Number, require: true },
        note: { type: String, require: true },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('adminRoutePrices', modelAdminRoutePrices);
