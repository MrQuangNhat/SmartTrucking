import StaffLayout from '@/components/staff/StaffLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link, useNavigate } from 'react-router-dom';
import { Package, CheckCircle, Clock, TrendingUp, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { requestCheckStaff, requestGetStatisticsStaff } from '@/config/request';

const StaffDashboard = () => {
    const [data, setData] = useState<any>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const checkStaff = async () => {
            try {
                await requestCheckStaff();
            } catch (error) {
                navigate('/');
            }
        };
        checkStaff();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetStatisticsStaff();
            setData(res.metadata);
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Dashboard Nhân viên</h1>
                <p className="text-muted-foreground">Quản lý và ghép các đơn LCL thành đơn FCL</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Đơn LCL chờ xử lý</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data?.findOrderInActive.length}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Đơn FCL chờ xử lý</CardTitle>
                        <Truck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data?.findOrderInActiveLcl.length}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Đơn đã xử lý</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data?.findOrderActive.length}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Container đã ghép</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data?.findOrderLcltoFcl.length}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Đơn LCL chờ xử lý</CardTitle>
                        <CardDescription>Ghép các đơn LCL có cùng tuyến đường thành đơn FCL</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Tổng đơn chờ:</span>
                                <span className="font-semibold">{data?.findOrderInActive.length} đơn</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Ưu tiên cao:</span>
                                <span className="font-semibold text-red-600">{data?.findOrderInActive.length} đơn</span>
                            </div>
                            <Button asChild className="w-full">
                                <Link to="/staff/unprocessed">Ghép đơn LCL</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Đơn FCL chờ xử lý</CardTitle>
                        <CardDescription>Chọn đơn vị vận tải và xác định giá cho đơn FCL</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Đơn FCL chờ:</span>
                                <span className="font-semibold">{data?.findOrderInActiveLcl.length} đơn</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Chờ báo giá:</span>
                                <span className="font-semibold text-orange-600">
                                    {data?.findOrderInActiveLcl.length} đơn
                                </span>
                            </div>
                            <Button asChild variant="outline" className="w-full">
                                <Link to="/staff/fcl-pending">Xử lý đơn FCL</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Đơn đã xử lý</CardTitle>
                        <CardDescription>Xem lại các đơn đã được ghép và xử lý thành công</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Hôm nay:</span>
                                <span className="font-semibold">{data?.findOrderCompletedToday.length} đơn</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Tuần này:</span>
                                <span className="font-semibold text-green-600">
                                    {data?.findOrderCompletedWeek.length} đơn
                                </span>
                            </div>
                            <Button asChild variant="secondary" className="w-full">
                                <Link to="/staff/processed">Xem chi tiết</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default StaffDashboard;
