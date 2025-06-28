const express = require('express');
const router = express.Router();

const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'src/uploads/avatars');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

var upload = multer({ storage: storage });

const { asyncHandler, authUser, authAdmin, authProvider, authStaff } = require('../auth/checkAuth');

const controllerUsers = require('../controllers/users.controller');

router.post('/api/register', asyncHandler(controllerUsers.register));
router.post('/api/login', asyncHandler(controllerUsers.login));
router.post('/api/auth', authUser, asyncHandler(controllerUsers.authUser));
router.get('/api/refresh-token', asyncHandler(controllerUsers.refreshToken));
router.get('/api/logout', authUser, asyncHandler(controllerUsers.logout));
router.post('/api/update-user', authUser, upload.single('avatar'), asyncHandler(controllerUsers.updateUser));
router.get('/api/get-users-admin', asyncHandler(controllerUsers.getUsersAdmin));
router.post('/api/update-user-admin', asyncHandler(controllerUsers.updateUserAdmin));
router.post('/api/delete-user-admin', asyncHandler(controllerUsers.deleteUserAdmin));

router.get('/api/get-statistics-dashboard', asyncHandler(controllerUsers.getStatisticsDashboard));
router.get('/api/get-statistics-staff', asyncHandler(controllerUsers.getStatisticsStaff));
router.get('/api/get-statistics-provider', authProvider, asyncHandler(controllerUsers.getStatisticsProvider));

router.get('/api/check-provider', authProvider, (req, res) => {
    return res.status(200).json({
        message: 'Provider is authenticated',
    });
});

router.get('/api/check-staff', authStaff, (req, res) => {
    return res.status(200).json({
        message: 'Staff is authenticated',
    });
});

router.get('/api/check-admin', authAdmin, (req, res) => {
    return res.status(200).json({
        message: 'Admin is authenticated',
    });
});

module.exports = router;
