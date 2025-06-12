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
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useMemo, useEffect } from 'react';
import { Package, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { requestCreateOrderLclToFcl, requestGetAllOrderLcl } from '@/config/request';

import dayjs from 'dayjs';

const StaffUnprocessedOrders = () => {
    const { toast } = useToast();
    const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
    const [containerSize, setContainerSize] = useState<string>('');
    const [pickupAddress, setPickupAddress] = useState<string>('');
    const [dropoffAddress, setDropoffAddress] = useState<string>('');

    useEffect(() => {
        const firstSelected = lclOrders.find((order) => order._id === selectedOrders[0]);
        if (firstSelected) {
            setPickupAddress(firstSelected.pickupAddress);
            setDropoffAddress(firstSelected.dropoffAddress);
        }
    }, [selectedOrders]);

    // Mock data for LCL orders

    const containerSizes = {
        '20 GP': { volume: 20, maxWeight: 20000 },
        '25 GP': { volume: 25, maxWeight: 25000 },
        '30 GP': { volume: 30, maxWeight: 30000 },
        '35 GP': { volume: 35, maxWeight: 35000 },
        '40 GP': { volume: 40, maxWeight: 40000 },
        '45 GP': { volume: 45, maxWeight: 45000 },
        '50 GP': { volume: 50, maxWeight: 50000 },
    };

    const [lclOrders, setLclOrders] = useState([]);

    const fetchData = async () => {
        const res = await requestGetAllOrderLcl();
        setLclOrders(res.metadata);
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filter orders based on selection
    const filteredOrders = useMemo(() => {
        if (selectedOrders.length === 0) {
            return lclOrders;
        }

        const firstSelected = lclOrders.find((order) => order._id === selectedOrders[0]);
        if (!firstSelected) return lclOrders;

        return lclOrders.filter(
            (order) =>
                order.pickupAddress === firstSelected.pickupAddress &&
                order.dropoffAddress === firstSelected.dropoffAddress &&
                order.goodType === firstSelected.goodType,
        );
    }, [selectedOrders, lclOrders]);

    const handleOrderSelection = (orderId: string, checked: boolean) => {
        if (checked) {
            setSelectedOrders([...selectedOrders, orderId]);
        } else {
            setSelectedOrders(selectedOrders.filter((id) => id !== orderId));
        }
    };

    const isOrderSelectable = (orderId: string) => {
        if (selectedOrders.length === 0) return true;
        return filteredOrders.some((order) => order._id === orderId);
    };

    const getSelectedOrdersInfo = () => {
        const selected = lclOrders.filter((order) => selectedOrders.includes(order._id));
        const totalVolume = selected.reduce((sum, order) => sum + order.gpOrder, 0);
        const totalWeight = selected.reduce((sum, order) => sum + order.weight, 0);
        return { selected, totalVolume, totalWeight };
    };

    const checkContainerCapacity = () => {
        if (!containerSize) return { volumeOk: false, weightOk: false };
        const { totalVolume, totalWeight } = getSelectedOrdersInfo();
        const capacity = containerSizes[containerSize as keyof typeof containerSizes];

        return {
            volumeOk: totalVolume <= capacity.volume,
            weightOk: totalWeight <= capacity.maxWeight,
        };
    };

    const handleGroupOrders = async () => {
        const { volumeOk, weightOk } = checkContainerCapacity();
        console.log(lclOrders.find((order) => order._id === selectedOrders[0]));

        if (!volumeOk || !weightOk) {
            toast({
                title: 'Cảnh báo',
                description:
                    'Container không đủ chứa các đơn đã chọn. Vui lòng chọn container lớn hơn hoặc bỏ bớt đơn.',
                variant: 'destructive',
            });
            return;
        }

        const firstSelected = lclOrders.find((order) => order._id === selectedOrders[0]);
        const data = {
            detailOrder: selectedOrders.map((order) => ({
                orderId: order,
            })),
            containerType: firstSelected.goodType,
            containerSize,
            pickupAddress,
            dropoffAddress,
        };

        await requestCreateOrderLclToFcl(data);
        await fetchData();
        toast({
            title: 'Thành công',
            description: `Đã ghép ${selectedOrders.length} đơn LCL thành đơn FCL thành công!`,
        });

        // Reset selection
        setSelectedOrders([]);
        setContainerSize('');
    };

    return (
        <StaffLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Đơn LCL chờ xử lý</h1>
                        <p className="text-muted-foreground">Ghép các đơn LCL cùng tuyến và loại hàng thành đơn FCL</p>
                    </div>

                    <Dialog>
                        <DialogTrigger asChild>
                            <Button
                                className="bg-purple-600 hover:bg-purple-700"
                                disabled={selectedOrders.length === 0}
                            >
                                <Package className="w-4 h-4 mr-2" />
                                Ghép đơn ({selectedOrders.length})
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl">
                            <DialogHeader>
                                <DialogTitle>Ghép đơn LCL thành FCL</DialogTitle>
                                <DialogDescription>
                                    Xem lại thông tin các đơn và chọn container phù hợp
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg">Thông tin tổng hợp</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-2">
                                                <div className="flex justify-between">
                                                    <span>Số đơn:</span>
                                                    <span className="font-semibold">{selectedOrders.length}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Tổng thể tích:</span>
                                                    <span className="font-semibold">
                                                        {getSelectedOrdersInfo().totalVolume.toFixed(2)} m³
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Tổng trọng lượng:</span>
                                                    <span className="font-semibold">
                                                        {getSelectedOrdersInfo().totalWeight} kg
                                                    </span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg">Chọn container</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                <Select value={containerSize} onValueChange={setContainerSize}>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Chọn kích thước container" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="20 GP">20 GP (20m³, 20 tấn)</SelectItem>
                                                        <SelectItem value="25 GP">25 GP (25m³, 25 tấn)</SelectItem>
                                                        <SelectItem value="30 GP">30 GP (30m³, 30 tấn)</SelectItem>
                                                        <SelectItem value="35 GP">35 GP (35m³, 35 tấn)</SelectItem>
                                                        <SelectItem value="40 GP">40 GP (40m³, 40 tấn)</SelectItem>
                                                        <SelectItem value="45 GP">45 GP (45m³, 45 tấn)</SelectItem>
                                                        <SelectItem value="50 GP">50 GP (50m³, 50 tấn)</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                {containerSize && (
                                                    <div className="space-y-2">
                                                        <div className="flex items-center space-x-2">
                                                            <Badge
                                                                variant={
                                                                    checkContainerCapacity().volumeOk
                                                                        ? 'default'
                                                                        : 'destructive'
                                                                }
                                                            >
                                                                Thể tích:{' '}
                                                                {checkContainerCapacity().volumeOk ? 'OK' : 'Vượt quá'}
                                                            </Badge>
                                                            <Badge
                                                                variant={
                                                                    checkContainerCapacity().weightOk
                                                                        ? 'default'
                                                                        : 'destructive'
                                                                }
                                                            >
                                                                Trọng lượng:{' '}
                                                                {checkContainerCapacity().weightOk ? 'OK' : 'Vượt quá'}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                <div className="flex justify-end space-x-2">
                                    <Button variant="outline" onClick={() => setSelectedOrders([])}>
                                        Hủy
                                    </Button>
                                    <Button onClick={handleGroupOrders} className="bg-purple-600 hover:bg-purple-700">
                                        Xác nhận ghép đơn
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Danh sách đơn LCL chờ xử lý</CardTitle>
                        <CardDescription>
                            Chọn các đơn có cùng tuyến và loại container để ghép thành đơn FCL
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-12">Chọn</TableHead>
                                    <TableHead>Mã đơn</TableHead>
                                    <TableHead>Tuyến đường</TableHead>
                                    <TableHead>Loại container</TableHead>
                                    <TableHead>Khách hàng</TableHead>
                                    <TableHead>Kích thước (L×W×H)</TableHead>
                                    <TableHead>Thể tích</TableHead>
                                    <TableHead>Trọng lượng</TableHead>
                                    <TableHead>Ngày tạo</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {lclOrders.map((order) => {
                                    const isSelectable = isOrderSelectable(order._id);
                                    return (
                                        <TableRow key={order._id} className={!isSelectable ? 'opacity-50' : ''}>
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedOrders.includes(order._id)}
                                                    onCheckedChange={(checked) =>
                                                        handleOrderSelection(order._id, checked as boolean)
                                                    }
                                                    disabled={!isSelectable}
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium">{order._id}</TableCell>
                                            <TableCell>
                                                {order.pickupAddress} → {order.dropoffAddress}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{order.goodType}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">{order.user.fullName}</div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {order.user.phone}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {order.length}×{order.width}×{order.weight}m
                                            </TableCell>
                                            <TableCell>{order.gpOrder}m³</TableCell>
                                            <TableCell>{order.weight}kg</TableCell>
                                            <TableCell>{dayjs(order.createdAt).format('DD/MM/YYYY')}</TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </StaffLayout>
    );
};

export default StaffUnprocessedOrders;
