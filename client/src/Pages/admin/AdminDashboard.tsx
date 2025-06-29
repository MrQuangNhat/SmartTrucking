import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { requestCheckAdmin, requestGetStatisticsDashboard } from '@/config/request';
import { Users, DollarSign, UserCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [data, setData] = useState<any>(null);

    const stats = [
        {
            title: 'Tổng người dùng',
            value: data?.users,
            description: 'Khách hàng, Provider, Staff',
            icon: Users,
            href: '/admin/users',
        },
        {
            title: 'Bảng giá',
            value: data?.prices,
            description: 'Loại container đang có giá',
            icon: DollarSign,
            href: '/admin/pricing',
        },
        {
            title: 'Staff hoạt động',
            value: data?.staffActive,
            description: 'Nhân viên đang làm việc',
            icon: UserCheck,
            href: '/admin/users',
        },
        {
            title: 'Provider',
            value: data?.providers,
            description: 'Đơn vị vận tải',
            icon: Truck,
            href: '/admin/providers',
        },
    ];

    const navigate = useNavigate();

    useEffect(() => {
        const checkAdmin = async () => {
            try {
                await requestCheckAdmin();
            } catch (error) {
                navigate('/');
            }
        };
        checkAdmin();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetStatisticsDashboard();
            setData(res.metadata);
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Dashboard Admin</h1>
                <p className="text-muted-foreground">Quản lý hệ thống vận tải container</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <Link key={stat.title} to={stat.href}>
                        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                                <stat.icon className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stat.value}</div>
                                <p className="text-xs text-muted-foreground">{stat.description}</p>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Hoạt động gần đây</CardTitle>
                        <CardDescription>Các thay đổi trong hệ thống</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center space-x-4">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <div className="text-sm">
                                <p className="font-medium">Provider ABC được thêm</p>
                                <p className="text-gray-500">2 giờ trước</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <div className="text-sm">
                                <p className="font-medium">Cập nhật bảng giá container 20ft</p>
                                <p className="text-gray-500">4 giờ trước</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                            <div className="text-sm">
                                <p className="font-medium">Staff mới được tạo tài khoản</p>
                                <p className="text-gray-500">1 ngày trước</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Thống kê nhanh</CardTitle>
                        <CardDescription>Tổng quan hệ thống</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between">
                            <span className="text-sm">Đơn hàng hôm nay</span>
                            <span className="font-medium">{data?.totalOrder}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm">Doanh thu tháng</span>
                            <span className="font-medium">{data?.totalPriceInMonth.toLocaleString()} VNĐ</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm">Provider hoạt động</span>
                            <span className="font-medium">
                                {data?.providerActive}/{data?.providerInactive}
                            </span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default AdminDashboard;
