import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MapPin, Calendar, Package, Truck, Star, QrCode, CreditCard, User, Mail, Phone } from 'lucide-react';

import dayjs from 'dayjs';
import { requestCreatePreviewOrder, requestPaymentsShipmentRequest } from '@/config/request';
import { toast } from 'sonner';

interface OrderDetailModalProps {
    order: any;
    isOpen: boolean;
    onClose: () => void;
    fetchData: () => void;
}

const OrderDetailModal = ({ order, isOpen, onClose, fetchData }: OrderDetailModalProps) => {
    console.log(order);

    const [rating, setRating] = useState(order?.rating || 0);

    if (!order) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100 text-green-800';
            case 'inProgress':
                return 'bg-blue-100 text-blue-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'cancelled':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'completed':
                return 'Đã hoàn thành';
            case 'inProgress':
                return 'Đang vận chuyển';
            case 'pending':
                return 'Chờ thanh toán';
            case 'cancelled':
                return 'Đã huỷ';
            default:
                return status;
        }
    };

    const handleRatingClick = (star: number) => {
        setRating(star);
    };

    const handlePaymentClick = async (orderId: string) => {
        try {
            const res = await requestPaymentsShipmentRequest({
                typePayment: 'momo',
                shipmentRequestId: orderId,
                typeOrder: order.type,
            });
            window.open(res.metadata, '_blank');
        } catch (error) {
            console.log(error);
        }
    };

    const handleCreatePreviewOrder = async (orderId: string) => {
        try {
            console.log(order);

            const res = await requestCreatePreviewOrder({
                orderId,
                rating,
                transportProviderId: order.transportProvider,
            });
            toast.success('Gửi đánh giá thành công');
            await fetchData();
            onClose();
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl">Chi tiết đơn hàng</DialogTitle>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Order Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <span>Thông tin đơn hàng</span>
                                <Badge className={getStatusColor(order.status)}>{getStatusText(order.status)}</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-muted-foreground">Mã đơn hàng:</span>
                                    <p className="font-medium">{order._id}</p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Ngày tạo:</span>
                                    <p className="font-medium">
                                        {dayjs(order.createdAt || order.createdDate).format('DD/MM/YYYY')}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Loại đơn hàng:</span>
                                    <p className="font-medium">
                                        {order.type === 'fcl' ? 'Nguyên container (FCL)' : 'Lẻ container (LCL)'}
                                    </p>
                                </div>
                            </div>

                            {/* Customer Information */}
                            <Separator />
                            <div>
                                <h3 className="font-medium flex items-center mb-2">
                                    <User className="h-4 w-4 mr-2" />
                                    Thông tin khách hàng
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center">
                                        <span className="text-muted-foreground mr-2">Tên:</span>
                                        <p>{order.user?.fullName || 'Không xác định'}</p>
                                    </div>
                                    <div className="flex items-center">
                                        <Phone className="h-4 w-4 mr-1 text-muted-foreground" />
                                        <p>
                                            {order.customer?.phone ||
                                                order.user?.phone ||
                                                order.phoneNumber ||
                                                'Không có'}
                                        </p>
                                    </div>
                                    {(order.customer?.email || order.user?.email || order.email) && (
                                        <div className="flex items-center col-span-2">
                                            <Mail className="h-4 w-4 mr-1 text-muted-foreground" />
                                            <p>{order.customer?.email || order.user?.email || order.email}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <Separator />
                            {!order.transportProviderId ? (
                                <div>
                                    <span className="text-muted-foreground">Chưa có nhà vận tải</span>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center space-x-2">
                                        <MapPin className="h-5 w-5 text-muted-foreground" />
                                        <span className="text-lg">
                                            {order.pickupAddress} → {order.dropoffAddress}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <span className="text-muted-foreground">Container:</span>
                                            <p className="font-medium">
                                                {order.containerSize} -{' '}
                                                {order.type === 'fcl' ? order.containerType : order.goodType}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Nhà vận tải:</span>
                                            <p className="font-medium">{order.transportProvider?.name}</p>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <span className="text-muted-foreground">Giá cước:</span>
                                        <p className="text-2xl font-bold text-primary">
                                            {typeof order?.price === 'number'
                                                ? order.price.toLocaleString('vi-VN') + ' VNĐ'
                                                : 'Chưa có giá cước'}
                                        </p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Payment Info for pending payment orders */}
                    {(order.paymentStatus || order.paymentsStatus) === 'pending' &&
                        order.transportProviderId &&
                        order.status !== 'cancelled' && (
                            <Button onClick={() => handlePaymentClick(order._id)} className="w-full">
                                Thanh toán ngay
                            </Button>
                        )}

                    {/* Cancellation reason for cancelled orders */}
                    {order.status === 'cancelled' && (
                        <Card>
                            <CardContent className="py-3">
                                <div className="flex items-center text-red-500">
                                    <span className="font-medium">Lý do huỷ đơn:</span>
                                    <span className="ml-2">{order.noteCancel || 'Bạn đã huỷ đơn hàng'}</span>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Shipping Progress for in-transit orders */}
                    {order.status === 'inProgress' && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Truck className="h-5 w-5" />
                                    <span>Tiến độ vận chuyển</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                        <span>Đã nhận hàng tại {order.from}</span>
                                        <span className="text-sm text-muted-foreground ml-auto">15/01/2024</span>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                        <span>Đang vận chuyển</span>
                                        <span className="text-sm text-muted-foreground ml-auto">16/01/2024</span>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                                        <span className="text-muted-foreground">Dự kiến giao hàng tại {order.to}</span>
                                        <span className="text-sm text-muted-foreground ml-auto">
                                            {order.deliveryDate}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Show existing rating if available */}
                    {order.status === 'completed' && order.previewOrder && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Star className="h-5 w-5" />
                                    <span>Đánh giá dịch vụ</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-2">
                                    <span>Đánh giá:</span>
                                    <div className="flex space-x-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                className={`h-6 w-6 ${
                                                    star <= (order.rating || order.previewOrder.rating)
                                                        ? 'text-yellow-400 fill-yellow-400'
                                                        : 'text-gray-300'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                                {order.previewOrder.comment && (
                                    <div className="p-3 bg-muted rounded-md">
                                        <p className="text-sm font-medium mb-1">Nhận xét:</p>
                                        <p className="text-sm">{order.previewOrder.comment}</p>
                                    </div>
                                )}
                                <div className="text-sm text-muted-foreground">
                                    <p>Đã giao hàng thành công vào {dayjs(order.updatedAt).format('DD/MM/YYYY')}</p>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Rating form for completed orders without ratings */}
                    {order.status === 'completed' && !order.previewOrder && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Star className="h-5 w-5" />
                                    <span>Đánh giá dịch vụ</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-2">
                                    <span>Đánh giá:</span>
                                    <div className="flex space-x-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                className={`h-6 w-6 cursor-pointer ${
                                                    star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                                                }`}
                                                onClick={() => handleRatingClick(star)}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    <p>Đã giao hàng thành công vào {dayjs(order.updatedAt).format('DD/MM/YYYY')}</p>
                                </div>
                                {rating > 0 && (
                                    <Button onClick={() => handleCreatePreviewOrder(order._id)} className="w-full">
                                        Gửi đánh giá
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    <div className="flex justify-end">
                        <Button variant="outline" onClick={onClose}>
                            Đóng
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default OrderDetailModal;
