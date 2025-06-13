const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin } = require('../auth/checkAuth');

const controllerPreviewOrder = require('../controllers/previewOrder.controller');

router.post('/api/previewOrder/create', authUser, asyncHandler(controllerPreviewOrder.createPreviewOrder));

module.exports = router;
