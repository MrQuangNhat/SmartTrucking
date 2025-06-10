const modelVehicle = require('../models/vehicles.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

class controllerVehicles {
    async createVehicle(req, res) {
        const {
            plateNumber,
            driverName,
            driverPhone,
            driverLicense,
            driverIdentity,
            driverNote,
            vehicleType,
            maxLoadKg,
            canLiftContainer,
            providerId,
            currentLocation,
            notes,
            containerType,
            containerSize,
        } = req.body;

        const vehicle = await modelVehicle.create({
            plateNumber,
            driverName,
            driverPhone,
            driverLicense,
            driverIdentity,
            driverNote,
            vehicleType,
            maxLoadKg,
            canLiftContainer,
            providerId,
            currentLocation,
            notes,
            containerType,
            containerSize,
        });

        return new Created({
            message: 'Vehicle created successfully',
            metadata: vehicle,
        }).send(res);
    }

    async getVehicles(req, res) {
        const { providerId } = req.query;
        const data = await modelVehicle.find({ providerId, status: 'available' });
        return new OK({
            message: 'Get vehicles successfully',
            metadata: data,
        }).send(res);
    }
}

module.exports = new controllerVehicles();
