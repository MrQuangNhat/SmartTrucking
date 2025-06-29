import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { requestGetOrderById } from '@/config/request';
import { useParams } from 'react-router-dom';

// Mock data for payment success
const mockFclOrder = {
    id: 'FCL-2023-001',
    type: 'fcl',
    status: 'confirmed',
    paymentsStatus: 'paid',
    pickupAddress: '123 Nguyen Van Linh, District 7, HCMC',
    dropoffAddress: '456 Le Loi, District 1, HCMC',
    containerType: 'dry',
    containerSize: '40ft',
    specialRequirements: 'Fragile items, handle with care',
    price: 15000000,
    createdAt: '2023-10-30T10:30:00Z',
    transportProvider: 'Express Shipping Co.',
};

const mockLclOrder = {
    id: 'LCL-2023-002',
    type: 'lcl',
    status: 'confirmed',
    paymentStatus: 'paid',
    goodType: 'dry',
    pickupAddress: '789 Dien Bien Phu, District 3, HCMC',
    dropoffAddress: '101 Vo Van Tan, District 10, HCMC',
    weight: 500,
    length: 100,
    width: 80,
    height: 60,
    price: 5000000,
    containerSize: '20ft',
    createdAt: '2023-10-29T14:20:00Z',
    transportProvider: 'Vietnam Cargo Services',
};

function PaymentSuccess() {
    const navigate = useNavigate();
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const { type, id } = useParams();

    useEffect(() => {
        const fetchOrder = async () => {
            const data = {
                type,
                idOrder: id,
            };
            const res = await requestGetOrderById(data);
            setOrder(res.metadata);
            setLoading(false);
        };
        fetchOrder();
    }, []);

    // useEffect(() => {
    //     // In a real app, we would fetch the order details based on the URL params
    //     // For now, randomly select one of our mock orders
    //     const mockOrder = mockLclOrder;
    //     setTimeout(() => {
    //         setOrder(mockOrder);
    //         setLoading(false);
    //     }, 500);
    // }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const viewOrders = () => {
        navigate('/orders');
    };

    const goHome = () => {
        navigate('/');
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            <header>
                <Header />
            </header>

            <main className="flex-1 container mx-auto px-4 py-8">
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    <div className="max-w-3xl mx-auto">
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                                <CheckCircle className="h-10 w-10 text-green-600" />
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900">Thanh toán thành công!</h1>
                            <p className="text-gray-600 mt-2">Đơn hàng của bạn đã được xác nhận và đang được xử lý</p>
                        </div>

                        <Card className="mb-6">
                            <CardHeader>
                                <CardTitle>Chi tiết đơn hàng</CardTitle>
                                <CardDescription>Mã đơn hàng: {order?.id}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Loại vận chuyển:</span>
                                        <span className="font-medium">
                                            {order?.type === 'fcl'
                                                ? 'FCL (Full Container Load)'
                                                : 'LCL (Less than Container Load)'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Trạng thái:</span>
                                        <span className="font-medium text-green-600">Đã thanh toán</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Thời gian đặt hàng:</span>
                                        <span className="font-medium">{formatDate(order?.createdAt)}</span>
                                    </div>

                                    <Separator className="my-4" />

                                    <div className="space-y-4">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Địa chỉ lấy hàng:</span>
                                            <span className="font-medium text-right">{order?.pickupAddress}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Địa chỉ giao hàng:</span>
                                            <span className="font-medium text-right">{order?.dropoffAddress}</span>
                                        </div>
                                    </div>

                                    <Separator className="my-4" />

                                    {order?.type === 'fcl' ? (
                                        <div className="space-y-4">
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Loại container:</span>
                                                <span className="font-medium">
                                                    {order.containerType === 'dry'
                                                        ? 'Hàng khô'
                                                        : order.containerType === 'refrigerated'
                                                        ? 'Hàng lạnh'
                                                        : 'Hàng nguy hiểm'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Kích thước container:</span>
                                                <span className="font-medium">{order.containerSize}</span>
                                            </div>
                                            {order.specialRequirements && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">Yêu cầu đặc biệt:</span>
                                                    <span className="font-medium text-right">
                                                        {order.specialRequirements}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Loại hàng hóa:</span>
                                                <span className="font-medium">
                                                    {order.goodType === 'dry'
                                                        ? 'Hàng khô'
                                                        : order.goodType === 'refrigerated'
                                                        ? 'Hàng lạnh'
                                                        : 'Hàng nguy hiểm'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Kích thước container:</span>
                                                <span className="font-medium">{order.containerSize}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Kích thước hàng hóa:</span>
                                                <span className="font-medium">
                                                    {order.length} x {order.width} x {order.height} cm
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Trọng lượng:</span>
                                                <span className="font-medium">{order.weight} kg</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button onClick={viewOrders} className="bg-blue-600 hover:bg-blue-700">
                                Xem đơn hàng của tôi
                            </Button>
                            <Button onClick={goHome} variant="outline">
                                Quay lại trang chủ
                            </Button>
                        </div>
                    </div>
                )}
            </main>

            <footer className="mt-auto">
                <Footer />
            </footer>
        </div>
    );
}

export default PaymentSuccess;
