const express = require('express');
const router = express.Router();

const { asyncHandler, authUser, authAdmin, authEmployee } = require('../auth/checkAuth');

const controllerUsers = require('../controllers/users.controller');

router.post('/api/register', asyncHandler(controllerUsers.register));
router.post('/api/login', asyncHandler(controllerUsers.login));
router.post('/api/auth', authUser, asyncHandler(controllerUsers.authUser));
router.get('/api/refresh-token', asyncHandler(controllerUsers.refreshToken));
router.get('/api/logout', authUser, asyncHandler(controllerUsers.logout));
router.post('/api/update-user', authUser, asyncHandler(controllerUsers.updateUser));
router.get('/api/get-users-admin', asyncHandler(controllerUsers.getUsersAdmin));
router.post('/api/update-user-admin', asyncHandler(controllerUsers.updateUserAdmin));
router.post('/api/delete-user-admin', asyncHandler(controllerUsers.deleteUserAdmin));

module.exports = router;
