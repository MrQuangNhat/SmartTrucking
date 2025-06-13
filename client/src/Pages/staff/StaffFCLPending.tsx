import StaffLayout from '@/components/staff/StaffLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useEffect, useState } from 'react';
import { Truck, Package, DollarSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
    requestCreateOrderLclToFcl,
    requestFindOneShipmentRequest,
    requestFindTransportInOrder,
    requestGetAllOrderFCL,
    requestUpdateProviderInOrderFCLNew,
} from '@/config/request';
import dayjs from 'dayjs';

const StaffFCLPending = () => {
    const { toast } = useToast();
    const [selectedFCLOrder, setSelectedFCLOrder] = useState<string | null>(null);
    const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
    const [orderPrices, setOrderPrices] = useState<{ [key: string]: number }>({});
    const [totalPrice, setTotalPrice] = useState<number>(0);

    const [fclOrders, setFclOrders] = useState([]);

    const fetchData = async () => {
        const res = await requestGetAllOrderFCL();
        setFclOrders(res.metadata);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const [transportProviders, setTransportProviders] = useState([]);

    useEffect(() => {
        const getTransportProvider = async () => {
            const res2 = await requestFindOneShipmentRequest({
                id: selectedFCLOrder,
            });
            const data = {
                pickupAddress: res2.metadata.pickupAddress,
                dropoffAddress: res2.metadata.dropoffAddress,
                containerType: res2.metadata.containerType,
                containerSize: res2.metadata.containerSize,
            };
            const res = await requestFindTransportInOrder(data);
            setTransportProviders(res.metadata);
        };

        getTransportProvider();
    }, [selectedFCLOrder]);

    const selectedFCLData = fclOrders.find((order) => order._id === selectedFCLOrder);

    const handlePriceChange = (orderId: string, price: number) => {
        setOrderPrices((prev) => ({ ...prev, [orderId]: price }));
    };

    const handleConfirmOrder = async () => {
        if (!selectedProvider || !selectedFCLData) return;

        const allPricesEntered = selectedFCLData.detailOrder.every(
            (order) => orderPrices[order._id] && orderPrices[order._id] > 0,
        );

        if (!allPricesEntered || totalPrice <= 0) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng nhập đầy đủ giá cho tất cả đơn hàng và tổng giá',
                variant: 'destructive',
            });
            return;
        }

        const data = {
            detailOrder: selectedFCLData?.detailOrder.map((order) => ({
                orderId: order._id,
                price: orderPrices[order._id],
            })),
            pickupAddress: selectedFCLData?.pickupAddress,
            dropoffAddress: selectedFCLData?.dropoffAddress,
            containerType: selectedFCLData?.containerType,
            containerSize: selectedFCLData?.containerSize,
            totalPrice,
            transportProvider: selectedProvider,
            id: selectedFCLOrder,
        };

        await requestUpdateProviderInOrderFCLNew(data);
        await fetchData();
        toast({
            title: 'Thành công',
            description: 'Đơn FCL đã được gửi thành công!',
        });

        // Reset states
        setSelectedFCLOrder(null);
        setSelectedProvider(null);
        setOrderPrices({});
        setTotalPrice(0);
    };

    return (
        <StaffLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Đơn FCL chờ xử lý</h1>
                    <p className="text-muted-foreground">Chọn đơn vị vận tải và xác định giá cho các đơn FCL đã ghép</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Danh sách đơn FCL chờ xử lý</CardTitle>
                        <CardDescription>
                            Các đơn FCL đã được ghép từ đơn LCL và cần chọn đơn vị vận tải
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Mã đơn FCL</TableHead>
                                    <TableHead>Tuyến đường</TableHead>
                                    <TableHead>Loại container</TableHead>
                                    <TableHead>Kích thước</TableHead>
                                    <TableHead>Số đơn LCL</TableHead>
                                    <TableHead>Ngày tạo</TableHead>
                                    <TableHead>Thao tác</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fclOrders.map((order) => (
                                    <TableRow key={order._id}>
                                        <TableCell className="font-medium">{order._id}</TableCell>
                                        <TableCell>
                                            {order.pickupAddress} → {order.dropoffAddress}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{order.containerType}</Badge>
                                        </TableCell>
                                        <TableCell>{order.containerSize}</TableCell>
                                        <TableCell>{order.detailOrder.length} đơn</TableCell>
                                        <TableCell>{dayjs(order.createdAt).format('DD/MM/YYYY')}</TableCell>
                                        <TableCell>
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Button
                                                        size="sm"
                                                        className="bg-purple-600 hover:bg-purple-700"
                                                        onClick={() => setSelectedFCLOrder(order._id)}
                                                    >
                                                        Xử lý
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                                                    <DialogHeader>
                                                        <DialogTitle>Xử lý đơn FCL: {order._id}</DialogTitle>
                                                        <DialogDescription>
                                                            Chọn đơn vị vận tải và nhập giá cho các đơn LCL
                                                        </DialogDescription>
                                                    </DialogHeader>

                                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                        {/* Left side - LCL Orders Details */}
                                                        <Card>
                                                            <CardHeader>
                                                                <CardTitle className="text-lg">
                                                                    Chi tiết đơn LCL
                                                                </CardTitle>
                                                            </CardHeader>
                                                            <CardContent>
                                                                {order.detailOrder.length > 0 ? (
                                                                    <div className="space-y-4">
                                                                        {order.detailOrder.map((lclOrder) => (
                                                                            <div
                                                                                key={lclOrder.idOrder}
                                                                                className="border rounded-lg p-4"
                                                                            >
                                                                                <div className="flex justify-between items-start mb-3">
                                                                                    <div>
                                                                                        <h4 className="font-medium">
                                                                                            {lclOrder.user.fullName}
                                                                                        </h4>
                                                                                        <p className="text-sm text-muted-foreground">
                                                                                            {lclOrder.user.phone}
                                                                                        </p>
                                                                                    </div>
                                                                                </div>
                                                                                <div className="grid grid-cols-2 gap-4 text-sm">
                                                                                    <div>
                                                                                        <span className="text-muted-foreground">
                                                                                            Thể tích:
                                                                                        </span>
                                                                                        <span className="ml-2 font-medium">
                                                                                            {lclOrder.gpOrder}m³
                                                                                        </span>
                                                                                    </div>
                                                                                    <div>
                                                                                        <span className="text-muted-foreground">
                                                                                            Trọng lượng:
                                                                                        </span>
                                                                                        <span className="ml-2 font-medium">
                                                                                            {lclOrder.weight}kg
                                                                                        </span>
                                                                                    </div>
                                                                                </div>
                                                                                <div className="mt-3">
                                                                                    <Label
                                                                                        htmlFor={`price-${lclOrder._id}`}
                                                                                    >
                                                                                        Giá đơn hàng (VNĐ)
                                                                                    </Label>
                                                                                    <Input
                                                                                        id={`price-${lclOrder.id}`}
                                                                                        type="number"
                                                                                        placeholder="Nhập giá..."
                                                                                        value={
                                                                                            orderPrices[lclOrder._id] ||
                                                                                            ''
                                                                                        }
                                                                                        onChange={(e) =>
                                                                                            handlePriceChange(
                                                                                                lclOrder._id,
                                                                                                Number(e.target.value),
                                                                                            )
                                                                                        }
                                                                                        className="mt-1"
                                                                                    />
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <div className="text-center text-muted-foreground">
                                                                        Đơn này vận chuyển bằng đơn FCL
                                                                    </div>
                                                                )}
                                                            </CardContent>
                                                        </Card>

                                                        {/* Right side - Provider Selection */}
                                                        <div className="space-y-6">
                                                            <Card>
                                                                <CardHeader>
                                                                    <CardTitle className="text-lg">
                                                                        Chọn đơn vị vận tải
                                                                    </CardTitle>
                                                                </CardHeader>
                                                                <CardContent>
                                                                    <div className="space-y-3">
                                                                        {transportProviders.map((provider) => (
                                                                            <div
                                                                                key={provider.provider._id}
                                                                                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                                                                                    selectedProvider === provider._id
                                                                                        ? 'border-purple-500 bg-purple-50'
                                                                                        : 'border-gray-200 hover:border-gray-300'
                                                                                }`}
                                                                                onClick={() =>
                                                                                    setSelectedProvider(
                                                                                        provider.provider._id,
                                                                                    )
                                                                                }
                                                                            >
                                                                                <div className="flex justify-between items-start">
                                                                                    <div>
                                                                                        <h4 className="font-medium">
                                                                                            {provider.provider.name}
                                                                                        </h4>
                                                                                        <div className="text-sm text-muted-foreground mt-1">
                                                                                            <span>
                                                                                                Rating:{' '}
                                                                                                {provider?.rating?.toFixed(
                                                                                                    1,
                                                                                                ) || 0}{' '}
                                                                                                ⭐
                                                                                            </span>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div className="text-right">
                                                                                        <div className="font-medium">
                                                                                            {provider?.price
                                                                                                ? provider?.price.toLocaleString()
                                                                                                : provider?.prices[0]?.price.toLocaleString()}
                                                                                            đ/km
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </CardContent>
                                                            </Card>

                                                            {selectedProvider && (
                                                                <Card>
                                                                    <CardHeader>
                                                                        <CardTitle className="text-lg">
                                                                            Giá tổng
                                                                        </CardTitle>
                                                                    </CardHeader>
                                                                    <CardContent>
                                                                        <div className="space-y-4">
                                                                            <div>
                                                                                <Label htmlFor="total-price">
                                                                                    Tổng giá đơn FCL (VNĐ)
                                                                                </Label>
                                                                                <Input
                                                                                    id="total-price"
                                                                                    type="number"
                                                                                    placeholder="Nhập tổng giá..."
                                                                                    value={totalPrice || ''}
                                                                                    onChange={(e) =>
                                                                                        setTotalPrice(
                                                                                            Number(e.target.value),
                                                                                        )
                                                                                    }
                                                                                    className="mt-1"
                                                                                />
                                                                            </div>
                                                                            <div className="pt-4 border-t">
                                                                                <Button
                                                                                    className="w-full bg-purple-600 hover:bg-purple-700"
                                                                                    onClick={handleConfirmOrder}
                                                                                >
                                                                                    <DollarSign className="w-4 h-4 mr-2" />
                                                                                    Xác nhận đơn hàng
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    </CardContent>
                                                                </Card>
                                                            )}
                                                        </div>
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </StaffLayout>
    );
};

export default StaffFCLPending;
