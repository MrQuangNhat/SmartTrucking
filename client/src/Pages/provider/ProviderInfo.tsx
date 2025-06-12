import { useEffect, useState } from 'react';
import ProviderLayout from '@/components/provider/ProviderLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { requestGetTransportProviderByIdUser, requestUpdateTransportProvider } from '@/config/request';

export default function ProviderInfo() {
    const { toast } = useToast();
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
        const res = await requestUpdateTransportProvider({ ...formData, id: formData.id });
        console.log(res);

        toast({
            title: 'Thành công',
            description: 'Thông tin đã được cập nhật',
        });
    };

    return (
        <ProviderLayout>
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-foreground">Thông tin đơn vị</h1>
                    <p className="text-muted-foreground">Quản lý thông tin công ty và cá nhân</p>
                </div>

                <Card>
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
                                <Button type="submit">Cập nhật thông tin</Button>
                                <Button type="button" variant="outline">
                                    Hủy
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </ProviderLayout>
    );
}
