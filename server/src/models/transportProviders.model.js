const mongoose = require('mongoose');

const transportProviderSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        legalType: {
            type: String,
        },
        taxCode: {
            type: String,
            required: true,
            unique: true,
        },
        contactUserId: {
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
        avatar: {
            type: String,
            default: null,
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('transportProvider', transportProviderSchema);
