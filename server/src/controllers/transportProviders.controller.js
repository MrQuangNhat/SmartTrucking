const modelTransportProviders = require('../models/transportProviders.model');
const modelShipmentRequests = require('../models/shipmentRequests.model');
const modelVehicles = require('../models/vehicles.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

class TransportProvidersController {
    createTransportProvider = async (req, res) => {
        const { name, legalType, taxCode, contactUserId, address } = req.body;

        const transportProvider = await modelTransportProviders.create({
            name,
            legalType,
            taxCode,
            contactUserId,
            address,
        });

        return new Created({
            message: 'Transport provider created successfully',
            metadata: transportProvider,
        }).send(res);
    };

    getTransportProviders = async (req, res) => {
        const transportProviders = await modelTransportProviders.find();

        return new OK({
            message: 'Transport providers fetched successfully',
            metadata: transportProviders,
        }).send(res);
    };

    async addVehicleToShipmentRequest(req, res) {
        const { shipmentRequestId, vehicleId } = req.body;

        const shipmentRequest = await modelShipmentRequests.findOne({ _id: shipmentRequestId });
        shipmentRequest.vehicleId = vehicleId;
        await shipmentRequest.save();

        return new OK({
            message: 'Vehicle added to shipment request successfully',
            metadata: shipmentRequest,
        }).send(res);
    }

    async filterVehicleInShipmentRequest(req, res) {
        const { shipmentRequestId } = req.query;
        const shipmentRequest = await modelShipmentRequests.findOne({ _id: shipmentRequestId });
        const findVehicle = await modelVehicles.find({
            providerId: shipmentRequest.transportProviderId,
            status: 'available',
            containerSize: { $gte: shipmentRequest.containerSize },
            containerType: shipmentRequest.containerType,
        });

        return new OK({
            message: 'Vehicles fetched successfully',
            metadata: findVehicle,
        }).send(res);
    }
}

module.exports = new TransportProvidersController();
