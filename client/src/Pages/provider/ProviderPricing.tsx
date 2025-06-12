import { useEffect, useState } from 'react';
import ProviderLayout from '@/components/provider/ProviderLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Trash, Edit } from 'lucide-react';
import {
    requestCreateProviderRoutePrices,
    requestDeleteProviderRoutePrices,
    requestGetProviderRoutePrices,
    requestUpdateProviderRoutePrices,
} from '@/config/request';
import { useStore } from '@/hooks/useStore';
import dayjs from 'dayjs';

const containerTypes = [
    { value: 'dry', label: 'Hàng khô' },
    { value: 'refrigerated', label: 'Hàng lạnh' },
    { value: 'hazardous', label: 'Hàng dễ vỡ' },
];

export default function ProviderPricing() {
    const { toast } = useToast();
    const [prices, setPrices] = useState([]);
    const [formData, setFormData] = useState({
        from: '',
        to: '',
        containerType: '',
        containerSize: '',
        price: '',
    });
    const [editingId, setEditingId] = useState<string | null>(null);

    const fetchData = async () => {
        const res = await requestGetProviderRoutePrices();
        setPrices(res.metadata);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const { dataCity } = useStore();

    const handleContainerTypeChange = (value: string) => {
        setFormData({
            ...formData,
            containerType: value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.from || !formData.to || !formData.containerType || !formData.price) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng điền đầy đủ thông tin',
                variant: 'destructive',
            });
            return;
        }

        if (editingId) {
            await requestUpdateProviderRoutePrices({
                ...formData,
                id: editingId,
            });
            await fetchData();

            toast({
                title: 'Thành công',
                description: 'Giá đã được cập nhật',
            });
            setEditingId(null);
        } else {
            // Add new price
            await requestCreateProviderRoutePrices(formData);
            await fetchData();
            toast({
                title: 'Thành công',
                description: 'Giá mới đã được thêm',
            });
        }

        setFormData({
            from: '',
            to: '',
            containerType: '',
            containerSize: '',
            price: '',
        });
    };

    const handleEdit = (price: any) => {
        setFormData({
            from: price.fromLocation,
            to: price.toLocation,
            containerType: price.containerType,
            containerSize: price.containerSize,
            price: price.price.toString(),
        });
        setEditingId(price._id);
    };

    const handleDelete = async (id: string) => {
        await requestDeleteProviderRoutePrices({ id });
        await fetchData();
        toast({
            title: 'Thành công',
            description: 'Giá đã được xóa',
        });
    };

    const handleCancel = () => {
        setFormData({
            from: '',
            to: '',
            containerType: '',
            containerSize: '',
            price: '',
        });
        setEditingId(null);
    };

    return (
        <ProviderLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Cập nhật giá</h1>
                    <p className="text-muted-foreground">Quản lý bảng giá vận chuyển container</p>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Form */}
                    <Card>
                        <CardHeader>
                            <CardTitle>{editingId ? 'Chỉnh sửa giá' : 'Thêm giá mới'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="from">Từ *</Label>
                                        <Select
                                            value={formData.from}
                                            onValueChange={(value) => setFormData({ ...formData, from: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Chọn điểm đi" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {dataCity.map((location: any) => (
                                                    <SelectItem key={location._id} value={location.name}>
                                                        {location.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="to">Đến *</Label>
                                        <Select
                                            value={formData.to}
                                            onValueChange={(value) => setFormData({ ...formData, to: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Chọn điểm đến" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {dataCity.map((location: any) => (
                                                    <SelectItem key={location._id} value={location.name}>
                                                        {location.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="containerType">Loại container *</Label>
                                        <Select
                                            value={formData.containerType}
                                            onValueChange={handleContainerTypeChange}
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

                                    <div className="space-y-2">
                                        <Label htmlFor="containerSize">Kích thước (feet)</Label>
                                        <Input
                                            id="containerSize"
                                            value={formData.containerSize}
                                            // readOnly
                                            className="bg-gray-50"
                                            onChange={(e) =>
                                                setFormData({ ...formData, containerSize: e.target.value })
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="price">Giá (VNĐ) *</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        placeholder="Nhập giá vận chuyển"
                                        required
                                    />
                                </div>

                                <div className="flex gap-4">
                                    <Button type="submit">{editingId ? 'Cập nhật' : 'Thêm giá'}</Button>
                                    {editingId && (
                                        <Button type="button" variant="outline" onClick={handleCancel}>
                                            Hủy
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Price List */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Bảng giá hiện tại ({prices.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4 max-h-[600px] overflow-y-auto">
                                {prices.map((price) => (
                                    <div
                                        key={price.id}
                                        className="border rounded-lg p-4 hover:shadow-sm transition-shadow"
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <div>
                                                <h4 className="font-medium">
                                                    {price.fromLocation} → {price.toLocation}
                                                </h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {price.containerType} ({price.containerSize} feet)
                                                </p>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <Button size="sm" variant="outline" onClick={() => handleEdit(price)}>
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleDelete(price._id)}
                                                >
                                                    <Trash className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-muted-foreground">Giá:</span>
                                                <span className="font-medium text-lg">
                                                    {price.price.toLocaleString()} VNĐ
                                                </span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-muted-foreground">Cập nhật:</span>
                                                <span>{dayjs(price.updatedAt).format('DD/MM/YYYY')}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {prices.length === 0 && (
                                    <p className="text-center text-muted-foreground py-8">
                                        Chưa có giá nào được thiết lập
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </ProviderLayout>
    );
}
