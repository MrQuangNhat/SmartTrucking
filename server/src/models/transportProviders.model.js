const mongoose = require('mongoose');

const transportProviderSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        legalType: {
            type: String, // ví dụ: 'company', 'individual', 'cooperative'
            enum: ['company', 'individual', 'cooperative'],
            required: true,
        },
        taxCode: {
            type: String,
            required: true,
            unique: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User', // giả định bạn có collection User
            required: true,
        },
        address: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('transportProvider', transportProviderSchema);
