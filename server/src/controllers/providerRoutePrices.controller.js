const modelProviderRoutePrices = require('../models/providerRoutePrices.models');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

class providerRoutePrices {
    async CreateProviderRoutePrices(req, res) {
        const { id } = req.user;
        const { fromLocation, toLocation, containerType, containerSize, price } = req.body;

        const providerRoutePrices = await modelProviderRoutePrices.create({
            fromLocation,
            toLocation,
            containerType,
            containerSize,
            price,
            providerId: id,
        });

        new Created({
            message: 'Tạo giá vận chuyển thành công',
            metadata: providerRoutePrices,
        }).send(res);
    }
}

module.exports = new providerRoutePrices();
