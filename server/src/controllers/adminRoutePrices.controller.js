const modelAdminRoutePrices = require('../models/adminRoutePrices.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

class AdminRoutePricesController {
    async CreateAdminRoutePrices(req, res) {
        const { containerType, containerSize, baseFee, ratePerKm, note } = req.body;

        const adminRoutePrices = await modelAdminRoutePrices.create({
            containerType,
            containerSize,
            baseFee,
            ratePerKm,
            note,
        });

        new Created({
            message: 'Admin route prices created successfully',
            metadata: adminRoutePrices,
        }).send(res);
    }

    async getAdminRoutePrices(req, res) {
        const adminRoutePrices = await modelAdminRoutePrices.find();

        return new OK({
            message: 'Admin route prices fetched successfully',
            metadata: adminRoutePrices,
        }).send(res);
    }

    async updateAdminRoutePrices(req, res) {
        const { id, containerType, containerSize, baseFee, ratePerKm } = req.body;

        console.log(req.body);

        const adminRoutePrices = await modelAdminRoutePrices.findOneAndUpdate(
            { _id: id },
            { containerType, containerSize, baseFee, ratePerKm },
            { new: true },
        );

        return new OK({
            message: 'Admin route prices updated successfully',
            metadata: adminRoutePrices,
        }).send(res);
    }

    async deleteAdminRoutePrices(req, res) {
        const { id } = req.body;

        await modelAdminRoutePrices.findOneAndDelete({ _id: id });

        return new OK({
            message: 'Admin route prices deleted successfully',
        }).send(res);
    }
}

module.exports = new AdminRoutePricesController();
