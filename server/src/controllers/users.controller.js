const modelUser = require('../models/users.model');
const modelApiKey = require('../models/apiKey.model');
const modelAdminRoutePrices = require('../models/adminRoutePrices.model');
const modelShipmentRequest = require('../models/shipmentRequests.model');
const modelTransportProviders = require('../models/transportProviders.model');
const modelShipmentOrderLcl = require('../models/shipmentOrderLcl.model');
const modelVehicle = require('../models/vehicles.model');

const { Created, OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');
const { createApiKey, createToken, createRefreshToken, verifyToken } = require('../services/tokenServices');

const bcrypt = require('bcrypt');

const CryptoJS = require('crypto-js');

require('dotenv').config();

class controllerUsers {
    async register(req, res) {
        const { fullName, email, password, phone } = req.body;

        if (!fullName || !email || !password || !phone) {
            throw new BadRequestError('Vui lòng nhập đày đủ thông tin');
        }
        const user = await modelUser.findOne({ email });
        if (user) {
            throw new BadRequestError('Người dùng đã tồn tại');
        } else {
            const saltRounds = 10;
            const salt = bcrypt.genSaltSync(saltRounds);
            const passwordHash = bcrypt.hashSync(password, salt);
            const newUser = await modelUser.create({
                fullName,
                email,
                password: passwordHash,
                phone,
            });
            await newUser.save();
            await createApiKey(newUser._id);
            const token = await createToken({ id: newUser._id });
            const refreshToken = await createRefreshToken({ id: newUser._id });
            res.cookie('token', token, {
                httpOnly: true, // Chặn truy cập từ JavaScript (bảo mật hơn)
                secure: true, // Chỉ gửi trên HTTPS (để đảm bảo an toàn)
                sameSite: 'Strict', // Chống tấn công CSRF
                maxAge: 15 * 60 * 1000, // 15 phút
            });

            res.cookie('logged', 1, {
                httpOnly: false, // Chặn truy cập từ JavaScript (bảo mật hơn)
                secure: true, // Chỉ gửi trên HTTPS (để đảm bảo an toàn)
                sameSite: 'Strict', // Chống tấn công CSRF
                maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
            });

            // Đặt cookie HTTP-Only cho refreshToken (tùy chọn)
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: true,
                sameSite: 'Strict',
                maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
            });
            new Created({ message: 'Đăng ký thành công', metadata: { token, refreshToken } }).send(res);
        }
    }

    async login(req, res) {
        const { email, password } = req.body;

        const findUser = await modelUser.findOne({ email });

        if (!findUser) {
            throw new BadRequestError('Tài khoản hoặc mật khẩu không chính xác !!!');
        }

        const result = await bcrypt.compare(password, findUser.password);

        if (!result) {
            throw new BadRequestError('Tài khoản hoặc mật khẩu không chính xác !!!');
        }
        if (result) {
            await createApiKey(findUser._id);
            const token = await createToken({ id: findUser._id });
            const refreshToken = await createRefreshToken({ id: findUser._id });
            res.cookie('token', token, {
                httpOnly: true, // Chặn truy cập từ JavaScript (bảo mật hơn)
                secure: true, // Chỉ gửi trên HTTPS (để đảm bảo an toàn)
                sameSite: 'Strict', // Chống tấn công CSRF
                maxAge: 15 * 60 * 1000, // 15 phút
            });

            res.cookie('logged', 1, {
                httpOnly: false, // Chặn truy cập từ JavaScript (bảo mật hơn)
                secure: true, // Chỉ gửi trên HTTPS (để đảm bảo an toàn)
                sameSite: 'Strict', // Chống tấn công CSRF
                maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
            });

            // Đặt cookie HTTP-Only cho refreshToken (tùy chọn)
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: true,
                sameSite: 'Strict',
                maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
            });
            new OK({ message: 'Đăng nhập thành công', metadata: { token, refreshToken, role: findUser.role } }).send(
                res,
            );
        }
    }

    async authUser(req, res) {
        const user = req.user;
        const findUser = await modelUser.findOne({ _id: user.id });
        if (!findUser) {
            throw new BadRequestError('Tài khoản hoặc mật khẩu không chính xác');
        }
        const userString = JSON.stringify(findUser);
        const auth = CryptoJS.AES.encrypt(userString, process.env.SECRET_CRYPTO).toString();
        new OK({ message: 'success', metadata: { auth } }).send(res);
    }

    async refreshToken(req, res) {
        const refreshToken = req.cookies.refreshToken;

        const decoded = await verifyToken(refreshToken);

        const user = await modelUser.findById(decoded.id);
        const token = await createToken({ id: user._id });
        res.cookie('token', token, {
            httpOnly: true, // Chặn truy cập từ JavaScript (bảo mật hơn)
            secure: true, // Chỉ gửi trên HTTPS (để đảm bảo an toàn)
            sameSite: 'Strict', // Chống tấn công CSRF
            maxAge: 15 * 60 * 1000, // 15 phút
        });

        res.cookie('logged', 1, {
            httpOnly: false, // Chặn truy cập từ JavaScript (bảo mật hơn)
            secure: true, // Chỉ gửi trên HTTPS (để đảm bảo an toàn)
            sameSite: 'Strict', // Chống tấn công CSRF
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
        });

        new OK({ message: 'Refresh token thành công', metadata: { token } }).send(res);
    }

    async logout(req, res) {
        const { id } = req.user;
        await modelApiKey.deleteOne({ userId: id });
        res.clearCookie('token');
        res.clearCookie('refreshToken');
        res.clearCookie('logged');

        new OK({ message: 'Đăng xuất thành công' }).send(res);
    }

    async updateUser(req, res) {
        const { id } = req.user;
        const { fullName, phone, address } = req.body;
        const findUser = await modelUser.findById(id);
        const avatar = req.file ? req.file.filename : findUser.avatar;
        const updateUser = await modelUser.findByIdAndUpdate(id, { fullName, phone, address, avatar }, { new: true });
        if (!updateUser) {
            throw new BadRequestError('Cập nhật thông tin thất bại');
        }
        new OK({ message: 'Cập nhật thông tin thành công' }).send(res);
    }

    async getUsersAdmin(req, res) {
        const users = await modelUser.find({});
        new OK({ message: 'Lấy danh sách người dùng thành công', metadata: users }).send(res);
    }

    async updateUserAdmin(req, res) {
        const { id, fullName, email, phone, address, role } = req.body;

        const updateUser = await modelUser.findByIdAndUpdate(
            id,
            { fullName, email, phone, address, role },
            { new: true },
        );
        if (!updateUser) {
            throw new BadRequestError('Cập nhật thông tin thất bại');
        }
        new OK({ message: 'Cập nhật thông tin thành công' }).send(res);
    }

    async deleteUserAdmin(req, res) {
        const { id } = req.body;
        await modelUser.findByIdAndDelete(id);
        new OK({ message: 'Xóa người dùng thành công' }).send(res);
    }

    async getStatisticsDashboard(req, res) {
        const users = await modelUser.find({});
        const providers = await modelTransportProviders.find({});
        const orders = await modelShipmentRequest.find({});
        const prices = await modelAdminRoutePrices.find({});
        const providerActive = await modelTransportProviders.find({ status: 'active' });
        const providerInactive = await modelTransportProviders.find({ status: 'inactive' });
        const staffActive = await modelUser.find({ role: 'staff' });
        const findOrdersToday = await modelShipmentRequest.find({
            createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 1)) },
        });
        const findOrdersLclToday = await modelShipmentOrderLcl.find({
            createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 1)) },
        });

        const totalPriceInMonth = await modelShipmentRequest.aggregate([
            { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 1)) } } },
            {
                $group: {
                    _id: null,
                    totalPrice: { $sum: '$price' },
                },
            },
        ]);
        const totalPriceInMonthLcl = await modelShipmentOrderLcl.aggregate([
            { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 1)) } } },
            {
                $group: {
                    _id: null,
                    totalPrice: { $sum: '$price' },
                },
            },
        ]);

        const totalPriceInMonth1 = totalPriceInMonth[0]?.totalPrice || 0 + totalPriceInMonthLcl[0]?.totalPrice || 0;

        const data = {
            users: users.length,
            providers: providers.length,
            orders: orders.length,
            prices: prices.length,
            totalOrder: findOrdersToday.length + findOrdersLclToday.length,
            totalPriceInMonth: totalPriceInMonth1,
            providerActive: providerActive.length,
            staffActive: staffActive.length,
            providerInactive: providerInactive.length,
        };
        new OK({ message: 'Lấy thống kê thành công', metadata: data }).send(res);
    }

    async getStatisticsStaff(req, res) {
        const findOrderInActive = await modelShipmentRequest.find({
            status: 'pending',
        });
        const findOrderInActiveLcl = await modelShipmentOrderLcl.find({
            status: 'pending',
        });

        const findOrderActive = await modelShipmentRequest.find({
            status: 'confirmed',
        });

        const findOrderLcltoFcl = await modelShipmentRequest.find({
            detailOrder: { $not: { $size: 0 } },
        });

        const findOrderCompletedToday = await modelShipmentRequest.find({
            status: 'completed',
            createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 1)) },
        });

        const findOrderCompletedWeek = await modelShipmentRequest.find({
            status: 'completed',
            createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 7)) },
        });

        new OK({
            message: 'Lấy thống kê thành công',
            metadata: {
                findOrderInActive,
                findOrderInActiveLcl,
                findOrderActive,
                findOrderLcltoFcl,
                findOrderCompletedToday,
                findOrderCompletedWeek,
            },
        }).send(res);
    }

    async getStatisticsProvider(req, res) {
        const { id } = req.user;
        const findProvider = await modelTransportProviders.findOne({ contactUserId: id });

        const findAllVehicle = await modelVehicle.find({ providerId: findProvider._id });
        const findOrderToday = await modelShipmentRequest.find({
            transportProviderId: findProvider._id,
            createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 1)) },
        });

        const findVehicleInActive = await modelVehicle.find({
            providerId: findProvider._id,
            status: 'active',
        });

        const findOrderInActive = await modelShipmentRequest.find({
            transportProviderId: findProvider._id,
            status: 'pending',
        });

        const findOrder = await modelShipmentRequest.find({
            transportProviderId: findProvider._id,
        });

        new OK({
            message: 'Lấy thống kê thành công',
            metadata: {
                findAllVehicle,
                findOrderToday,
                findVehicleInActive,
                findOrderInActive,
                findOrder,
            },
        }).send(res);
    }
}

module.exports = new controllerUsers();
