const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const modelProviderRoutePrices = new Schema(
    {
        providerId: { type: mongoose.Schema.Types.ObjectId, require: true, ref: 'transportProvider' },
        fromLocation: { type: String, require: true },
        toLocation: { type: String, require: true },
        containerType: { type: String, require: true },
        containerSize: { type: String, require: true },
        price: { type: Number, require: true },

        baseFee: { type: Number, require: true },
        ratePerKm: { type: Number, require: true },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('providerRoutePrices', modelProviderRoutePrices);
