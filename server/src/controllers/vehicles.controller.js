const modelVehicle = require('../models/vehicles.model');
const modelTransportProvider = require('../models/transportProviders.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

class controllerVehicles {
    async createVehicle(req, res) {
        const { id } = req.user;

        const transportProvider = await modelTransportProvider.findOne({ contactUserId: id });

        if (!transportProvider) {
            throw new BadRequestError('Vui lòng cập nhật thông tin vận tải trước khi tạo xe');
        }

        const {
            plateNumber,
            driverName,
            driverPhone,
            driverIdentity,
            driverNote,
            vehicleType,
            maxLoadKg,
            canLiftContainer,
            currentLocation,
            notes,
            containerType,
            containerSize,
            containerNumber,
        } = req.body;

        const vehicle = await modelVehicle.create({
            plateNumber,
            driverName,
            driverPhone,
            driverIdentity,
            driverNote,
            vehicleType,
            maxLoadKg,
            canLiftContainer,
            providerId: transportProvider?._id,
            currentLocation,
            notes,
            containerType,
            containerSize,
            containerNumber,
        });

        return new Created({
            message: 'Vehicle created successfully',
            metadata: vehicle,
        }).send(res);
    }

    async getVehicles(req, res) {
        const { id } = req.user;

        const transportProvider = await modelTransportProvider.findOne({ contactUserId: id });

        console.log(id);

        const data = await modelVehicle.find({ providerId: transportProvider._id });
        return new OK({
            message: 'Get vehicles successfully',
            metadata: data,
        }).send(res);
    }

    async updateVehicle(req, res) {
        const { ...data } = req.body;
        const vehicle = await modelVehicle.findByIdAndUpdate(data.id, data);
        return new OK({
            message: 'Update vehicle successfully',
            metadata: vehicle,
        }).send(res);
    }

    async deleteVehicle(req, res) {
        const { id } = req.body;
        const vehicle = await modelVehicle.findByIdAndDelete(id);
        return new OK({
            message: 'Delete vehicle successfully',
            metadata: vehicle,
        }).send(res);
    }

    async getVehicleByProviderId(req, res) {
        const { id } = req.user;
        const transportProvider = await modelTransportProvider.findOne({ contactUserId: id });
        const vehicle = await modelVehicle.find({ providerId: transportProvider._id, status: 'available' });
        return new OK({
            message: 'Get vehicle by id successfully',
            metadata: vehicle,
        }).send(res);
    }
}

module.exports = new controllerVehicles();
