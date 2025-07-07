import { useEffect, useState } from 'react';
import ProviderLayout from '@/components/provider/ProviderLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import {
    requestAddVehicleToShipmentRequest,
    requestCancelOrderFclProvider,
    requestGetOrderFclByProvider,
    requestGetVehicleByProviderId,
    requestUpdateStatusOrderFclProvider,
} from '@/config/request';

import dayjs from 'dayjs';
import { StarIcon } from 'lucide-react';

// Thêm component StarRating để hiển thị đánh giá sao đẹp hơn
const StarRating = ({ rating }: { rating: number | undefined | null }) => {
    if (!rating) return <span className="text-gray-500 italic text-sm">Chưa có đánh giá</span>;

    const maxStars = 5;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    return (
        <div className="flex items-center">
            {[...Array(maxStars)].map((_, i) => (
                <div key={i} className="relative">
                    <StarIcon
                        className={`w-4 h-4 ${
                            i < fullStars
                                ? 'text-yellow-400 fill-yellow-400'
                                : i === fullStars && hasHalfStar
                                ? 'text-yellow-400'
                                : 'text-gray-300'
                        }`}
                    />
                    {i === fullStars && hasHalfStar && (
                        <div className="absolute inset-0 overflow-hidden w-1/2">
                            <StarIcon className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        </div>
                    )}
                </div>
            ))}
            <span className="ml-2 text-sm font-medium">{rating.toFixed(1)}</span>
        </div>
    );
};

const mockOrders = [
    {
        id: 'ORD001',
        from: 'TP.HCM',
        to: 'Hà Nội',
        containerType: 'dry',
        containerSize: '40GP',
        status: 'pending',
        customer: {
            name: 'Công ty ABC',
            phone: '0123456789',
            email: 'contact@abc.com',
        },
        vehicle: null,
        createdAt: '2024-06-10',
        price: 15000000,
    },
    {
        id: 'ORD002',
        from: 'Đà Nẵng',
        to: 'TP.HCM',
        containerType: 'refrigerated',
        containerSize: '20GP',
        status: 'inProgress',
        customer: {
            name: 'Công ty XYZ',
            phone: '0987654321',
            email: 'info@xyz.com',
        },
        vehicle: {
            licensePlate: '59B-67890',
            driverName: 'Trần Văn C',
            driverPhone: '0123456789',
        },
        createdAt: '2024-06-09',
        price: 8000000,
    },
    {
        id: 'ORD003',
        from: 'Hải Phòng',
        to: 'Cần Thơ',
        containerType: 'hazardous',
        containerSize: '40GP',
        status: 'inProgress',
        customer: {
            name: 'Công ty DEF',
            phone: '0246810121',
            email: 'support@def.com',
        },
        vehicle: {
            licensePlate: '51A-12345',
            driverName: 'Nguyễn Văn B',
            driverPhone: '0987654321',
        },
        createdAt: '2024-06-08',
        price: 12000000,
    },
    {
        id: 'ORD004',
        from: 'TP.HCM',
        to: 'Đà Nẵng',
        containerType: 'dry',
        containerSize: '20GP',
        status: 'completed',
        customer: {
            name: 'Công ty GHI',
            phone: '0135792468',
            email: 'order@ghi.com',
        },
        vehicle: {
            licensePlate: '59B-67890',
            driverName: 'Trần Văn C',
            driverPhone: '0123456789',
        },
        createdAt: '2024-06-07',
        price: 7000000,
    },
];

export default function ProviderOrders() {
    const { toast } = useToast();
    const [orders, setOrders] = useState(mockOrders);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState<string>('');
    const [vehicles, setVehicles] = useState<any>([]);

    // Thêm state cho modal huỷ đơn
    const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [orderToCancel, setOrderToCancel] = useState<any>(null);

    const fetchData = async () => {
        const res = await requestGetOrderFclByProvider();
        setOrders(res.metadata);
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetVehicleByProviderId();
            setVehicles(res.metadata);
        };
        fetchData();
    }, [isDialogOpen]);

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

    const getOrdersByStatus = (status: string) => {
        return orders.filter((order: any) => {
            // For cancelled status, return all cancelled orders
            if (status === 'cancelled' && order.status === 'cancelled') return true;

            // Exclude cancelled orders completely for other tabs
            if (order.status === 'cancelled') return false;

            // For LCL orders, check if all detail orders are cancelled
            if (order.detailOrder?.length > 0) {
                const nonCancelledOrders = order.detailOrder.filter((detail: any) => detail.status !== 'cancelled');
                if (nonCancelledOrders.length === 0) return false; // Hide if all detail orders are cancelled
            }

            if (status === 'pending' && !order.vehicle) {
                return order.status === status;
            }
            return order.status === status;
        });
    };

    // Add new function to get cancelled LCL detail orders
    const getCancelledLclDetailOrders = () => {
        const cancelledDetails = [];
        orders.forEach((order: any) => {
            if (order.detailOrder?.length > 0) {
                order.detailOrder.forEach((detail: any) => {
                    if (detail.status === 'cancelled') {
                        cancelledDetails.push({
                            ...detail,
                            parentOrder: {
                                _id: order._id,
                                pickupAddress: order.pickupAddress,
                                dropoffAddress: order.dropoffAddress,
                                containerType: order.containerType,
                                containerSize: order.containerSize,
                                createdAt: order.createdAt,
                            },
                        });
                    }
                });
            }
        });
        return cancelledDetails;
    };

    const getOrdersByStatusPayment = (paymentsStatus: string) => {
        return orders.filter((order: any) => {
            // Exclude cancelled orders completely
            if (order.status === 'cancelled') return false;

            // For LCL orders, check if all detail orders are cancelled
            if (order.detailOrder?.length > 0) {
                const nonCancelledOrders = order.detailOrder.filter((detail: any) => detail.status !== 'cancelled');
                if (nonCancelledOrders.length === 0) return false; // Hide if all detail orders are cancelled
            }

            if (paymentsStatus === 'pendingPayment') {
                return order.status === 'pendingPayment' || order.status === 'confirmed';
            }
            return order.status === paymentsStatus;
        });
    };

    const handleViewOrder = (order: any) => {
        setSelectedOrder(order);
        setSelectedVehicle('');
        setIsDialogOpen(true);
    };

    const handleConfirmOrder = async () => {
        if (selectedOrder && selectedVehicle) {
            const data = {
                shipmentRequestId: selectedOrder._id,
                vehicleId: selectedVehicle,
            };

            await requestAddVehicleToShipmentRequest(data);

            // Nếu là đơn LCL, chuyển trạng thái sang inProgress luôn
            if (selectedOrder.detailOrder?.length > 0) {
                await requestUpdateStatusOrderFclProvider({
                    id: selectedOrder._id,
                    status: 'inProgress',
                });

                toast({
                    title: 'Thành công',
                    description: 'Đơn hàng đã được xác nhận và chuyển sang trạng thái đang vận chuyển',
                });
            } else {
                toast({
                    title: 'Thành công',
                    description: 'Đơn hàng đã được xác nhận và giao cho xe vận chuyển',
                });
            }

            fetchData();
            setIsDialogOpen(false);
        }
    };

    const handleUpdateStatus = async (order: any, newStatus: string, reason?: string) => {
        await requestUpdateStatusOrderFclProvider({
            id: order._id,
            status: newStatus,
            noteCancel: reason,
            type: order.detailOrder?.length > 0 ? 'lcl' : 'fcl',
        });
        if (newStatus === 'cancelled') {
            await requestCancelOrderFclProvider({
                id: order._id,
                noteCancel: reason,
            });
        }
        setTimeout(() => {
            fetchData();
        }, 100);
        toast({
            title: 'Cập nhật thành công',
            description: `Đơn hàng ${order._id} đã được chuyển sang trạng thái ${
                newStatus === 'completed' ? 'hoàn thành' : newStatus === 'cancelled' ? 'đã hủy' : 'đang xử lý'
            }`,
        });
    };

    const handleOpenCancelDialog = (item: any) => {
        setOrderToCancel(item);
        setCancelReason('');
        setIsCancelDialogOpen(true);
    };

    const handleCancelOrder = async () => {
        if (orderToCancel && cancelReason.trim()) {
            await handleUpdateStatus(orderToCancel, 'cancelled', cancelReason);
            setIsCancelDialogOpen(false);
            setOrderToCancel(null);
            setCancelReason('');
            // Refresh data after cancellation
            fetchData();
        } else {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng nhập lý do huỷ đơn',
                variant: 'destructive',
            });
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Quản lý đơn hàng</h1>
                <p className="text-muted-foreground">Theo dõi và quản lý các đơn vận chuyển</p>
            </div>

            <Tabs defaultValue="pending" className="space-y-5">
                <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="pending">Chờ xác nhận ({getOrdersByStatus('pending').length})</TabsTrigger>
                    <TabsTrigger value="pendingPayment">
                        Chờ thanh toán ({getOrdersByStatusPayment('pendingPayment').length})
                    </TabsTrigger>
                    <TabsTrigger value="inProgress">
                        Đang vận chuyển ({getOrdersByStatus('inProgress').length})
                    </TabsTrigger>
                    <TabsTrigger value="completed">Hoàn thành ({getOrdersByStatus('completed').length})</TabsTrigger>
                    <TabsTrigger value="cancelled">Đã hủy ({getOrdersByStatus('cancelled').length})</TabsTrigger>
                </TabsList>

                {['pending', 'pendingPayment', 'confirmed', 'inProgress', 'completed', 'cancelled'].map((status) => (
                    <TabsContent key={status} value={status}>
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    {status === 'pending' && 'Đơn hàng chờ xác nhận'}
                                    {status === 'pendingPayment' && 'Đơn hàng chờ thanh toán'}
                                    {status === 'confirmed' && 'Đơn hàng đã xác nhận'}
                                    {status === 'inProgress' && 'Đơn hàng đang vận chuyển'}
                                    {status === 'completed' && 'Đơn hàng đã hoàn thành'}
                                    {status === 'cancelled' && 'Đơn hàng đã hủy'}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {status === 'cancelled' ? (
                                        // Content for cancelled orders tab
                                        <div className="space-y-6">
                                            {/* FCL cancelled orders */}
                                            {getOrdersByStatus('cancelled').length > 0 && (
                                                <>
                                                    <h3 className="font-semibold text-lg border-b pb-2">
                                                        Đơn hàng FCL đã hủy
                                                    </h3>
                                                    <div className="space-y-4">
                                                        {getOrdersByStatus('cancelled').map((order: any) => (
                                                            <div
                                                                key={order._id}
                                                                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                                                            >
                                                                <div className="flex items-center justify-between mb-4">
                                                                    <div>
                                                                        <h3 className="font-semibold text-lg">
                                                                            {order._id}
                                                                        </h3>
                                                                        <p className="text-sm text-muted-foreground">
                                                                            {order.pickupAddress} →{' '}
                                                                            {order.dropoffAddress}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex items-center space-x-2">
                                                                        <Badge className="bg-red-100 text-red-800">
                                                                            Đã hủy
                                                                        </Badge>
                                                                    </div>
                                                                </div>
                                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                                    <div>
                                                                        <p className="text-muted-foreground">
                                                                            Loại đơn
                                                                        </p>
                                                                        <p className="font-medium">FCL</p>
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-muted-foreground">
                                                                            Container
                                                                        </p>
                                                                        <p className="font-medium">
                                                                            {order.containerType}
                                                                        </p>
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-muted-foreground">
                                                                            Ngày tạo
                                                                        </p>
                                                                        <p className="font-medium">
                                                                            {dayjs(order.createdAt).format(
                                                                                'DD/MM/YYYY',
                                                                            )}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <div className="mt-3">
                                                                    <p className="text-muted-foreground">Lý do huỷ</p>
                                                                    <p className="font-medium">
                                                                        {order.noteCancel || 'Không có lý do'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </>
                                            )}

                                            {/* LCL cancelled detail orders */}
                                            {getCancelledLclDetailOrders().length > 0 && (
                                                <>
                                                    <h3 className="font-semibold text-lg border-b pb-2 mt-6">
                                                        Đơn hàng LCL đã hủy
                                                    </h3>
                                                    <div className="space-y-4">
                                                        {getCancelledLclDetailOrders().map((detailOrder: any) => (
                                                            <div
                                                                key={detailOrder._id}
                                                                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                                                            >
                                                                <div className="flex items-center justify-between mb-4">
                                                                    <div>
                                                                        <h3 className="font-semibold text-lg">
                                                                            {detailOrder._id}{' '}
                                                                            <span className="text-sm font-normal text-muted-foreground">
                                                                                (Thuộc đơn {detailOrder.parentOrder._id}
                                                                                )
                                                                            </span>
                                                                        </h3>
                                                                        <p className="text-sm text-muted-foreground">
                                                                            {detailOrder.parentOrder.pickupAddress} →{' '}
                                                                            {detailOrder.parentOrder.dropoffAddress}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex items-center space-x-2">
                                                                        <Badge className="bg-red-100 text-red-800">
                                                                            Đã hủy
                                                                        </Badge>
                                                                    </div>
                                                                </div>
                                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                                    <div>
                                                                        <p className="text-muted-foreground">
                                                                            Loại đơn
                                                                        </p>
                                                                        <p className="font-medium">LCL</p>
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-muted-foreground">
                                                                            Loại hàng
                                                                        </p>
                                                                        <p className="font-medium">
                                                                            {detailOrder.goodType}
                                                                        </p>
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-muted-foreground">
                                                                            Ngày tạo
                                                                        </p>
                                                                        <p className="font-medium">
                                                                            {dayjs(
                                                                                detailOrder.parentOrder.createdAt,
                                                                            ).format('DD/MM/YYYY')}
                                                                        </p>
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-muted-foreground">
                                                                            Khách hàng
                                                                        </p>
                                                                        <p className="font-medium">
                                                                            {detailOrder.user?.fullName || 'N/A'}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <div className="mt-3">
                                                                    <p className="text-muted-foreground">Lý do huỷ</p>
                                                                    <p className="font-medium">
                                                                        {detailOrder.noteCancel || 'Không có lý do'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </>
                                            )}

                                            {getOrdersByStatus('cancelled').length === 0 &&
                                                getCancelledLclDetailOrders().length === 0 && (
                                                    <p className="text-center text-muted-foreground py-8">
                                                        Không có đơn hàng đã hủy
                                                    </p>
                                                )}
                                        </div>
                                    ) : (
                                        // Content for other tabs
                                        (status === 'pendingPayment'
                                            ? getOrdersByStatusPayment(status)
                                            : getOrdersByStatus(status)
                                        ).map((order: any) => (
                                            <div
                                                key={order._id}
                                                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                                            >
                                                <div className="flex items-center justify-between mb-4">
                                                    <div>
                                                        <h3 className="font-semibold text-lg">{order._id}</h3>
                                                        <p className="text-sm text-muted-foreground">
                                                            {order.pickupAddress} → {order.dropoffAddress}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        {getStatusBadge(order.status)}
                                                        <Button size="sm" onClick={() => handleViewOrder(order)}>
                                                            Xem chi tiết
                                                        </Button>
                                                        {order.status !== 'pending' &&
                                                            order.status !== 'completed' &&
                                                            order.status !== 'pendingPayment' &&
                                                            order.status !== 'confirmed' && (
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() =>
                                                                        handleUpdateStatus(order, 'completed')
                                                                    }
                                                                >
                                                                    Hoàn thành đơn
                                                                </Button>
                                                            )}
                                                        {order.status === 'confirmed' && (
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => handleUpdateStatus(order, 'inProgress')}
                                                            >
                                                                Bắt đầu vận chuyển
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                    <div>
                                                        <p className="text-muted-foreground">Container</p>
                                                        <p className="font-medium">{order.containerType}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-muted-foreground">Giá</p>
                                                        <p className="font-medium">
                                                            {order?.price?.toLocaleString()} VNĐ
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-muted-foreground">Ngày tạo</p>
                                                        <p className="font-medium">
                                                            {dayjs(order.createdAt).format('DD/MM/YYYY')}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                ))}
            </Tabs>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Chi tiết đơn hàng {selectedOrder?._id}</DialogTitle>
                    </DialogHeader>

                    {selectedOrder && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Thông tin đơn hàng</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Từ</p>
                                            <p className="font-medium">{selectedOrder.pickupAddress}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Đến</p>
                                            <p className="font-medium">{selectedOrder.dropoffAddress}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Loại container</p>
                                            <p className="font-medium">{selectedOrder.containerType}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Kích thước</p>
                                            <p className="font-medium">{selectedOrder.containerSize}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Giá</p>
                                            <p className="font-medium">{selectedOrder.price?.toLocaleString()} VNĐ</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Trạng thái</p>
                                            {getStatusBadge(selectedOrder.status)}
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Loại vận chuyển</p>
                                            <Badge>{selectedOrder.detailOrder?.length > 0 ? 'LCL' : 'FCL'}</Badge>
                                        </div>
                                        {selectedOrder.status === 'cancelled' && (
                                            <div>
                                                <p className="text-sm text-muted-foreground">Lý do huỷ</p>
                                                <p className="font-medium text-red-600">
                                                    {selectedOrder.noteCancel || 'Không có lý do'}
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Thông tin nhà vận chuyển</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Tên công ty</p>
                                            <p className="font-medium">{selectedOrder.transportProvider?.name}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Mã số thuế</p>
                                            <p className="font-medium">{selectedOrder.transportProvider?.taxCode}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Địa chỉ</p>
                                            <p className="font-medium">{selectedOrder.transportProvider?.address}</p>
                                        </div>
                                    </CardContent>
                                    {selectedOrder.vehicle && (
                                        <>
                                            <CardHeader>
                                                <CardTitle>Thông tin xe</CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-3">
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Biển số</p>
                                                    <p className="font-medium">{selectedOrder.vehicle?.plateNumber}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Tài xế</p>
                                                    <p className="font-medium">{selectedOrder.vehicle?.driverName}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">SĐT tài xế</p>
                                                    <p className="font-medium">{selectedOrder.vehicle?.driverPhone}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Loại xe</p>
                                                    <p className="font-medium">
                                                        {selectedOrder.vehicle?.containerType}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Vị trí hiện tại</p>
                                                    <p className="font-medium">
                                                        {selectedOrder.vehicle?.currentLocation}
                                                    </p>
                                                </div>
                                            </CardContent>
                                        </>
                                    )}

                                    {selectedOrder.user && (
                                        <>
                                            <CardHeader>
                                                <CardTitle>Thông tin khách hàng</CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-3">
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Tên khách hàng</p>
                                                    <p className="font-medium">{selectedOrder.user?.fullName}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Email</p>
                                                    <p className="font-medium">{selectedOrder.user?.email}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Số điện thoại</p>
                                                    <p className="font-medium">{selectedOrder.user?.phone}</p>
                                                </div>

                                                <div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Đánh giá từ người dùng
                                                    </p>
                                                    <div className="font-medium mt-1">
                                                        <StarRating rating={selectedOrder.previewOrder?.rating} />
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </>
                                    )}
                                </Card>
                            </div>

                            {selectedOrder.vehicle && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Thông tin xe</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="grid grid-cols-3 gap-4">
                                            <div>
                                                <p className="text-sm text-muted-foreground">Biển số</p>
                                                <p className="font-medium">{selectedOrder.vehicle.licensePlate}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Tài xế</p>
                                                <p className="font-medium">{selectedOrder.vehicle.driverName}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">SĐT tài xế</p>
                                                <p className="font-medium">{selectedOrder.vehicle.driverPhone}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {selectedOrder.detailOrder?.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Chi tiết đơn LCL</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {selectedOrder.detailOrder
                                                .filter((item) => item.status !== 'cancelled') // Filter out cancelled LCL orders
                                                .map((item: any, index: number) => (
                                                    <div key={item._id || index} className="border rounded-lg p-4">
                                                        <div className="border-b pb-4 mb-4">
                                                            <div className="flex items-center justify-between">
                                                                <h3 className="font-semibold mb-2">
                                                                    Thông tin người đặt
                                                                </h3>
                                                                {item.status !== 'completed' && (
                                                                    <Button
                                                                        variant="destructive"
                                                                        onClick={() => handleOpenCancelDialog(item)}
                                                                    >
                                                                        Huỷ đơn
                                                                    </Button>
                                                                )}
                                                            </div>
                                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                                <div>
                                                                    <p className="text-sm text-muted-foreground">
                                                                        Họ tên
                                                                    </p>
                                                                    <p className="font-medium">{item.user.fullName}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm text-muted-foreground">
                                                                        Email
                                                                    </p>
                                                                    <p className="font-medium">{item.user.email}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm text-muted-foreground">
                                                                        Số điện thoại
                                                                    </p>
                                                                    <p className="font-medium">
                                                                        {item.user.phone || 'N/A'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Loại hàng
                                                                </p>
                                                                <p className="font-medium">{item.goodType}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Kích thước GP
                                                                </p>
                                                                <p className="font-medium">{item.gpOrder}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Kích thước
                                                                </p>
                                                                <p className="font-medium">
                                                                    {item.length}x{item.width} cm
                                                                </p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Cân nặng
                                                                </p>
                                                                <p className="font-medium">{item.weight} kg</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">Giá</p>
                                                                <p className="font-medium">
                                                                    {item.price?.toLocaleString()} VNĐ
                                                                </p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Trạng thái
                                                                </p>
                                                                {getStatusBadge(item.status)}
                                                            </div>

                                                            <div>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Đánh giá từ người dùng
                                                                </p>
                                                                <div className="font-medium mt-1">
                                                                    <StarRating rating={item.previewOrder?.rating} />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}

                                            {selectedOrder.detailOrder.filter((item) => item.status !== 'cancelled')
                                                .length === 0 && (
                                                <p className="text-center text-muted-foreground py-8">
                                                    Không có đơn hàng nào
                                                </p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {selectedOrder.status === 'pending' &&
                                !selectedOrder.vehicle &&
                                !selectedOrder.detailOrder?.length && (
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between">
                                            <CardTitle>Chọn xe để thực hiện đơn hàng</CardTitle>
                                            {selectedOrder.status !== 'completed' && (
                                                <Button
                                                    variant="destructive"
                                                    onClick={() => handleOpenCancelDialog(selectedOrder)}
                                                >
                                                    Huỷ đơn
                                                </Button>
                                            )}
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                {vehicles.map((vehicle) => (
                                                    <div
                                                        key={vehicle._id}
                                                        className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                                                            selectedVehicle === vehicle._id
                                                                ? 'border-blue-500 bg-blue-50'
                                                                : 'hover:bg-gray-50'
                                                        }`}
                                                        onClick={() => setSelectedVehicle(vehicle._id)}
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <h4 className="font-medium">{vehicle.plateNumber}</h4>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {vehicle.driverName} - {vehicle.driverPhone}
                                                                </p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {vehicle.containerType} - Vị trí:{' '}
                                                                    {vehicle.currentLocation}
                                                                </p>
                                                            </div>
                                                            <input
                                                                type="radio"
                                                                checked={selectedVehicle === vehicle._id}
                                                                onChange={() => setSelectedVehicle(vehicle._id)}
                                                                className="w-4 h-4"
                                                            />
                                                        </div>
                                                    </div>
                                                ))}

                                                {vehicles.length === 0 && (
                                                    <p className="text-center text-muted-foreground py-4">
                                                        Không có xe phù hợp
                                                    </p>
                                                )}

                                                {selectedVehicle && (
                                                    <Button onClick={handleConfirmOrder} className="w-full">
                                                        Xác nhận đơn hàng
                                                    </Button>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                            {selectedOrder.detailOrder?.length > 0 &&
                                !selectedOrder.vehicle &&
                                selectedOrder.status !== 'completed' && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Chọn xe để thực hiện đơn LCL</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                {vehicles.map((vehicle) => (
                                                    <div
                                                        key={vehicle._id}
                                                        className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                                                            selectedVehicle === vehicle._id
                                                                ? 'border-blue-500 bg-blue-50'
                                                                : 'hover:bg-gray-50'
                                                        }`}
                                                        onClick={() => setSelectedVehicle(vehicle._id)}
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <h4 className="font-medium">{vehicle.plateNumber}</h4>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {vehicle.driverName} - {vehicle.driverPhone}
                                                                </p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {vehicle.containerType} - Vị trí:{' '}
                                                                    {vehicle.currentLocation}
                                                                </p>
                                                            </div>
                                                            <input
                                                                type="radio"
                                                                checked={selectedVehicle === vehicle._id}
                                                                onChange={() => setSelectedVehicle(vehicle._id)}
                                                                className="w-4 h-4"
                                                            />
                                                        </div>
                                                    </div>
                                                ))}

                                                {vehicles.length === 0 && (
                                                    <p className="text-center text-muted-foreground py-4">
                                                        Không có xe phù hợp
                                                    </p>
                                                )}

                                                {selectedVehicle && (
                                                    <Button onClick={handleConfirmOrder} className="w-full">
                                                        Xác nhận và chuyển sang vận chuyển
                                                    </Button>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                            {selectedOrder.status === 'inProgress' && (
                                <div className="flex justify-end space-x-2">
                                    <Button
                                        onClick={() => {
                                            handleUpdateStatus(selectedOrder, 'completed');
                                            setIsDialogOpen(false);
                                        }}
                                    >
                                        Đánh dấu hoàn thành
                                    </Button>
                                </div>
                            )}

                            {selectedOrder.detailOrder?.length > 0 &&
                                selectedOrder.vehicle &&
                                (selectedOrder.status === 'pending' ||
                                    selectedOrder.status === 'pendingPayment' ||
                                    selectedOrder.status === 'confirmed') && (
                                    <div className="flex justify-end space-x-2 mt-4">
                                        <Button
                                            onClick={() => {
                                                handleUpdateStatus(selectedOrder, 'inProgress');
                                                setIsDialogOpen(false);
                                            }}
                                            variant="default"
                                        >
                                            Chuyển sang đang vận chuyển
                                        </Button>
                                    </div>
                                )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Thêm dialog cho huỷ đơn */}
            <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Huỷ đơn hàng</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <p className="text-sm text-muted-foreground">
                            Vui lòng nhập lý do huỷ đơn hàng {orderToCancel?._id || ''}
                        </p>
                        <Textarea
                            placeholder="Nhập lý do huỷ đơn..."
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            className="min-h-[100px]"
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCancelDialogOpen(false)}>
                            Huỷ bỏ
                        </Button>
                        <Button variant="destructive" onClick={handleCancelOrder}>
                            Xác nhận huỷ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
