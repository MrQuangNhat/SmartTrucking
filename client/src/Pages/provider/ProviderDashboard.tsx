import ProviderLayout from '@/components/provider/ProviderLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requestCheckProvider, requestGetStatisticsProvider } from '@/config/request';
import { Truck, Package, Calendar, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProviderDashboard() {
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                await requestCheckProvider();
            } catch (error) {
                navigate('/');
            }
        };
        fetchData();
    }, []);

    const [data, setData] = useState<any>(null);

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetStatisticsProvider();
            setData(res.metadata);
        };
        fetchData();
    }, []);

    const stats = [
        {
            name: 'Tổng xe',
            value: data?.findAllVehicle.length,
            icon: Truck,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
        },
        {
            name: 'Đơn hàng hôm nay',
            value: data?.findOrderToday.length,
            icon: Package,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
        },
        {
            name: 'Xe đang hoạt động',
            value: data?.findVehicleInActive.length,
            icon: Calendar,
            color: 'text-yellow-600',
            bgColor: 'bg-yellow-50',
        },
        {
            name: 'Đơn chờ xác nhận',
            value: data?.findOrderInActive.length,
            icon: Users,
            color: 'text-red-600',
            bgColor: 'bg-red-50',
        },
    ];

    const recentOrders = data?.findOrder;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
                <p className="text-muted-foreground">Tổng quan hoạt động vận tải</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <Card key={stat.name} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
                                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Recent Orders */}
            <Card>
                <CardHeader>
                    <CardTitle>Đơn hàng gần đây</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Mã đơn</th>
                                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Từ</th>
                                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Đến</th>
                                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                                        Loại container
                                    </th>

                                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                                        Trạng thái
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentOrders?.map((order) => (
                                    <tr key={order._id} className="border-b hover:bg-gray-50">
                                        <td className="py-3 px-4 font-medium">{order._id}</td>
                                        <td className="py-3 px-4">{order.pickupAddress}</td>
                                        <td className="py-3 px-4">{order.dropoffAddress}</td>
                                        <td className="py-3 px-4">{order.containerSize}</td>
                                        <td className="py-3 px-4">
                                            <span
                                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    order.status === 'Chờ xác nhận'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : order.status === 'Đang vận chuyển'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : order.status === 'Chờ thanh toán'
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-green-100 text-green-800'
                                                }`}
                                            >
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
