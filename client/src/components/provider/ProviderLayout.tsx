import { useState } from 'react';
import { Link, useLocation, useNavigate  } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Truck, Users, LogOut, Package, User, Menu, X, Calendar, List } from 'lucide-react';
import { useStore } from '@/hooks/useStore';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { requestLogout } from '@/config/request';
import { toast } from 'sonner';
import { Outlet } from 'react-router-dom';

interface ProviderLayoutProps {
    children: React.ReactNode;
}

const navigation = [
    { name: 'Dashboard', href: '/provider', icon: Calendar },
    { name: 'Thông tin đơn vị', href: '/provider/info', icon: User },
    { name: 'Phương tiện', href: '/provider/vehicles', icon: Truck },
    { name: 'Quản lý đơn hàng', href: '/provider/orders', icon: Package },
    { name: 'Cập nhật giá', href: '/provider/pricing', icon: List },
];

export default function ProviderLayout({ children }: ProviderLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();
    const { dataUser } = useStore();
    const navigate = useNavigate();
    const handleLogout = async () => {
        try {
            await requestLogout();
            toast.success('Đăng xuất thành công');
            setTimeout(() => {
                navigate('/');
                window.location.reload();
            }, 1000);
        } catch (error) {
            toast.error('Đăng xuất thất bại');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div
                className={cn(
                    'fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0',
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full',
                )}
            >
                <div className="flex items-center justify-between h-16 px-6 border-b">
                    <h1 className="text-xl font-bold text-foreground">Provider Panel</h1>
                    <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
                        <X className="w-5 h-5" />
                    </Button>
                </div>

                <nav className="mt-8 px-4">
                    <ul className="space-y-2">
                        {navigation.map((item) => {
                            const isActive = location.pathname === item.href;
                            return (
                                <li key={item.name}>
                                    <Link
                                        to={item.href}
                                        className={cn(
                                            'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                                            isActive
                                                ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                                        )}
                                        onClick={() => setSidebarOpen(false)}
                                    >
                                        <item.icon className="w-5 h-5 mr-3" />
                                        {item.name}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </div>

            {/* Main content */}
            <div className="lg:pl-64">
                {/* Top bar */}
                <div className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-6">
                    <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
                        <Menu className="w-5 h-5" />
                    </Button>

                    <div className="flex items-center space-x-4">
                        <div className="text-sm">
                            <span className="text-gray-500">Xin chào,</span>
                            <span className="font-medium ml-1">Provider </span>
                            <span className="font-medium ml-1" >{dataUser.fullName}</span>
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Avatar className="h-8 w-8 cursor-pointer">
                                    <AvatarImage src={dataUser.avatarUrl} alt={dataUser.fullName} />
                                    <AvatarFallback>{dataUser.fullName?.charAt(0)}</AvatarFallback>
                                </Avatar>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <div className="px-2 py-1.5 text-sm font-medium">{dataUser.fullName || 'User'}</div>
                                <DropdownMenuItem onClick={() => navigate('/provider/profile')}>
                                    <User className="mr-2 h-4 w-4" />
                                    <span>Thông tin tài khoản</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleLogout}>
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Đăng xuất</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Page content */}
                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
