import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Truck, Star, Clock, MapPin } from 'lucide-react';
import type { BookingFormData } from '@/pages/FCLBooking';
import { requestCreateBooking, requestCreateShipmentRequest } from '@/config/request';
import { message } from 'antd';

interface Provider {
    _id: string;
    name: string;
    legalType: string;
    address: string;
    taxCode: string;
    status: string;
    contactUserId: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
}

interface TransportProvider {
    _id?: string;
    containerSize?: string;
    containerType?: string;
    distance?: string;
    dropoffAddress?: string;
    isDirectRoute?: boolean;
    pickupAddress?: string;
    price?: number;
    provider: Provider;
    id?: string; // For compatibility with the existing code
    name?: string; // Added name property to fix linter error
    image?: string;
    features?: string[];
    rating?: number;
    transitTime?: string;
}

interface CarrierListProps {
    formData: BookingFormData;
    onCarrierSelect: (carrierId: string, price: string) => void;
    selectedCarrier: string | null;
    transportProviders: TransportProvider[];
}

// Default features to display when not provided
const defaultFeatures = ['Bảo hiểm toàn diện', 'Theo dõi GPS', 'Hỗ trợ 24/7'];

const CarrierList = ({ formData, onCarrierSelect, selectedCarrier, transportProviders }: CarrierListProps) => {
    const navigate = useNavigate();

    const handleConfirmBooking = async () => {
        console.log(formData);

        const data = {
            pickupAddress: formData.pickupAddress,
            dropoffAddress: formData.dropoffAddress,
            containerType: formData.containerType,
            containerSize: formData.containerSize,
            transportProviderId: selectedCarrier,
            price: formData.price,
            type: 'fcl',
        };

        const res = await requestCreateShipmentRequest(data);
        message.success(res.message);
        navigate(`/payment-success/fcl/${res.metadata._id}`);
    };

    return (
        <div className="space-y-4">
            <div className="mb-6">
                <h3 className="text-xl font-semibold text-foreground mb-2">Nhà Vận Tải Khả Dụng</h3>
                <p className="text-sm text-muted-foreground">
                    {formData.pickupAddress} → {formData.dropoffAddress} | {formData.containerSize}{' '}
                    {formData.containerType}
                </p>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
                {transportProviders.map((carrier) => {
                    const carrierId = carrier._id || carrier.provider?._id || carrier.id || '';
                    const carrierName = carrier.provider?.name || carrier.name || '';
                    const carrierPrice = Number(carrier.price) ? carrier.price.toLocaleString('vi-VN') : '';
                    const carrierFeatures = carrier.features || defaultFeatures;

                    return (
                        <Card
                            key={carrierId}
                            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                                selectedCarrier === carrierId
                                    ? 'ring-2 ring-primary border-primary'
                                    : 'hover:border-primary/50'
                            }`}
                            onClick={() => onCarrierSelect(carrierId, carrierPrice)}
                        >
                            <CardContent className="p-4">
                                <div className="flex items-start space-x-4">
                                    <img
                                        src={
                                            `http://localhost:3000/uploads/avatars/${carrier.provider.avatar}` ||
                                            '/placeholder.svg'
                                        }
                                        alt={carrierName}
                                        className="w-16 h-16 rounded-lg object-cover"
                                    />

                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-2">
                                            <h4 className="font-semibold text-foreground">{carrierName}</h4>
                                            <div className="text-right">
                                                <div className="text-lg font-bold text-primary">{carrierPrice} VNĐ</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-4 mb-3 text-sm text-muted-foreground">
                                            {carrier.rating && (
                                                <div className="flex items-center space-x-1">
                                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                                    <span>{carrier.rating}</span>
                                                </div>
                                            )}
                                            {carrier.transitTime && (
                                                <div className="flex items-center space-x-1">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{carrier.transitTime}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center space-x-1">
                                                <Truck className="w-4 h-4" />
                                                <span>{carrier.containerType || 'FCL'}</span>
                                            </div>
                                            {carrier.provider?.address && (
                                                <div className="flex items-center space-x-1">
                                                    <MapPin className="w-4 h-4" />
                                                    <span>{carrier.provider.address}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap gap-1">
                                            {carrierFeatures.map((feature, index) => (
                                                <Badge key={index} variant="secondary" className="text-xs">
                                                    {feature}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {selectedCarrier && (
                <div className="pt-4 border-t">
                    <Button onClick={handleConfirmBooking} className="w-full" size="lg">
                        Xác Nhận Tạo Đơn
                    </Button>
                </div>
            )}
        </div>
    );
};

export default CarrierList;
