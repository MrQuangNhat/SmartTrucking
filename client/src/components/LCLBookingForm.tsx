import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import type { LCLBookingFormData } from '@/pages/LCLBooking';
import { useStore } from '@/hooks/useStore';

interface LCLBookingFormProps {
    onFormSubmit: (data: LCLBookingFormData) => void;
}

const cities = [
    'Hà Nội',
    'Hồ Chí Minh',
    'Đà Nẵng',
    'Hải Phòng',
    'Cần Thơ',
    'Nha Trang',
    'Huế',
    'Vũng Tàu',
    'Quy Nhon',
    'Đồng Nai',
];

const cargoTypes = [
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

const LCLBookingForm = ({ onFormSubmit }: LCLBookingFormProps) => {
    const form = useForm<LCLBookingFormData>({
        defaultValues: {
            pickupAddress: '',
            dropoffAddress: '',
            goodType: '',
            length: '',
            width: '',
            height: '',
            weight: '',
            type: 'lcl',
        },
    });

    const onSubmit = (data: LCLBookingFormData) => {
        console.log('LCL form submitted:', data);
        onFormSubmit(data);
    };

    const watchedValues = form.watch();
    const isFormComplete = Object.values(watchedValues).every((value) => value !== '');

    const { dataCity } = useStore();

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="text-2xl text-center">Thông Tin Hàng Hóa</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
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
                                                {dataCity.map((city) => (
                                                    <SelectItem key={city._id} value={city.name}>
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
                                                {dataCity.map((city) => (
                                                    <SelectItem key={city._id} value={city.name}>
                                                        {city.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="goodType"
                            rules={{ required: 'Vui lòng chọn loại hàng' }}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Loại hàng hóa</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Chọn loại hàng hóa" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {cargoTypes.map((type) => (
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

                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Kích thước hàng hóa</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <FormField
                                    control={form.control}
                                    name="length"
                                    rules={{ required: 'Vui lòng nhập chiều dài' }}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Dài (cm)</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="0" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="width"
                                    rules={{ required: 'Vui lòng nhập chiều rộng' }}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Rộng (cm)</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="0" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="height"
                                    rules={{ required: 'Vui lòng nhập chiều cao' }}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Cao (cm)</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="0" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="weight"
                                    rules={{ required: 'Vui lòng nhập trọng lượng' }}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Trọng lượng (kg)</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="0" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        {isFormComplete && (
                            <Button type="submit" className="w-full" size="lg">
                                Tạo Đơn Hàng Lẻ
                            </Button>
                        )}
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};

export default LCLBookingForm;
