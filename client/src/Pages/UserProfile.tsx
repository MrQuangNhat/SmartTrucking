import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Loader2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { requestUpdateUser } from '@/config/request';

function UserProfile() {
    const { dataUser, fetchAuth } = useStore();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        fullName: dataUser?.fullName || '',
        email: dataUser?.email || '',
        phone: dataUser?.phone || '',
        address: dataUser?.address || '',
    });

    useEffect(() => {
        setFormData({
            fullName: dataUser?.fullName || '',
            email: dataUser?.email || '',
            phone: dataUser?.phone || '',
            address: dataUser?.address || '',
        });
    }, [dataUser]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await requestUpdateUser(formData);
            toast.success('Thông tin đã được cập nhật');
            fetchAuth();
        } catch (error) {
            toast.error('Có lỗi xảy ra khi cập nhật thông tin');
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);
        formData.append('fullName', dataUser?.fullName);
        formData.append('email', dataUser?.email);
        formData.append('phone', dataUser?.phone);
        formData.append('address', dataUser?.address);

        setIsLoading(true);
        try {
            await requestUpdateUser(formData);
            toast.success('Ảnh đại diện đã được cập nhật');
            fetchAuth();
        } catch (error) {
            toast.error('Có lỗi xảy ra khi cập nhật ảnh đại diện');
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <div className="container mx-auto py-8 px-4">
                <h1 className="text-3xl font-bold mb-8">Thông tin tài khoản</h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Card className="col-span-1">
                        <CardHeader>
                            <CardTitle>Ảnh đại diện</CardTitle>
                            <CardDescription>Cập nhật ảnh đại diện của bạn</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center">
                            <div className="relative mb-6">
                                <Avatar className="h-32 w-32">
                                    <AvatarImage
                                        src={`http://localhost:3000/uploads/avatars/${dataUser?.avatar}`}
                                        alt={dataUser?.fullName}
                                    />
                                    <AvatarFallback className="text-2xl">
                                        {dataUser?.fullName?.charAt(0)}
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
                                        disabled={isLoading}
                                    />
                                </label>
                            </div>
                            <div className="text-center">
                                <h3 className="font-medium text-lg">{dataUser?.fullName}</h3>
                                <p className="text-muted-foreground">{dataUser?.role}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="col-span-1 md:col-span-2">
                        <CardHeader>
                            <CardTitle>Thông tin cá nhân</CardTitle>
                            <CardDescription>Cập nhật thông tin cá nhân của bạn</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="fullName">Họ và tên</Label>
                                        <Input
                                            id="fullName"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            placeholder="Nhập họ và tên"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            placeholder="Nhập email"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Số điện thoại</Label>
                                        <Input
                                            id="phone"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            placeholder="Nhập số điện thoại"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="address">Địa chỉ</Label>
                                        <Input
                                            id="address"
                                            name="address"
                                            value={formData.address || ''}
                                            onChange={handleInputChange}
                                            placeholder="Nhập địa chỉ"
                                        />
                                    </div>
                                </div>

                                <Button type="submit" className="w-full md:w-auto mt-6" disabled={isLoading}>
                                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Cập nhật thông tin
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

export default UserProfile;
