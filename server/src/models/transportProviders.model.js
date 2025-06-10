const mongoose = require('mongoose');

const transportProviderSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        legalType: {
            type: String,
            required: true,
        },
        taxCode: {
            type: String,
            required: true,
            unique: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        address: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active',
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('transportProvider', transportProviderSchema);
