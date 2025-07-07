import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package, Truck, MapPin, Calendar, Eye, Check, X } from 'lucide-react';
import OrderDetailModal from '@/components/OrderDetailModal';
import { requestCancelOrderFcl, requestGetOrderByUser } from '@/config/request';
import dayjs from 'dayjs';
import { toast } from 'sonner';

// Mock data for orders with new statuses

const getStatusColorPayment = (status: string) => {
    switch (status) {
        case 'paid':
            return 'bg-blue-100 text-blue-800';
        case 'pending':
            return 'bg-yellow-100 text-yellow-800';
        case 'confirmed':
            return 'bg-green-100 text-green-800';
        case 'cancelled':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

const getStatusTextPayment = (status: string) => {
    switch (status) {
        case 'paid':
            return 'Đã thanh toán';
        case 'pending':
            return 'Chờ thanh toán';
        case 'cancelled':
            return 'Đã huỷ';
        default:
            return status;
    }
};

const getStatusColorStatus = (status: string) => {
    switch (status) {
        case 'completed':
            return 'bg-green-100 text-green-800';
        case 'inProgress':
            return 'bg-blue-100 text-blue-800';
        case 'pending':
            return 'bg-yellow-100 text-yellow-800';
        case 'pendingPayment':
            return 'bg-yellow-100 text-yellow-800';
        case 'confirmed':
            return 'bg-green-100 text-green-800';
        case 'cancelled':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

const getStatusTextStatus = (status: string) => {
    switch (status) {
        case 'completed':
            return 'Đã hoàn thành';
        case 'inProgress':
            return 'Đang vận chuyển';
        case 'canceled':
            return 'Đã huỷ';
        case 'confirmed':
            return 'Đã xác nhận';
        case 'pending':
            return 'Đang xác nhận';
        case 'pendingPayment':
            return 'Chờ xác nhận';
        case 'cancelled':
            return 'Đã huỷ';
        default:
            return status;
    }
};

const Orders = () => {
    const [activeTab, setActiveTab] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleOrderClick = (order) => {
        setSelectedOrder(order);
        setIsModalOpen(true);
    };

    const [orders, setOrders] = useState([]);

    const fetchData = async () => {
        const res = await requestGetOrderByUser();
        setOrders(res.metadata);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getOrdersByStatus = (status: string) => {
        if (status === 'all') {
            return orders;
        } else if (status === 'pending') {
            return orders.filter((order) => order.status === 'pending');
        } else if (status === 'inProgress') {
            return orders.filter((order) => order.status === 'inProgress');
        } else if (status === 'completed') {
            return orders.filter((order) => order.status === 'completed');
        } else if (status === 'cancelled') {
            return orders.filter((order) => order.status === 'cancelled');
        }
        return [];
    };

    const handleCancelOrder = async (order: any) => {
        const data = {
            typeOrder: order.type ? order.type : order.detailOrder.length <= 0 ? 'fcl' : 'lcl',
            id: order._id,
        };

        await requestCancelOrderFcl(data);
        fetchData();
        toast.success('Huỷ đơn hàng thành công');
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <div className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-foreground mb-2">Quản Lý Đơn Vận</h1>
                    <p className="text-muted-foreground">Theo dõi và quản lý tất cả các đơn vận chuyển của bạn</p>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="all">Tất cả đơn hàng</TabsTrigger>
                        <TabsTrigger value="inProgress">Đang thực hiện</TabsTrigger>
                        <TabsTrigger value="completed">Đã hoàn thành</TabsTrigger>
                        <TabsTrigger value="cancelled">Đã huỷ</TabsTrigger>
                    </TabsList>

                    <TabsContent value={activeTab} className="space-y-6">
                        <div className="grid gap-6">
                            {/* Summary Cards */}
                            <div className="grid md:grid-cols-3 gap-4 mb-6">
                                <Card>
                                    <CardContent className="p-6">
                                        <div className="flex items-center space-x-2">
                                            <Package className="h-8 w-8 text-primary" />
                                            <div>
                                                <p className="text-2xl font-bold">{orders.length}</p>
                                                <p className="text-sm text-muted-foreground">Tổng đơn hàng</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-6">
                                        <div className="flex items-center space-x-2">
                                            <Truck className="h-8 w-8 text-blue-600" />
                                            <div>
                                                <p className="text-2xl font-bold">
                                                    {
                                                        orders.filter(
                                                            (o) =>
                                                                o.status === 'inProgress' ||
                                                                o.paymentStatus === 'pending',
                                                        ).length
                                                    }
                                                </p>
                                                <p className="text-sm text-muted-foreground">Đang thực hiện</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-6">
                                        <div className="flex items-center space-x-2">
                                            <Package className="h-8 w-8 text-green-600" />
                                            <div>
                                                <p className="text-2xl font-bold">
                                                    {orders.filter((o) => o.status === 'completed').length}
                                                </p>
                                                <p className="text-sm text-muted-foreground">Đã hoàn thành</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Orders Table */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Danh sách đơn vận</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Mã đơn hàng</TableHead>
                                                <TableHead>Tuyến đường</TableHead>
                                                <TableHead>Container</TableHead>
                                                <TableHead>Nhà vận tải</TableHead>
                                                <TableHead>Giá cước</TableHead>
                                                <TableHead>Trạng thái</TableHead>
                                                <TableHead>Trạng thái thanh toán</TableHead>
                                                <TableHead>Ngày tạo</TableHead>
                                                <TableHead>Thao tác</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {getOrdersByStatus(activeTab).map((order) => (
                                                <TableRow key={order._id}>
                                                    <TableCell className="font-medium">{order._id}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center space-x-1">
                                                            <MapPin className="h-4 w-4 text-muted-foreground" />
                                                            <span className="text-sm">
                                                                {order.pickupAddress} → {order.dropoffAddress}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">
                                                            <div>{order.containerType || order.goodType}</div>
                                                            <div className="text-muted-foreground">
                                                                {order.containerSize}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {order?.transportProvider?.name || 'Chưa có nhà vận tải'}
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        {order.price > 0
                                                            ? order?.price?.toLocaleString('vi-VN') + ' VNĐ'
                                                            : 'Chưa có giá cước'}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={getStatusColorStatus(order.status)}>
                                                            {getStatusTextStatus(order.status)}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={getStatusColorPayment(order.paymentsStatus)}>
                                                            {getStatusTextPayment(
                                                                order.paymentsStatus || order.paymentStatus,
                                                            )}
                                                        </Badge>
                                                    </TableCell>

                                                    <TableCell>
                                                        <div className="flex items-center space-x-1">
                                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                                            <span className="text-sm">
                                                                {dayjs(order.createdDate).format('DD/MM/YYYY')}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center space-x-1">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleOrderClick(order)}
                                                            >
                                                                <Eye className="h-4 w-4 mr-1" />
                                                                Chi tiết
                                                            </Button>
                                                            {order.status === 'pending' && (
                                                                <Button
                                                                    onClick={() => handleCancelOrder(order)}
                                                                    variant="destructive"
                                                                    size="sm"
                                                                >
                                                                    <X className="h-4 w-4 mr-1" />
                                                                    Huỷ đơn
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
            <Footer />

            <OrderDetailModal
                fetchData={fetchData}
                order={selectedOrder}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
};

export default Orders;
