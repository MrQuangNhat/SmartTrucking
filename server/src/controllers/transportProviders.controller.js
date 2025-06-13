const modelTransportProviders = require('../models/transportProviders.model');
const modelShipmentRequests = require('../models/shipmentRequests.model');
const modelVehicles = require('../models/vehicles.model');
const modelUsers = require('../models/users.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

class TransportProvidersController {
    createTransportProvider = async (req, res) => {
        const { name, legalType, taxCode, address } = req.body;
        const { id } = req.user;
        const transportProvider = await modelTransportProviders.create({
            name,
            legalType,
            taxCode,
            contactUserId: id,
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
        shipmentRequest.status = 'pendingPayment';

        const findVehicle = await modelVehicles.findOne({ _id: vehicleId });
        findVehicle.status = 'busy';
        await findVehicle.save();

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
            // providerId: shipmentRequest.transportProviderId.toString(),
            status: 'available',
            containerType: shipmentRequest.containerType,
        });

        return new OK({
            message: 'Vehicles fetched successfully',
            metadata: findVehicle,
        }).send(res);
    }

    async getAllTransportProviders(req, res) {
        const transportProviders = await modelTransportProviders.find();

        return new OK({
            message: 'Transport providers fetched successfully',
            metadata: transportProviders,
        }).send(res);
    }

    async updateTransportProviderStatus(req, res) {
        const { transportProviderId, status } = req.body;
        const transportProvider = await modelTransportProviders.findOneAndUpdate(
            { _id: transportProviderId },
            { status },
            { new: true },
        );

        return new OK({
            message: 'Transport provider status updated successfully',
            metadata: transportProvider,
        }).send(res);
    }

    async deleteTransportProvider(req, res) {
        const { transportProviderId } = req.body;
        await modelTransportProviders.findOneAndDelete({ _id: transportProviderId });

        return new OK({
            message: 'Transport provider deleted successfully',
        }).send(res);
    }

    async getTransportProviderByIdUser(req, res) {
        const { id } = req.user;
        const transportProvider = await modelTransportProviders.findOne({ contactUserId: id });
        const findUser = await modelUsers.findOne({ _id: id });
        const data = {
            fullName: findUser.fullName,
            name: transportProvider.name,
            phone: findUser.phone,
            email: findUser.email,
            taxCode: transportProvider.taxCode,
            address: transportProvider.address,
            identityCard: transportProvider.driverIdentity,
            notes: transportProvider.notes,
            avatar: transportProvider.avatar,
        };

        return new OK({
            message: 'Transport provider fetched successfully',
            metadata: data,
        }).send(res);
    }

    async updateTransportProvider(req, res) {
        const { id } = req.user;
        const { name, phone, email, taxCode, address, notes } = req.body;

        const findProvider = await modelTransportProviders.findOne({ contactUserId: id });
        const avatar = req.file ? req.file.filename : findProvider.avatar || null;

        if (!findProvider) {
            await modelTransportProviders.create({
                contactUserId: id,
                name,
                phone,
                email,
                taxCode,
                address,
                notes,
                avatar,
            });
            return new OK({
                message: 'Transport provider created successfully',
                metadata: findProvider,
            }).send(res);
        } else {
            const transportProvider = await modelTransportProviders.findOneAndUpdate(
                { contactUserId: id },
                { name, phone, email, taxCode, address, notes, avatar: avatar || null },
                { new: true },
            );
            await modelUsers.findOneAndUpdate({ _id: id }, { name, phone, email, address });

            return new OK({
                message: 'Transport provider updated successfully',
                metadata: transportProvider,
            }).send(res);
        }
    }

    async getTransportProviderAdmin(req, res) {
        const transportProviders = await modelTransportProviders.find();
        const data = await Promise.all(
            transportProviders.map(async (item) => {
                const user = await modelUsers.findOne({ _id: item.contactUserId });
                const vehicles = await modelVehicles.find({ providerId: item._id });
                return {
                    ...item._doc,
                    user,
                    vehicles,
                };
            }),
        );
        return new OK({
            message: 'Transport providers fetched successfully',
            metadata: data,
        }).send(res);
    }
}

module.exports = new TransportProvidersController();
