import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Space, Popconfirm, message, Typography, Select } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import './PriceManagement.scss';
import {
    requestCreateAdminRoutePrices,
    requestDeleteAdminRoutePrices,
    requestGetAdminRoutePrices,
    requestUpdateAdminRoutePrices,
} from '../../../../config/request';

const { Title } = Typography;
const { TextArea } = Input;

const containerTypes = [
    { text: 'dry', value: 'Hàng khô' },
    { text: 'refrigerated', value: 'Hàng lạnh' },
    { text: 'hazardous', value: 'Hàng dễ vỡ' },
];

// Mock data based on the adminRoutePrices model

const PriceManagement = () => {
    const [prices, setPrices] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingPrice, setEditingPrice] = useState(null);
    const [form] = Form.useForm();

    const fetchPrices = async () => {
        const res = await requestGetAdminRoutePrices();
        setPrices(res.metadata);
    };

    useEffect(() => {
        fetchPrices();
    }, []);

    const columns = [
        {
            title: 'Loại Container',
            dataIndex: 'containerType',
            key: 'containerType',
            filters: [
                { text: 'Hàng khô', value: 'dry' },
                { text: 'Hàng lạnh', value: 'refrigerated' },
                { text: 'Hàng dễ vỡ', value: 'hazardous' },
            ],
            onFilter: (value, record) => record.containerType === value,
            render: (text) => {
                const containerType = containerTypes.find((item) => item.text === text);
                return containerType ? containerType.value : text;
            },
        },
        {
            title: 'Kích thước',
            dataIndex: 'containerSize',
            key: 'containerSize',
            filters: [
                { text: '20ft', value: '20ft' },
                { text: '40ft', value: '40ft' },
            ],
            onFilter: (value, record) => record.containerSize === value,
        },
        {
            title: 'Phí cơ bản (VNĐ)',
            dataIndex: 'baseFee',
            key: 'baseFee',
            sorter: (a, b) => a.baseFee - b.baseFee,
            render: (fee) => `${fee.toLocaleString()} VNĐ`,
        },
        {
            title: 'Giá/Km (VNĐ)',
            dataIndex: 'ratePerKm',
            key: 'ratePerKm',
            sorter: (a, b) => a.ratePerKm - b.ratePerKm,
            render: (rate) => `${rate.toLocaleString()} VNĐ`,
        },
        {
            title: 'Ghi chú',
            dataIndex: 'note',
            key: 'note',
            ellipsis: true,
        },
        {
            title: 'Thao tác',
            key: 'actions',
            width: 200,
            render: (_, record) => (
                <Space size="middle">
                    <Button type="primary" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                        Sửa
                    </Button>
                    <Popconfirm
                        title="Bạn có chắc chắn muốn xóa bảng giá này?"
                        onConfirm={() => handleDelete(record._id)}
                        okText="Có"
                        cancelText="Không"
                    >
                        <Button type="primary" danger icon={<DeleteOutlined />}>
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const handleAdd = () => {
        setEditingPrice(null);
        form.resetFields();
        setIsModalVisible(true);
    };

    const handleEdit = (price) => {
        setEditingPrice(price);
        form.setFieldsValue(price);
        setIsModalVisible(true);
    };

    const handleDelete = async (id) => {
        try {
            await requestDeleteAdminRoutePrices({
                id,
            });
            message.success('Đã xóa bảng giá thành công');
            fetchPrices();
        } catch (error) {
            message.error('Đã xảy ra lỗi khi xóa bảng giá');
        }
    };

    const handleModalOk = () => {
        form.validateFields()
            .then(async (values) => {
                if (editingPrice) {
                    // Update existing price
                    await requestUpdateAdminRoutePrices({
                        id: editingPrice._id,
                        ...values,
                    });
                    message.success('Cập nhật bảng giá thành công');
                } else {
                    await requestCreateAdminRoutePrices(values);
                    message.success('Thêm bảng giá mới thành công');
                }
                setIsModalVisible(false);
                fetchPrices();
            })
            .catch((info) => {
                console.log('Validate Failed:', info);
            });
    };

    const handleModalCancel = () => {
        setIsModalVisible(false);
    };

    return (
        <div className="price-management">
            <div className="header">
                <Title level={4}>Quản Lý Giá Vận Chuyển</Title>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    Thêm Bảng Giá
                </Button>
            </div>

            <Table dataSource={prices} columns={columns} rowKey="id" pagination={{ pageSize: 10 }} />

            <Modal
                title={editingPrice ? 'Sửa Bảng Giá' : 'Thêm Bảng Giá'}
                open={isModalVisible}
                onOk={handleModalOk}
                onCancel={handleModalCancel}
                width={600}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="containerType"
                        label="Loại Container"
                        rules={[{ required: true, message: 'Vui lòng nhập loại container' }]}
                    >
                        <Select
                            placeholder="Chọn loại container"
                            options={containerTypes.map((item) => ({
                                label: item.value,
                                value: item.text,
                            }))}
                        />
                    </Form.Item>

                    <Form.Item
                        name="containerSize"
                        label="Kích thước Container"
                        rules={[{ required: true, message: 'Vui lòng nhập kích thước container' }]}
                    >
                        <Input placeholder="Nhập kích thước container (VD: 20ft, 40ft)" />
                    </Form.Item>

                    <Form.Item
                        name="baseFee"
                        label="Phí cơ bản (VNĐ)"
                        rules={[{ required: true, message: 'Vui lòng nhập phí cơ bản' }]}
                    >
                        <InputNumber
                            min={0}
                            step={10}
                            precision={0}
                            style={{ width: '100%' }}
                            placeholder="Nhập phí cơ bản"
                            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="ratePerKm"
                        label="Giá theo km (VNĐ)"
                        rules={[{ required: true, message: 'Vui lòng nhập giá theo km' }]}
                    >
                        <InputNumber
                            min={0}
                            step={0.1}
                            precision={1}
                            style={{ width: '100%' }}
                            placeholder="Nhập giá theo km"
                            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="note"
                        label="Ghi chú"
                        rules={[{ required: true, message: 'Vui lòng nhập ghi chú' }]}
                    >
                        <TextArea rows={4} placeholder="Nhập thông tin bổ sung về bảng giá này" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default PriceManagement;
