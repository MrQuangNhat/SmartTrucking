const modelVehicle = require('../models/vehicles.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

class controllerVehicles {
    async createVehicle(req, res) {
        const { id } = req.user;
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
            providerId: id,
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
        const { id } = req.user;

        const data = await modelVehicle.find({ providerId: id, status: 'available' });
        return new OK({
            message: 'Get vehicles successfully',
            metadata: data,
        }).send(res);
    }

    async updateVehicle(req, res) {
        const { ...data } = req.body;
        const vehicle = await modelVehicle.findByIdAndUpdate(data.id, data);
        console.log(vehicle);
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
}

module.exports = new controllerVehicles();
