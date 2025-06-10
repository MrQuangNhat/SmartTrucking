import React, { useState, useEffect } from 'react';
import { Modal, Form, Select, Button, Steps, Space, Spin, message, Typography } from 'antd';
import { ContainerOutlined, CarOutlined, FileTextOutlined } from '@ant-design/icons';
import { useStore } from '../../../../hooks/useStore';
import {
    requestGetTransportProviders,
    requestGetVehicles,
    requestGetOrderByType,
    requestCreateOrderLclToFcl,
} from '../../../../config/request';

const { Text } = Typography;

const typeContainer = {
    dry: { label: 'Hàng khô', color: '#87d068' },
    refrigerated: { label: 'Hàng lạnh', color: '#108ee9' },
    hazardous: { label: 'Hàng dễ vỡ', color: '#f50' },
};

const CreateOrderModal = ({ visible, onClose }) => {
    const [form] = Form.useForm();
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [availableOrders, setAvailableOrders] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [transportProviders, setTransportProviders] = useState([]);
    const [totalContainer, setTotalContainer] = useState(0);
    const [selectedOrdersData, setSelectedOrdersData] = useState([]);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [formData, setFormData] = useState({
        pickupAddress: undefined,
        dropoffAddress: undefined,
        transportProviderId: undefined,
        containerSize: undefined,
        selectedOrders: [],
    });

    const { dataCity } = useStore();

    // Load nhà vận chuyển khi mở modal
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await requestGetTransportProviders();
                setTransportProviders(res.metadata);
            } catch (error) {
                message.error('Lỗi khi lấy danh sách nhà vận chuyển');
            } finally {
                setLoading(false);
            }
        };
        if (visible) {
            fetchData();
        }
    }, [visible]);

    // Reset form khi đóng modal
    useEffect(() => {
        if (!visible) {
            setCurrentStep(0);
            form.resetFields();
            setAvailableOrders([]);
            setVehicles([]);
            setSelectedOrdersData([]);
            setSelectedVehicle(null);
            setTotalContainer(0);
            setFormData({
                pickupAddress: undefined,
                dropoffAddress: undefined,
                transportProviderId: undefined,
                containerSize: undefined,
                selectedOrders: [],
            });
        }
    }, [visible, form]);

    // Theo dõi thay đổi giá trị form và cập nhật state
    const updateFormState = (changedValues, allValues) => {
        console.log('Form changed:', changedValues);
        console.log('All values:', allValues);
        setFormData({ ...formData, ...changedValues });
    };

    // Xử lý chọn địa chỉ giao hàng
    const handlePickupChange = (value) => {
        form.setFieldValue('dropoffAddress', undefined);
        setFormData({ ...formData, pickupAddress: value, dropoffAddress: undefined });
    };

    // Lấy xe từ nhà vận chuyển
    const handleProviderSelect = async (providerId) => {
        setLoading(true);
        try {
            form.setFieldsValue({ containerSize: undefined });
            setFormData({ ...formData, transportProviderId: providerId, containerSize: undefined });
            const res = await requestGetVehicles({ providerId });
            setVehicles(res.metadata);
        } catch (error) {
            message.error('Lỗi khi lấy thông tin xe');
        } finally {
            setLoading(false);
        }
    };

    // Xử lý khi chọn xe
    const handleVehicleSelect = (containerSize) => {
        const vehicle = vehicles.find((v) => v.containerSize === containerSize);
        setSelectedVehicle(vehicle);
        setTotalContainer(parseInt(containerSize.replace(/\D/g, '') || 0));
        setFormData({ ...formData, containerSize: containerSize });
    };

    // Xử lý khi chọn đơn hàng
    const handleSelectedOrdersChange = (selectedIds) => {
        const selectedData = availableOrders.filter((order) => selectedIds.includes(order._id));
        setSelectedOrdersData(selectedData);
        setFormData({ ...formData, selectedOrders: selectedIds });
    };

    // Tính toán GP
    const calculateGP = () => {
        const usedGP = selectedOrdersData.reduce((acc, curr) => acc + (Number(curr.gpOrder) || 0), 0);
        const remainingGP = totalContainer - usedGP;

        return {
            total: totalContainer || 0,
            used: usedGP || 0,
            remaining: remainingGP || 0,
        };
    };

    // Xử lý lấy danh sách đơn hàng theo địa chỉ
    const handleAddressSubmit = async () => {
        try {
            const values = await form.validateFields(['pickupAddress', 'dropoffAddress']);
            setLoading(true);

            try {
                const res = await requestGetOrderByType({
                    type: 'lcl',
                    pickupAddress: values.pickupAddress,
                    dropoffAddress: values.dropoffAddress,
                });

                if (!res.metadata || res.metadata.length === 0) {
                    message.error('Không có đơn hàng nào phù hợp');
                    return;
                }

                setAvailableOrders(res.metadata);
                setCurrentStep(1);
            } catch (error) {
                message.error('Lỗi khi lấy danh sách đơn hàng: ' + (error.message || ''));
                console.error(error);
            } finally {
                setLoading(false);
            }
        } catch (error) {
            console.error('Validation failed:', error);
        }
    };

    // Xử lý submit form
    const handleSubmit = async () => {
        try {
            // Lấy giá trị hiện tại của form ở bước cuối
            const currentStepValues = await form.validateFields();
            console.log('Current form values:', currentStepValues);

            // Lấy tất cả giá trị đã lưu trữ
            const allFormValues = form.getFieldsValue(true);
            console.log('All form values:', allFormValues);

            // Kiểm tra các giá trị bắt buộc
            if (!selectedVehicle) {
                message.error('Vui lòng chọn phương tiện vận chuyển');
                return;
            }

            if (!selectedOrdersData || selectedOrdersData.length === 0) {
                message.error('Vui lòng chọn ít nhất một đơn hàng');
                return;
            }

            // Chuẩn bị dữ liệu để gửi đi, ưu tiên giá trị từ state đã lưu
            const data = {
                pickupAddress: allFormValues.pickupAddress,
                dropoffAddress: allFormValues.dropoffAddress,
                containerSize: selectedVehicle.containerSize,
                containerType: selectedVehicle.containerType,
                transportProviderId: allFormValues.transportProviderId,
                vehicleId: selectedVehicle._id,
                detailOrder: selectedOrdersData.map((order) => ({
                    userId: order.userId || '',
                    idOrder: order._id,
                })),
            };

            // Kiểm tra dữ liệu trước khi gửi đi
            const missingFields = [];
            if (!data.pickupAddress) missingFields.push('địa chỉ lấy hàng');
            if (!data.dropoffAddress) missingFields.push('địa chỉ giao hàng');
            if (!data.containerSize) missingFields.push('kích thước container');
            if (!data.containerType) missingFields.push('loại container');
            if (!data.transportProviderId) missingFields.push('nhà vận chuyển');
            if (!data.vehicleId) missingFields.push('phương tiện vận chuyển');
            if (!data.detailOrder || data.detailOrder.length === 0) missingFields.push('đơn hàng');

            if (missingFields.length > 0) {
                message.error(`Thiếu thông tin: ${missingFields.join(', ')}`);
                return;
            }

            // Log data để kiểm tra
            console.log('Final data to submit:', data);
            setLoading(true);

            try {
                // Gọi API tạo đơn
                const response = await requestCreateOrderLclToFcl(data);
                console.log('API response:', response);
                message.success('Tạo đơn hàng thành công');
                onClose();
            } catch (error) {
                console.error('API error:', error);
                message.error('Lỗi khi tạo đơn hàng: ' + (error.message || 'Đã có lỗi xảy ra'));
            } finally {
                setLoading(false);
            }
        } catch (error) {
            console.error('Form validation error:', error);
            if (error.errorFields) {
                // Hiển thị lỗi cụ thể từ form validation
                const errorMessages = error.errorFields
                    .map((field) => `${field.name}: ${field.errors.join(', ')}`)
                    .join('; ');
                message.error('Lỗi validation: ' + errorMessages);
            } else {
                // Lỗi từ API hoặc lỗi khác
                message.error('Lỗi khi tạo đơn hàng: ' + (error.message || 'Đã có lỗi xảy ra'));
            }
        }
    };

    // Các bước trong form
    const steps = [
        {
            title: 'Địa chỉ',
            icon: <FileTextOutlined />,
            content: (
                <Space direction="vertical" style={{ width: '100%' }}>
                    <Form.Item
                        name="pickupAddress"
                        label="Địa chỉ lấy hàng"
                        rules={[{ required: true, message: 'Vui lòng chọn địa chỉ lấy hàng!' }]}
                    >
                        <Select
                            placeholder="Chọn địa chỉ lấy hàng"
                            onChange={handlePickupChange}
                            options={
                                dataCity?.map((city) => ({
                                    value: city.name,
                                    label: city.name,
                                })) || []
                            }
                            showSearch
                            filterOption={(input, option) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                        />
                    </Form.Item>

                    <Form.Item
                        name="dropoffAddress"
                        label="Địa chỉ giao hàng"
                        rules={[{ required: true, message: 'Vui lòng chọn địa chỉ giao hàng!' }]}
                    >
                        <Select
                            placeholder="Chọn địa chỉ giao hàng"
                            disabled={!form.getFieldValue('pickupAddress')}
                            options={
                                dataCity
                                    ?.filter((city) => city.name !== form.getFieldValue('pickupAddress'))
                                    .map((city) => ({
                                        value: city.name,
                                        label: city.name,
                                    })) || []
                            }
                            showSearch
                            filterOption={(input, option) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                        />
                    </Form.Item>
                </Space>
            ),
        },
        {
            title: 'Vận chuyển',
            icon: <CarOutlined />,
            content: (
                <Space direction="vertical" style={{ width: '100%' }}>
                    <Form.Item
                        name="transportProviderId"
                        label="Nhà vận chuyển"
                        rules={[{ required: true, message: 'Vui lòng chọn nhà vận chuyển!' }]}
                    >
                        <Select
                            placeholder="Chọn nhà vận chuyển"
                            onChange={handleProviderSelect}
                            options={transportProviders.map((provider) => ({
                                value: provider._id,
                                label: provider.name,
                            }))}
                            showSearch
                            filterOption={(input, option) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                        />
                    </Form.Item>

                    <Form.Item
                        name="containerSize"
                        label="Phương tiện vận chuyển"
                        rules={[{ required: true, message: 'Vui lòng chọn phương tiện!' }]}
                    >
                        <Select
                            placeholder="Chọn phương tiện"
                            disabled={vehicles.length === 0}
                            onChange={handleVehicleSelect}
                            options={vehicles.map((vehicle) => ({
                                value: vehicle.containerSize,
                                label: (
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span>{vehicle.driverName}</span>
                                        <span>
                                            {vehicle.containerSize} - {typeContainer[vehicle.containerType]?.label}
                                        </span>
                                    </div>
                                ),
                            }))}
                        />
                    </Form.Item>
                </Space>
            ),
        },
        {
            title: 'Chọn đơn hàng',
            icon: <ContainerOutlined />,
            content: (
                <>
                    <Form.Item
                        name="selectedOrders"
                        label="Chọn đơn hàng LCL"
                        rules={[{ required: true, message: 'Vui lòng chọn ít nhất một đơn hàng!' }]}
                    >
                        <Select
                            mode="multiple"
                            placeholder="Chọn đơn hàng cần ghép"
                            style={{ width: '100%' }}
                            onChange={handleSelectedOrdersChange}
                            options={availableOrders.map((order) => ({
                                value: order._id,
                                label: `Đơn #${order._id} - ${order.gpOrder} GP`,
                            }))}
                            showSearch
                            filterOption={(input, option) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                        />
                    </Form.Item>
                    <Form.Item label="Thông tin container">
                        <div style={{ background: '#f5f5f5', padding: '16px', borderRadius: '8px' }}>
                            <Space size="large">
                                <Text>
                                    Tổng: <Text strong>{calculateGP().total} GP</Text>
                                </Text>
                                <Text>
                                    Đã dùng: <Text type="warning">{calculateGP().used} GP</Text>
                                </Text>
                                <Text>
                                    Còn lại:{' '}
                                    <Text type={calculateGP().remaining < 0 ? 'danger' : 'success'}>
                                        {calculateGP().remaining} GP
                                    </Text>
                                </Text>
                            </Space>
                        </div>
                    </Form.Item>
                </>
            ),
        },
    ];

    // Xử lý chuyển bước
    const handleNext = async () => {
        if (currentStep === 0) {
            handleAddressSubmit();
        } else {
            setCurrentStep(currentStep + 1);
        }
    };

    const handlePrev = () => {
        setCurrentStep(currentStep - 1);
    };

    return (
        <Modal
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ContainerOutlined />
                    <span>Tạo đơn hàng ghép LCL</span>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={null}
            width={800}
        >
            <Spin spinning={loading}>
                <Steps current={currentStep} items={steps} style={{ marginBottom: 24 }} />

                <Form form={form} layout="vertical" onValuesChange={updateFormState}>
                    {steps[currentStep].content}

                    <div style={{ marginTop: 24, textAlign: 'right' }}>
                        {currentStep > 0 && (
                            <Button style={{ marginRight: 8 }} onClick={handlePrev}>
                                Quay lại
                            </Button>
                        )}
                        {currentStep < steps.length - 1 && (
                            <Button type="primary" onClick={handleNext}>
                                Tiếp tục
                            </Button>
                        )}
                        {currentStep === steps.length - 1 && (
                            <Button type="primary" onClick={handleSubmit} disabled={calculateGP().remaining < 0}>
                                Tạo đơn
                            </Button>
                        )}
                    </div>
                </Form>
            </Spin>
        </Modal>
    );
};

export default CreateOrderModal;
