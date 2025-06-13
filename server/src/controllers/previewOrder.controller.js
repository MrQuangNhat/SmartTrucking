const modelPreviewOrder = require('../models/previewOrder.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');

class PreviewOrderController {
    async createPreviewOrder(req, res) {
        const { id } = req.user;
        const { orderId, rating, transportProviderId } = req.body;
        if (!orderId || !rating) {
            throw new BadRequestError('Thiếu thông tin');
        }

        const previewOrder = await modelPreviewOrder.create({
            userId: id,
            orderId,
            rating,
            transportProviderId,
        });

        new Created({
            message: 'Tạo đánh giá thành công',
            metadata: previewOrder,
        }).send(res);
    }
}

module.exports = new PreviewOrderController();
