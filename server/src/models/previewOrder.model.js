const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const modelPreviewOrder = new Schema(
    {
        userId: { type: String, require: true, ref: 'user' },
        transportProviderId: { type: String, require: true, ref: 'transportprovider' },
        orderId: { type: String, require: true },
        rating: { type: Number, require: true },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('previewOrder', modelPreviewOrder);
