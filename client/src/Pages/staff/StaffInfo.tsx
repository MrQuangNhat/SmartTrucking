import StaffLayout from '@/components/staff/StaffLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requestUpdateUser } from '@/config/request';
import { useToast } from '@/hooks/use-toast';
import { useStore } from '@/hooks/useStore';
import { useEffect, useState } from 'react';

const StaffInfo = () => {
    const { toast } = useToast();
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        email: '',
        address: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await requestUpdateUser(formData);
        setTimeout(() => {
            window.location.reload();
        }, 1000);

        toast({
            title: 'Thành công',
            description: 'Thông tin cá nhân đã được cập nhật',
        });
    };

    const { dataUser } = useStore();

    useEffect(() => {
        if (dataUser) {
            setFormData({
                fullName: dataUser.fullName,
                phone: dataUser.phone,
                email: dataUser.email,
                address: dataUser.address || '',
            });
        }
    }, [dataUser]);

    return (
        <StaffLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Thông tin cá nhân</h1>
                    <p className="text-muted-foreground">Quản lý thông tin tài khoản nhân viên</p>
                </div>

                <Card className="max-w-2xl">
                    <CardHeader>
                        <CardTitle>Cập nhật thông tin</CardTitle>
                        <CardDescription>Cập nhật thông tin cá nhân và liên hệ của bạn</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="fullName">Họ và tên</Label>
                                    <Input
                                        id="fullName"
                                        placeholder="Nguyễn Văn A"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="employeeId">Mã nhân viên</Label>
                                    <Input id="employeeId" placeholder="NV001" value={dataUser._id} disabled />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Số điện thoại</Label>
                                    <Input
                                        id="phone"
                                        placeholder="0123456789"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="staff@company.com"
                                        value={formData.email}
                                        disabled
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address">Địa chỉ</Label>
                                    <Input
                                        id="address"
                                        placeholder="123 Đường ABC, Quận XYZ, TP.HCM"
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                                    Cập nhật thông tin
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </StaffLayout>
    );
};

export default StaffInfo;
