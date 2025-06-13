import { Container } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '@/hooks/useStore';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, User } from 'lucide-react';
import { requestLogout } from '@/config/request';
import { toast } from 'sonner';

const Header = () => {
    const navigate = useNavigate();

    const { dataUser } = useStore();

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
        <header className="bg-background border-b shadow-sm">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
                    <Container className="h-8 w-8 text-primary" />
                    <span className="text-2xl font-bold text-foreground">ContainerExpress</span>
                </div>
                <nav className="hidden md:flex items-center space-x-6">
                    <a href="#services" className="text-muted-foreground hover:text-foreground transition-colors">
                        Dịch vụ
                    </a>
                    <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">
                        Giới thiệu
                    </a>
                    <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">
                        Liên hệ
                    </a>
                    {dataUser._id && (
                        <Button variant="outline" onClick={() => navigate('/orders')} className="mr-2">
                            Đơn vận
                        </Button>
                    )}

                    {dataUser._id ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Avatar className="h-8 w-8 cursor-pointer">
                                    <AvatarImage src={dataUser.avatarUrl} alt={dataUser.fullName} />
                                    <AvatarFallback>{dataUser.fullName?.charAt(0)}</AvatarFallback>
                                </Avatar>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <div className="px-2 py-1.5 text-sm font-medium">{dataUser.fullName || 'User'}</div>
                                <DropdownMenuItem onClick={() => navigate('/profile')}>
                                    <User className="mr-2 h-4 w-4" />
                                    <span>Thông tin tài khoản</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleLogout}>
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Đăng xuất</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Link to="/login">
                            <Button variant="outline">Đăng nhập</Button>
                        </Link>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;
