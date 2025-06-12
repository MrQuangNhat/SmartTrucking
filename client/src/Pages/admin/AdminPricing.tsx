import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2 } from 'lucide-react';
import {
    requestCreateAdminRoutePrices,
    requestCreateProviderRoutePrices,
    requestDeleteAdminRoutePrices,
    requestGetAdminRoutePrices,
    requestUpdateAdminRoutePrices,
    requestUpdateProviderRoutePrices,
} from '@/config/request';

import dayjs from 'dayjs';

interface PriceItem {
    id: string;
    containerType: string;
    containerSize: string;
    baseFee: number;
    ratePerKm: number;
    createdAt: string;
    updatedAt: string;
    _id: string;
}

const AdminPricing = () => {
    const [selectedPrice, setSelectedPrice] = useState<PriceItem | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

    const [priceList, setPriceList] = useState<PriceItem[]>([]);

    const fetchData = async () => {
        const res = await requestGetAdminRoutePrices();
        setPriceList(res.metadata);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const [formData, setFormData] = useState({
        containerType: '',
        containerSize: '',
        baseFee: 0,
        ratePerKm: 0,
        _id: '',
    });

    const containerTypes = [
        {
            label: 'Hàng khô',
            value: 'dry',
        },
        {
            label: 'Hàng lạnh',
            value: 'refrigerated',
        },
        {
            label: 'Hàng dễ vỡ',
            value: 'hazardous',
        },
    ];

    const containerSizes = [
        {
            lable: '20 GP',
            value: '20',
        },
        {
            lable: '25 GP',
            value: '25',
        },
        {
            lable: '30 GP',
            value: '30',
        },
        {
            lable: '35 GP',
            value: '35',
        },
        {
            lable: '40 GP',
            value: '40GP',
        },
        {
            lable: '45 GP',
            value: '45',
        },
        {
            lable: '50 GP',
            value: '50',
        },
    ];

    const handleEditPrice = (price: PriceItem) => {
        setSelectedPrice(price);
        setFormData({
            containerType: price.containerType,
            containerSize: price.containerSize,
            baseFee: price.baseFee,
            ratePerKm: price.ratePerKm,
            _id: price._id,
        });
        setIsEditDialogOpen(true);
    };

    const handleAddPrice = () => {
        setFormData({
            containerType: '',
            containerSize: '',
            baseFee: 0,
            ratePerKm: 0,
            _id: '',
        });

        setIsAddDialogOpen(true);
    };

    const handleSavePrice = async () => {
        if (selectedPrice) {
            await requestUpdateAdminRoutePrices({
                id: selectedPrice._id,
                containerType: formData.containerType,
                containerSize: formData.containerSize,
                baseFee: formData.baseFee,
                ratePerKm: formData.ratePerKm,
            });
            setIsEditDialogOpen(false);
        } else {
            await requestCreateAdminRoutePrices(formData);
            await fetchData();
            setIsAddDialogOpen(false);
        }
        setSelectedPrice(null);
    };

    const handleDeletePrice = async (priceId: string) => {
        if (confirm('Bạn có chắc chắn muốn xóa mục giá này?')) {
            await requestDeleteAdminRoutePrices({
                id: priceId,
            });
            await fetchData();
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(amount);
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Bảng giá</h1>
                        <p className="text-muted-foreground">Quản lý giá cước vận chuyển container</p>
                    </div>
                    <Button onClick={handleAddPrice}>
                        <Plus className="w-4 h-4 mr-2" />
                        Thêm giá mới
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Danh sách bảng giá</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Loại container</TableHead>
                                    <TableHead>Kích thước</TableHead>
                                    <TableHead>Giá cơ bản</TableHead>
                                    <TableHead>Giá/km</TableHead>
                                    <TableHead>Ngày tạo</TableHead>
                                    <TableHead>Cập nhật cuối</TableHead>
                                    <TableHead>Thao tác</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {priceList.map((price) => (
                                    <TableRow key={price.id}>
                                        <TableCell className="font-medium">{price.containerType}</TableCell>
                                        <TableCell>{price.containerSize}</TableCell>
                                        <TableCell>{formatCurrency(price.baseFee)}</TableCell>
                                        <TableCell>{formatCurrency(price.ratePerKm)}</TableCell>
                                        <TableCell>{dayjs(price.createdAt).format('DD/MM/YYYY')}</TableCell>
                                        <TableCell>{dayjs(price.updatedAt).format('DD/MM/YYYY')}</TableCell>
                                        <TableCell>
                                            <div className="flex space-x-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleEditPrice(price)}
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleDeletePrice(price._id)}
                                                    className="text-red-600 hover:text-red-700"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Edit Price Dialog */}
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Chỉnh sửa giá</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="edit-container-type">Loại container</Label>
                                <Select
                                    value={formData.containerType}
                                    onValueChange={(value) => setFormData({ ...formData, containerType: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Chọn loại container" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {containerTypes.map((type) => (
                                            <SelectItem key={type.value} value={type.value}>
                                                {type.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="edit-container-size">Kích thước</Label>
                                <Select
                                    value={formData.containerSize}
                                    onValueChange={(value) => setFormData({ ...formData, containerSize: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Chọn kích thước" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {containerSizes.map((size) => (
                                            <SelectItem key={size.value} value={size.value}>
                                                {size.lable}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="edit-base-price">Giá cơ bản (VNĐ)</Label>
                                <Input
                                    id="edit-base-price"
                                    type="number"
                                    value={formData.baseFee}
                                    onChange={(e) => setFormData({ ...formData, baseFee: Number(e.target.value) })}
                                />
                            </div>
                            <div>
                                <Label htmlFor="edit-rate-price">Giá mỗi km (VNĐ)</Label>
                                <Input
                                    id="edit-rate-price"
                                    type="number"
                                    value={formData.ratePerKm}
                                    onChange={(e) => setFormData({ ...formData, ratePerKm: Number(e.target.value) })}
                                />
                            </div>
                            <div className="flex justify-end space-x-2">
                                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                                    Hủy
                                </Button>
                                <Button onClick={handleSavePrice}>Lưu thay đổi</Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Add Price Dialog */}
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Thêm giá mới</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="add-container-type">Loại container *</Label>
                                <Select
                                    value={formData.containerType}
                                    onValueChange={(value) => setFormData({ ...formData, containerType: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Chọn loại container" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {containerTypes.map((type) => (
                                            <SelectItem key={type.value} value={type.value}>
                                                {type.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="add-container-size">Kích thước *</Label>
                                <Select
                                    value={formData.containerSize}
                                    onValueChange={(value) => setFormData({ ...formData, containerSize: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Chọn kích thước" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {containerSizes.map((size) => (
                                            <SelectItem key={size.value} value={size.value}>
                                                {size.lable}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="add-base-price">Giá cơ bản (VNĐ) *</Label>
                                <Input
                                    id="add-base-price"
                                    type="number"
                                    value={formData.baseFee}
                                    onChange={(e) => setFormData({ ...formData, baseFee: Number(e.target.value) })}
                                />
                            </div>
                            <div>
                                <Label htmlFor="add-rate-price">Giá mỗi km (VNĐ) *</Label>
                                <Input
                                    id="add-rate-price"
                                    type="number"
                                    value={formData.ratePerKm}
                                    onChange={(e) => setFormData({ ...formData, ratePerKm: Number(e.target.value) })}
                                />
                            </div>
                            <div className="flex justify-end space-x-2">
                                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                                    Hủy
                                </Button>
                                <Button onClick={handleSavePrice}>Thêm giá</Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
};

export default AdminPricing;
