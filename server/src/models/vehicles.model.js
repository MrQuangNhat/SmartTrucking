const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
    {
        plateNumber: {
            type: String, // biển số xe
            unique: true,
            required: true,
        },
        driverName: {
            type: String, // tên tài xế
            required: true,
        },
        driverPhone: {
            type: String, // số điện thoại tài xế
            required: true,
        },
        driverLicense: {
            type: String, // giấy phép lái xe
            required: true,
        },
        driverIdentity: {
            type: String, // số CMND tài xế
            required: true,
        },
        driverNote: {
            type: String, // ghi chú tài xế
        },

        containerType: {
            type: String, // loại container
            required: true,
        },
        containerSize: {
            type: String, // kích thước container
            required: true,
        },
        maxLoadKg: {
            type: Number, // trọng lượng tối đa
            required: true,
        },
        canLiftContainer: {
            type: Boolean, // có thể nâng container không
            default: false,
        },
        providerId: {
            type: mongoose.Schema.Types.ObjectId, // id của provider
            ref: 'TransportProvider',
            required: true,
        },
        status: {
            type: String, // trạng thái xe có sẵn hay không
            enum: ['available', 'busy', 'maintenance'],
            default: 'available',
        },
        currentLocation: {
            type: String, // vị trí hiện tại của xe
        },
        notes: {
            type: String, // ghi chú
        },
    },
    {
        timestamps: true, // tự động tạo createdAt và updatedAt
    },
);

module.exports = mongoose.model('vehicle', vehicleSchema);
