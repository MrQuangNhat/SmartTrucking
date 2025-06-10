import React, { useEffect, useState } from 'react';
import {
    Table,
    Button,
    Modal,
    Form,
    Input,
    Select,
    InputNumber,
    Switch,
    Space,
    Popconfirm,
    Typography,
    Tag,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
import styles from './VehicleManagement.module.scss';
import { requestGetAllVehicles } from '../../../../config/request';

const cx = classNames.bind(styles);

const containerTypeLabels = {
    dry: 'Hàng khô',
    refrigerated: 'Hàng lạnh',
    hazardous: 'Hàng nguy hiểm',
};

const containerTypeColors = {
    dry: 'container-type-tag-dry',
    refrigerated: 'container-type-tag-refrigerated',
    hazardous: 'container-type-tag-hazardous',
};

// Mock data for providers
const providers = [
    { id: '60d5f8b9b9e9c83d48b021e4', name: 'Công ty vận tải A' },
    { id: '60d5f8b9b9e9c83d48b021e5', name: 'Công ty vận tải B' },
    { id: '60d5f8b9b9e9c83d48b021e6', name: 'Công ty vận tải C' },
];

function VehicleManagement() {
    const [vehicles, setVehicles] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetAllVehicles();
            setVehicles(res.metadata);
        };
        fetchData();
    }, []);

    // Columns for the table
    const columns = [
        {
            title: 'Biển số xe',
            dataIndex: 'plateNumber',
            key: 'plateNumber',
        },
        {
            title: 'Tên tài xế',
            dataIndex: 'driverName',
            key: 'driverName',
        },
        {
            title: 'Loại container',
            dataIndex: 'containerType',
            key: 'containerType',
            render: (type) => <Tag className={cx(containerTypeColors[type])}>{containerTypeLabels[type]}</Tag>,
        },
        {
            title: 'Kích thước',
            dataIndex: 'containerSize',
            key: 'containerSize',
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                let color = status === 'available' ? 'green' : status === 'busy' ? 'blue' : 'red';
                let text = status === 'available' ? 'Sẵn sàng' : status === 'busy' ? 'Đang bận' : 'Bảo trì';
                return <Typography.Text style={{ color }}>{text}</Typography.Text>;
            },
        },
        {
            title: 'Thao tác',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button type="primary" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                        Sửa
                    </Button>
                    <Popconfirm
                        title="Xác nhận xóa?"
                        description="Bạn có chắc muốn xóa xe này không?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Button danger icon={<DeleteOutlined />}>
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        setEditingVehicle(null);
        form.resetFields();
    };

    const handleAdd = () => {
        form.resetFields();
        setEditingVehicle(null);
        showModal();
    };

    const handleEdit = (vehicle) => {
        setEditingVehicle(vehicle);
        form.setFieldsValue({
            ...vehicle,
        });
        showModal();
    };

    const handleDelete = (id) => {
        setVehicles(vehicles.filter((vehicle) => vehicle.id !== id));
    };

    const handleFormSubmit = () => {
        form.validateFields().then((values) => {
            if (editingVehicle) {
                // Update existing vehicle
                setVehicles(
                    vehicles.map((vehicle) =>
                        vehicle.id === editingVehicle.id ? { ...values, id: editingVehicle.id } : vehicle,
                    ),
                );
            } else {
                // Add new vehicle
                const newVehicle = {
                    ...values,
                    id: `${Date.now()}`,
                };
                setVehicles([...vehicles, newVehicle]);
            }
            handleCancel();
        });
    };

    return (
        <div className={cx('vehicle-management')}>
            <div className={cx('header')}>
                <Typography.Title level={2}>Quản lý xe vận chuyển</Typography.Title>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    Thêm xe mới
                </Button>
            </div>

            <Table
                dataSource={vehicles}
                columns={columns}
                rowKey="id"
                pagination={{ pageSize: 10 }}
                className={cx('vehicle-table')}
            />

            <Modal
                title={editingVehicle ? 'Sửa thông tin xe' : 'Thêm xe mới'}
                open={isModalVisible}
                onCancel={handleCancel}
                onOk={handleFormSubmit}
                width={800}
                destroyOnClose
            >
                <Form
                    form={form}
                    layout="vertical"
                    initialValues={{
                        status: 'available',
                        canLiftContainer: false,
                    }}
                >
                    <Typography.Title level={4}>Thông tin xe</Typography.Title>
                    <Form.Item
                        name="plateNumber"
                        label="Biển số xe"
                        rules={[{ required: true, message: 'Vui lòng nhập biển số xe!' }]}
                    >
                        <Input placeholder="Nhập biển số xe" />
                    </Form.Item>

                    <Form.Item
                        name="containerType"
                        label="Loại container"
                        rules={[{ required: true, message: 'Vui lòng chọn loại container!' }]}
                    >
                        <Select placeholder="Chọn loại container">
                            <Select.Option value="Dry">Dry</Select.Option>
                            <Select.Option value="Refrigerated">Refrigerated</Select.Option>
                            <Select.Option value="Open Top">Open Top</Select.Option>
                            <Select.Option value="Flat Rack">Flat Rack</Select.Option>
                            <Select.Option value="Tank">Tank</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="containerSize"
                        label="Kích thước container"
                        rules={[{ required: true, message: 'Vui lòng chọn kích thước container!' }]}
                    >
                        <Select placeholder="Chọn kích thước container">
                            <Select.Option value="20ft">20ft</Select.Option>
                            <Select.Option value="40ft">40ft</Select.Option>
                            <Select.Option value="40ft HC">40ft HC</Select.Option>
                            <Select.Option value="45ft HC">45ft HC</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="maxLoadKg"
                        label="Trọng lượng tối đa (kg)"
                        rules={[{ required: true, message: 'Vui lòng nhập trọng lượng tối đa!' }]}
                    >
                        <InputNumber min={1000} max={50000} style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item name="canLiftContainer" label="Có thể nâng container" valuePropName="checked">
                        <Switch />
                    </Form.Item>

                    <Form.Item
                        name="providerId"
                        label="Nhà cung cấp"
                        rules={[{ required: true, message: 'Vui lòng chọn nhà cung cấp!' }]}
                    >
                        <Select placeholder="Chọn nhà cung cấp">
                            {providers.map((provider) => (
                                <Select.Option key={provider.id} value={provider.id}>
                                    {provider.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="status"
                        label="Trạng thái"
                        rules={[{ required: true, message: 'Vui lòng chọn trạng thái!' }]}
                    >
                        <Select placeholder="Chọn trạng thái">
                            <Select.Option value="available">Sẵn sàng</Select.Option>
                            <Select.Option value="busy">Đang bận</Select.Option>
                            <Select.Option value="maintenance">Bảo trì</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item name="currentLocation" label="Vị trí hiện tại">
                        <Input placeholder="Nhập vị trí hiện tại của xe" />
                    </Form.Item>

                    <Typography.Title level={4}>Thông tin tài xế</Typography.Title>
                    <Form.Item
                        name="driverName"
                        label="Tên tài xế"
                        rules={[{ required: true, message: 'Vui lòng nhập tên tài xế!' }]}
                    >
                        <Input placeholder="Nhập tên tài xế" />
                    </Form.Item>

                    <Form.Item
                        name="driverPhone"
                        label="Số điện thoại tài xế"
                        rules={[{ required: true, message: 'Vui lòng nhập số điện thoại tài xế!' }]}
                    >
                        <Input placeholder="Nhập số điện thoại tài xế" />
                    </Form.Item>

                    <Form.Item
                        name="driverLicense"
                        label="Giấy phép lái xe"
                        rules={[{ required: true, message: 'Vui lòng nhập số giấy phép lái xe!' }]}
                    >
                        <Input placeholder="Nhập số giấy phép lái xe" />
                    </Form.Item>

                    <Form.Item
                        name="driverIdentity"
                        label="Số CMND/CCCD"
                        rules={[{ required: true, message: 'Vui lòng nhập số CMND/CCCD!' }]}
                    >
                        <Input placeholder="Nhập số CMND/CCCD của tài xế" />
                    </Form.Item>

                    <Form.Item name="driverNote" label="Ghi chú về tài xế">
                        <Input.TextArea placeholder="Nhập ghi chú về tài xế" rows={2} />
                    </Form.Item>

                    <Form.Item name="notes" label="Ghi chú chung">
                        <Input.TextArea placeholder="Nhập ghi chú chung về xe" rows={2} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}

export default VehicleManagement;
