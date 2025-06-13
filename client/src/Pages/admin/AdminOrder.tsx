import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { requestGetOrderAdmin, requestGetOrderByUser } from '@/config/request';
import dayjs from 'dayjs';
import { Input } from '@/components/ui/input';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { addDays } from 'date-fns';
import { DateRange } from 'react-day-picker';

function AdminOrder() {
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [dateRange, setDateRange] = useState<DateRange>({
        from: new Date(),
        to: addDays(new Date(), 7),
    });

    const fetchData = async () => {
        const res = await requestGetOrderByUser();
        setOrders(res.metadata);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getOrdersByStatus = (status: string) => {
        let filteredOrders = orders;

        // Filter by status
        if (status !== 'all') {
            filteredOrders = filteredOrders.filter((order) => order.status === status);
        }

        // Filter by search query
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filteredOrders = filteredOrders.filter((order) => {
                // Search in all relevant fields
                const searchableFields = [
                    order._id,
                    order.pickupAddress,
                    order.dropoffAddress,
                    order.containerSize,
                    order.transportProvider?.name,
                    order.user?.fullName,
                    // Add detailOrder users to searchable fields
                    ...(order.detailOrder?.map((item: any) => item?.user?.fullName) || []),
                    // Add detailOrder container info
                    ...(order.detailOrder?.map((item: any) => item?.containerSize) || []),
                    // Add detailOrder pickup/dropoff addresses
                    ...(order.detailOrder?.map((item: any) => item?.pickupAddress) || []),
                    ...(order.detailOrder?.map((item: any) => item?.dropoffAddress) || []),
                    order.status,
                ].filter(Boolean); // Remove null/undefined values

                return searchableFields.some((field) => String(field).toLowerCase().includes(query));
            });
        }

        // Filter by date range
        if (dateRange?.from && dateRange?.to) {
            filteredOrders = filteredOrders.filter((order) => {
                const orderDate = dayjs(order.createdDate);
                return orderDate.isAfter(dateRange.from) && orderDate.isBefore(dateRange.to);
            });
        }

        return filteredOrders;
    };

    const getStatusBadge = (status: string) => {
        const statusMap = {
            pending: { label: 'Chờ xác nhận', className: 'bg-yellow-100 text-yellow-800' },
            pendingPayment: { label: 'Chờ thanh toán', className: 'bg-yellow-100 text-yellow-800' },
            confirmed: { label: 'Đã xác nhận', className: 'bg-blue-100 text-blue-800' },
            inProgress: { label: 'Đang vận chuyển', className: 'bg-blue-100 text-blue-800' },
            completed: { label: 'Hoàn thành', className: 'bg-green-100 text-green-800' },
        };
        const statusInfo = statusMap[status as keyof typeof statusMap] || { label: status, className: 'bg-gray-100' };
        return <Badge className={statusInfo.className}>{statusInfo.label}</Badge>;
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(amount);
    };

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetOrderAdmin();
            setOrders(res.metadata);
        };
        fetchData();
    }, []);

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Quản Lý Đơn Hàng</h1>
                    <p className="text-muted-foreground">Theo dõi và quản lý tất cả các đơn hàng trong hệ thống</p>
                </div>

                <div className="flex gap-4 items-center">
                    <div className="flex-1">
                        <Input
                            placeholder="Tìm kiếm theo mã đơn, địa chỉ, container, người đặt hàng..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="w-[300px]">
                        <DateRangePicker value={dateRange} onChange={(range) => setDateRange(range)} />
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="all">Tất cả đơn hàng</TabsTrigger>
                        <TabsTrigger value="pending">Chờ xác nhận</TabsTrigger>
                        <TabsTrigger value="inProgress">Đang vận chuyển</TabsTrigger>
                        <TabsTrigger value="completed">Đã hoàn thành</TabsTrigger>
                    </TabsList>

                    <TabsContent value={activeTab}>
                        <Card>
                            <CardHeader>
                                <CardTitle>Danh sách đơn hàng</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Mã đơn hàng</TableHead>
                                            <TableHead>Tuyến đường</TableHead>
                                            <TableHead>Container</TableHead>
                                            <TableHead>Nhà vận tải</TableHead>
                                            <TableHead>Người đặt hàng</TableHead>
                                            <TableHead>Trạng thái</TableHead>
                                            <TableHead>Ngày tạo</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {getOrdersByStatus(activeTab).map((order: any) => (
                                            <TableRow key={order._id}>
                                                <TableCell className="font-medium">{order._id}</TableCell>
                                                <TableCell>
                                                    {order.pickupAddress} → {order.dropoffAddress}
                                                </TableCell>
                                                <TableCell>{order.containerSize}</TableCell>
                                                <TableCell>{order.transportProvider?.name || 'Chưa có'}</TableCell>
                                                <TableCell>
                                                    {order.user?.fullName ||
                                                        order?.detailOrder?.map((item: any) => item?.user?.fullName)}
                                                </TableCell>
                                                <TableCell>{getStatusBadge(order.status)}</TableCell>
                                                <TableCell>{dayjs(order.createdDate).format('DD/MM/YYYY')}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AdminLayout>
    );
}

export default AdminOrder;
