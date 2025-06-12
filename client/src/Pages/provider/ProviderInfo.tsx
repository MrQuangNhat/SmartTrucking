import { useEffect, useState } from 'react';
import ProviderLayout from '@/components/provider/ProviderLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { requestGetTransportProviderByIdUser, requestUpdateTransportProvider } from '@/config/request';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Loader2 } from 'lucide-react';

export default function ProviderInfo() {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        name: '',
        phone: '',
        email: '',
        taxCode: '',
        address: '',
        notes: '',
        driverIdentity: '',
        id: '',
        avatar: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetTransportProviderByIdUser();
            setFormData(res.metadata);
        };
        fetchData();
    }, []);

    const handleInputChange = (field: string, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formDataToSend = new FormData();
            formDataToSend.append('fullName', formData.fullName);
            formDataToSend.append('name', formData.name);
            formDataToSend.append('phone', formData.phone);
            formDataToSend.append('email', formData.email);
            formDataToSend.append('taxCode', formData.taxCode);
            formDataToSend.append('address', formData.address);
            formDataToSend.append('notes', formData.notes);
            formDataToSend.append('avatar', formData.avatar);
            formDataToSend.append('id', formData.id);
            const res = await requestUpdateTransportProvider(formDataToSend);
            toast({
                title: 'Thành công',
                description: 'Thông tin đã được cập nhật',
            });
        } catch (error) {
            toast({
                title: 'Lỗi',
                description: 'Không thể cập nhật thông tin',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formDataWithAvatar = new FormData();
        // Add all existing form data
        Object.keys(formData).forEach((key) => {
            formDataWithAvatar.append(key, formData[key as keyof typeof formData]);
        });
        formDataWithAvatar.append('avatar', file);

        setLoading(true);
        try {
            const res = await requestUpdateTransportProvider(formDataWithAvatar);
            console.log(res);

            // Refresh data
            const updatedData = await requestGetTransportProviderByIdUser();
            setFormData(updatedData.metadata);

            toast({
                title: 'Thành công',
                description: 'Ảnh đại diện đã được cập nhật',
            });
        } catch (error) {
            toast({
                title: 'Lỗi',
                description: 'Không thể cập nhật ảnh đại diện',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <ProviderLayout>
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-foreground">Thông tin đơn vị</h1>
                    <p className="text-muted-foreground">Quản lý thông tin công ty và cá nhân</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <Card className="col-span-1">
                        <CardHeader>
                            <CardTitle>Ảnh đại diện</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center">
                            <div className="relative mb-4">
                                <Avatar className="h-32 w-32">
                                    <AvatarImage
                                        src={
                                            formData.avatar
                                                ? `http://localhost:3000/uploads/avatars/${formData.avatar}`
                                                : undefined
                                        }
                                        alt={formData.fullName}
                                    />
                                    <AvatarFallback className="text-2xl">
                                        {formData.fullName?.charAt(0) || 'P'}
                                    </AvatarFallback>
                                </Avatar>
                                <label
                                    htmlFor="avatar-upload"
                                    className="absolute bottom-0 right-0 bg-primary text-primary-foreground p-2 rounded-full cursor-pointer"
                                >
                                    <Camera className="h-4 w-4" />
                                    <input
                                        id="avatar-upload"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleAvatarChange}
                                        disabled={loading}
                                    />
                                </label>
                            </div>
                            <div className="text-center">
                                <h3 className="font-medium">{formData.name}</h3>
                                <p className="text-sm text-muted-foreground">Đơn vị vận tải</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="col-span-1 md:col-span-2">
                        <CardHeader>
                            <CardTitle>Thông tin chi tiết</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="fullName">Họ và tên *</Label>
                                        <Input
                                            id="fullName"
                                            value={formData.fullName}
                                            onChange={(e) => handleInputChange('fullName', e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="name">Tên đơn vị vận tải *</Label>
                                        <Input
                                            id="name"
                                            value={formData.name}
                                            onChange={(e) => handleInputChange('name', e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Số điện thoại *</Label>
                                        <Input
                                            id="phone"
                                            value={formData.phone}
                                            onChange={(e) => handleInputChange('phone', e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => handleInputChange('email', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="taxCode">Mã số thuế *</Label>
                                        <Input
                                            id="taxCode"
                                            value={formData.taxCode}
                                            onChange={(e) => handleInputChange('taxCode', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address">Địa chỉ *</Label>
                                    <Textarea
                                        id="address"
                                        value={formData.address}
                                        onChange={(e) => handleInputChange('address', e.target.value)}
                                        rows={3}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="notes">Ghi chú</Label>
                                    <Textarea
                                        id="notes"
                                        value={formData.notes}
                                        onChange={(e) => handleInputChange('notes', e.target.value)}
                                        rows={3}
                                        placeholder="Thông tin bổ sung về đơn vị vận tải..."
                                    />
                                </div>

                                <div className="flex gap-4">
                                    <Button type="submit" disabled={loading}>
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Cập nhật thông tin
                                    </Button>
                                    <Button type="button" variant="outline">
                                        Hủy
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </ProviderLayout>
    );
}
