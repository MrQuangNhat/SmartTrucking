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
}

module.exports = new AdminRoutePricesController();
