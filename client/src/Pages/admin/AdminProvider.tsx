import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { requestGetAllTransportProviders, requestGetTransportProviderAdmin } from '@/config/request';
import dayjs from 'dayjs';
import { MapPin, Phone, Mail, Truck } from 'lucide-react';

interface Provider {
    _id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    vehicles: any[];
    user: any;
}

function AdminProvider() {
    const [providers, setProviders] = useState<Provider[]>([]);

    const fetchData = async () => {
        const res = await requestGetTransportProviderAdmin();
        setProviders(res.metadata);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getStatusBadge = (status: string) => {
        const statusMap = {
            active: { label: 'Hoạt động', className: 'bg-green-100 text-green-800' },
            inactive: { label: 'Không hoạt động', className: 'bg-red-100 text-red-800' },
            pending: { label: 'Chờ duyệt', className: 'bg-yellow-100 text-yellow-800' },
        };
        const statusInfo = statusMap[status as keyof typeof statusMap] || { label: status, className: 'bg-gray-100' };
        return <Badge className={statusInfo.className}>{statusInfo.label}</Badge>;
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Quản Lý Nhà Vận Tải</h1>
                    <p className="text-muted-foreground">Theo dõi và quản lý các đơn vị vận tải trong hệ thống</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Danh sách nhà vận tải</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tên công ty</TableHead>
                                    <TableHead>Thông tin liên hệ</TableHead>
                                    <TableHead>Địa chỉ</TableHead>
                                    <TableHead>Số xe</TableHead>
                                    <TableHead>Trạng thái</TableHead>
                                    <TableHead>Ngày tham gia</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {providers.map((provider) => (
                                    <TableRow key={provider._id}>
                                        <TableCell className="font-medium">{provider.name}</TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <div className="flex items-center text-sm">
                                                    <Phone className="w-4 h-4 mr-2 text-muted-foreground" />
                                                    {provider.user.phone}
                                                </div>
                                                <div className="flex items-center text-sm">
                                                    <Mail className="w-4 h-4 mr-2 text-muted-foreground" />
                                                    {provider.user.email}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center text-sm">
                                                <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                                                {provider.user.address}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center text-sm">
                                                <Truck className="w-4 h-4 mr-2 text-muted-foreground" />
                                                {provider.vehicles?.length || 0} xe
                                            </div>
                                        </TableCell>
                                        <TableCell>{getStatusBadge(provider.status)}</TableCell>
                                        <TableCell>{dayjs(provider.createdAt).format('DD/MM/YYYY')}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}

export default AdminProvider;
