import { Form, Input, Select, InputNumber, Button, Radio, Typography, message } from 'antd';
import { useEffect, useState } from 'react';
import classNames from 'classnames/bind';
import styles from './Booking.module.scss';

import { useStore } from '../../hooks/useStore';
import { requestCalculatePrice, requestCreateShipmentRequest, requestGetTransportProvider } from '../../config/request';

const { Text } = Typography;
const cx = classNames.bind(styles);

function Booking() {
    const [form] = Form.useForm();
    const [shipmentType, setShipmentType] = useState('fcl');
    const [priceOptions, setPriceOptions] = useState([]);
    const [loading, setLoading] = useState(false);

    const [dataTransportProvider, setDataTransportProvider] = useState([]);

    useEffect(() => {
        const fetchDataTransportProvider = async () => {
            const res = await requestGetTransportProvider();
            setDataTransportProvider(res.metadata);
        };
        fetchDataTransportProvider();
    }, []);

    const { dataCity } = useStore();

    const calculatePrice = async (values) => {
        if (
            !values.pickupAddress ||
            !values.dropoffAddress ||
            !values.containerType ||
            !values.containerSize ||
            !values.transportProviderId
        ) {
            return;
        }

        setLoading(true);
        setPriceOptions([]);
        try {
            const response = await requestCalculatePrice({
                fromLocation: values.pickupAddress,
                toLocation: values.dropoffAddress,
                containerType: values.containerType,
                containerSize: values.containerSize,
                providerId: values.transportProviderId,
            });

            if (response.metadata && response.metadata.length > 0) {
                setPriceOptions(response.metadata);
                form.setFieldValue('selectedPrice', response.metadata[0].price);
            } else {
                message.warning('Không tìm thấy bảng giá phù hợp cho tuyến đường này');
            }
        } catch (error) {
            console.error('Error calculating price:', error);
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi tính giá vận chuyển');
            setPriceOptions([]);
            form.setFieldValue('selectedPrice', undefined);
        } finally {
            setLoading(false);
        }
    };

    const onValuesChange = (changedValues, allValues) => {
        if (shipmentType === 'fcl') {
            calculatePrice(allValues);
        } else {
            // Tự động tính gpOrder khi thay đổi kích thước hoặc trọng lượng
            const { width, length, weight } = allValues;
            if (width && length && weight) {
                const gpOrder = (width * length * weight) / 1000;
                console.log('GP Order:', gpOrder);
            }
        }
    };

    const onFinish = async (values) => {
        try {
            let data;
            if (shipmentType === 'lcl') {
                // Tạo đơn LCL
                data = {
                    type: 'lcl',
                    pickupAddress: values.pickupAddress,
                    dropoffAddress: values.dropoffAddress,
                    weight: values.weight,
                    length: values.length,
                    width: values.width,
                    height: values.height,
                    goodType: values.goodType,
                    gpOrder: (values.width * values.length * values.weight) / 1000, // Tự động tính gpOrder
                };
            } else {
                // Tạo đơn FCL
                data = {
                    type: 'fcl',
                    pickupAddress: values.pickupAddress,
                    dropoffAddress: values.dropoffAddress,
                    containerType: values.containerType,
                    containerSize: values.containerSize,
                    transportProviderId: values.transportProviderId,
                    price: values.selectedPrice,
                };
            }

            const res = await requestCreateShipmentRequest(data);
            message.success(res.message);
            form.resetFields(); // Reset form sau khi tạo thành công
        } catch (error) {
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi tạo đơn hàng');
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    };

    return (
        <div className={cx('wrapper')}>
            <div className={cx('container')}>
                <h2>Tạo Yêu Cầu Vận Chuyển</h2>
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    onValuesChange={onValuesChange}
                    className={cx('form')}
                    initialValues={{ type: 'fcl' }}
                >
                    <Form.Item
                        name="type"
                        label="Loại Vận Chuyển"
                        rules={[{ required: true, message: 'Vui lòng chọn loại vận chuyển' }]}
                    >
                        <Radio.Group onChange={(e) => setShipmentType(e.target.value)}>
                            <Radio.Button value="fcl">Container Nguyên (FCL)</Radio.Button>
                            <Radio.Button value="lcl">Tạo đơn lẻ (LCL)</Radio.Button>
                        </Radio.Group>
                    </Form.Item>

                    <Form.Item
                        name="pickupAddress"
                        label="Địa Chỉ Lấy Hàng"
                        rules={[{ required: true, message: 'Vui lòng chọn địa chỉ lấy hàng' }]}
                    >
                        <Select placeholder="Chọn địa chỉ lấy hàng">
                            {dataCity?.map((city) => (
                                <Select.Option key={city.id} value={city.name}>
                                    {city.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="dropoffAddress"
                        label="Địa Chỉ Giao Hàng"
                        rules={[{ required: true, message: 'Vui lòng chọn địa chỉ giao hàng' }]}
                    >
                        <Select placeholder="Chọn địa chỉ giao hàng">
                            {dataCity?.map((city) => (
                                <Select.Option key={city.id} value={city.name}>
                                    {city.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    {shipmentType === 'fcl' ? (
                        <>
                            <Form.Item
                                name="containerType"
                                label="Loại Container"
                                rules={[{ required: true, message: 'Vui lòng chọn loại container' }]}
                            >
                                <Select placeholder="Chọn loại container">
                                    <Select.Option value="dry">Container Khô</Select.Option>
                                    <Select.Option value="refrigerated">Container Lạnh</Select.Option>
                                    <Select.Option value="hazardous">Container dễ vỡ</Select.Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="containerSize"
                                label="Kích Thước Container"
                                rules={[{ required: true, message: 'Vui lòng chọn kích thước container' }]}
                            >
                                <Select placeholder="Chọn kích thước container">
                                    <Select.Option value="20">20 feet</Select.Option>
                                    <Select.Option value="40">40 feet</Select.Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="transportProviderId"
                                label="Nhà Vận Chuyển"
                                rules={[{ required: true, message: 'Vui lòng chọn nhà vận chuyển' }]}
                            >
                                <Select placeholder="Chọn nhà vận chuyển">
                                    {dataTransportProvider?.map((provider) => (
                                        <Select.Option key={provider._id} value={provider._id}>
                                            {provider.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>

                            {priceOptions.length > 0 && (
                                <Form.Item
                                    name="selectedPrice"
                                    label="Lựa Chọn Giá"
                                    rules={[{ required: true, message: 'Vui lòng chọn mức giá' }]}
                                >
                                    <Select placeholder="Chọn mức giá" loading={loading} disabled={loading}>
                                        {priceOptions.map((option, index) => (
                                            <Select.Option key={index} value={option.price}>
                                                <div className={cx('price-option')}>
                                                    <Text>{formatPrice(option.price)}</Text>
                                                    {option.baseFee && (
                                                        <Text type="secondary">
                                                            (Phí cơ bản: {formatPrice(option.baseFee)})
                                                        </Text>
                                                    )}
                                                </div>
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )}
                        </>
                    ) : (
                        <>
                            <Form.Item
                                name="weight"
                                label="Trọng Lượng (kg)"
                                rules={[{ required: true, message: 'Vui lòng nhập trọng lượng' }]}
                            >
                                <InputNumber min={0} placeholder="Nhập trọng lượng" style={{ width: '100%' }} />
                            </Form.Item>

                            <Form.Item
                                name="length"
                                label="Chiều Dài (cm)"
                                rules={[{ required: true, message: 'Vui lòng nhập chiều dài' }]}
                            >
                                <InputNumber min={0} placeholder="Nhập chiều dài" style={{ width: '100%' }} />
                            </Form.Item>

                            <Form.Item
                                name="width"
                                label="Chiều Rộng (cm)"
                                rules={[{ required: true, message: 'Vui lòng nhập chiều rộng' }]}
                            >
                                <InputNumber min={0} placeholder="Nhập chiều rộng" style={{ width: '100%' }} />
                            </Form.Item>

                            <Form.Item
                                name="height"
                                label="Chiều Cao (cm)"
                                rules={[{ required: true, message: 'Vui lòng nhập chiều cao' }]}
                            >
                                <InputNumber min={0} placeholder="Nhập chiều cao" style={{ width: '100%' }} />
                            </Form.Item>

                            <Form.Item
                                name="goodType"
                                label="Loại Hàng Hóa"
                                rules={[{ required: true, message: 'Vui lòng nhập loại hàng hóa' }]}
                            >
                                <Select placeholder="Chọn loại hàng hóa">
                                    <Select.Option value="dry">Hàng khô</Select.Option>
                                    <Select.Option value="refrigerated">Hàng lạnh</Select.Option>
                                    <Select.Option value="hazardous">Hàng dễ vỡ</Select.Option>
                                </Select>
                            </Form.Item>
                        </>
                    )}

                    <Form.Item>
                        <Button type="primary" htmlType="submit" className={cx('submit-btn')} loading={loading}>
                            Tạo Yêu Cầu Vận Chuyển
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        </div>
    );
}

export default Booking;
