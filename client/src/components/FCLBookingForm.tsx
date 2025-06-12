import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { message } from 'antd';
import type { BookingFormData } from '@/pages/FCLBooking';

import { useStore } from '@/hooks/useStore';
import { requestFindTransportInOrder } from '@/config/request';

interface FCLBookingFormProps {
    onFormSubmit: (data: BookingFormData) => void;
    setTransportProviders: (data: any) => void;
}

const containerSizes = [
    {
        id: 1,
        size: '20',
        name: '20 GP',
    },
    {
        id: 2,
        size: '25',
        name: '25 GP',
    },
    {
        id: 3,
        size: '30',
        name: '30 GP',
    },
    {
        id: 4,
        size: '35',
        name: '35 GP',
    },
    {
        id: 5,
        size: '40',
        name: '40 GP',
    },
    {
        id: 6,
        size: '45',
        name: '45 GP',
    },
    {
        id: 7,
        size: '50',
        name: '50 GP',
    },
];

const containerTypes = [
    {
        id: 1,
        type: 'dry',
        name: 'Hàng khô',
    },
    {
        id: 2,
        type: 'refrigerated',
        name: 'Hàng lạnh',
    },
    {
        id: 3,
        type: 'hazardous',
        name: 'Hàng dễ vỡ',
    },
];

const FCLBookingForm = ({ onFormSubmit, setTransportProviders }: FCLBookingFormProps) => {
    const form = useForm<BookingFormData>({
        defaultValues: {
            pickupAddress: '',
            dropoffAddress: '',
            containerSize: '',
            containerType: '',
            transportProviderId: '',
            price: '',
        },
    });

    const { dataCity } = useStore();

    const onSubmit = async (data: BookingFormData) => {
        try {
            const res = await requestFindTransportInOrder(data);
            setTransportProviders(res.metadata);
            onFormSubmit(data);
            message.success('Tìm nhà vận tải thành công');
        } catch (error) {
            message.error('Không tìm thấy nhà vận tải cho đơn hàng của bạn');
        }
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="text-2xl text-center">Thông Tin Đặt Xe</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="pickupAddress"
                            rules={{ required: 'Vui lòng chọn điểm đi' }}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Điểm đi</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Chọn thành phố đi" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {dataCity.map((city: any) => (
                                                <SelectItem key={city.id} value={city.name}>
                                                    {city.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="dropoffAddress"
                            rules={{ required: 'Vui lòng chọn điểm đến' }}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Điểm đến</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Chọn thành phố đến" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {dataCity.map((city: any) => (
                                                <SelectItem key={city.id} value={city.name}>
                                                    {city.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="containerSize"
                            rules={{ required: 'Vui lòng chọn kích thước container' }}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Kích thước Container</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Chọn kích thước" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {containerSizes.map((size: any) => (
                                                <SelectItem key={size.id} value={size.size}>
                                                    {size.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="containerType"
                            rules={{ required: 'Vui lòng chọn loại container' }}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Loại Container</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Chọn loại container" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {containerTypes.map((type) => (
                                                <SelectItem key={type.id} value={type.type}>
                                                    {type.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <Button type="submit" className="w-full" size="lg">
                            Tìm Nhà Vận Tải
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};

export default FCLBookingForm;
