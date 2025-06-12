import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Truck, Users, Package, UserCheck, ShieldCheck } from 'lucide-react';
import { useStore } from '@/hooks/useStore';

const NoLogin = () => {
    const { dataUser } = useStore();

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
            <div className="container mx-auto px-4 py-16">
                <div className="text-center mb-16">
                    <h1 className="text-5xl font-bold text-foreground mb-6">Hệ thống quản lý vận tải</h1>
                    <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                        Giải pháp toàn diện cho việc quản lý vận chuyển container và hàng hóa
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
                    <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Package className="w-8 h-8 text-blue-600" />
                            </div>
                            <h3 className="text-2xl font-semibold mb-4">Khách hàng</h3>
                            <p className="text-muted-foreground mb-6">
                                Đặt xe vận chuyển hàng hóa và container một cách dễ dàng
                            </p>

                            <Button asChild className="w-full">
                                <Link to={!dataUser._id ? '/login' : '/'}>Đặt xe ngay</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Truck className="w-8 h-8 text-green-600" />
                            </div>
                            <h3 className="text-2xl font-semibold mb-4">Đơn vị vận tải</h3>
                            <p className="text-muted-foreground mb-6">
                                Quản lý phương tiện, đơn hàng và cập nhật giá cước
                            </p>
                            <Button asChild className="w-full" variant="outline">
                                <Link to={!dataUser._id ? '/login' : '/provider'}>Đăng nhập Provider</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <UserCheck className="w-8 h-8 text-purple-600" />
                            </div>
                            <h3 className="text-2xl font-semibold mb-4">Nhân viên</h3>
                            <p className="text-muted-foreground mb-6">Quản lý và ghép các đơn LCL thành đơn FCL</p>
                            <Button asChild className="w-full" variant="secondary">
                                <Link to={!dataUser._id ? '/login' : '/staff'}>Đăng nhập Staff</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <ShieldCheck className="w-8 h-8 text-red-600" />
                            </div>
                            <h3 className="text-2xl font-semibold mb-4">Admin</h3>
                            <p className="text-muted-foreground mb-6">Quản lý hệ thống, người dùng và bảng giá</p>
                            <Button asChild className="w-full" variant="destructive">
                                <Link to={!dataUser._id ? '/login' : '/admin'}>Đăng nhập Admin</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NoLogin;
