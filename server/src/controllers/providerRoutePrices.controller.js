const modelProviderRoutePrices = require('../models/providerRoutePrices.models');
const modelTransportProvider = require('../models/transportProviders.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

class providerRoutePrices {
    async CreateProviderRoutePrices(req, res) {
        const { from, to, containerType, containerSize, price, baseFee, ratePerKm } = req.body;

        const { id } = req.user;
        const transportProvider = await modelTransportProvider.findOne({ contactUserId: id });

        if (!from && !to) {
            const providerRoutePrices = await modelProviderRoutePrices.create({
                containerType,
                containerSize,
                price,
                providerId: transportProvider._id,
                baseFee,
                ratePerKm,
            });
            new Created({
                message: 'Tạo giá vận chuyển thành công',
                metadata: providerRoutePrices,
            }).send(res);
            return;
        } else {
            const providerRoutePrices = await modelProviderRoutePrices.create({
                fromLocation: from,
                toLocation: to,
                containerType,
                containerSize,
                price,
                providerId: transportProvider._id,
            });

            new Created({
                message: 'Tạo giá vận chuyển thành công',
                metadata: providerRoutePrices,
            }).send(res);
        }
    }

    async GetProviderRoutePrices(req, res) {
        const { id } = req.user;
        const transportProvider = await modelTransportProvider.findOne({ contactUserId: id });

        const providerRoutePrices = await modelProviderRoutePrices.find({ providerId: transportProvider._id });

        new OK({
            message: 'Lấy giá vận chuyển thành công',
            metadata: providerRoutePrices,
        }).send(res);
    }

    async UpdateProviderRoutePrices(req, res) {
        const { id, from, to, price, containerType, containerSize, baseFee, ratePerKm } = req.body;

        if (!from && !to) {
            const providerRoutePrices = await modelProviderRoutePrices.findByIdAndUpdate(id, {
                baseFee,
                ratePerKm,
                containerType,
                containerSize,
            });
            new OK({
                message: 'Cập nhật giá vận chuyển thành công',
                metadata: providerRoutePrices,
            }).send(res);
            return;
        }

        const providerRoutePrices = await modelProviderRoutePrices.findByIdAndUpdate(id, {
            fromLocation: from,
            toLocation: to,
            price,
            containerType,
            containerSize,
        });

        new OK({
            message: 'Cập nhật giá vận chuyển thành công',
            metadata: providerRoutePrices,
        }).send(res);
    }

    async DeleteProviderRoutePrices(req, res) {
        const { id } = req.body;
        await modelProviderRoutePrices.findByIdAndDelete(id);
        new OK({
            message: 'Xóa giá vận chuyển thành công',
        }).send(res);
    }
}

module.exports = new providerRoutePrices();
