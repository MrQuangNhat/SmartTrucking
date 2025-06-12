const mongoose = require('mongoose');
const { Schema } = mongoose;

// Common User schema (can represent Candidate or Employer)
const userSchema = new Schema(
    {
        fullName: {
            type: String,
            required: true,
        },
        password: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        phone: {
            type: String,
            required: true,
        },
        avatar: {
            type: String,
        },
        address: {
            type: String,
        },
        role: {
            type: String,
            enum: ['customer', 'providerAdmin', 'staff', 'admin'],
            required: true,
            default: 'customer',
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('User', userSchema);
