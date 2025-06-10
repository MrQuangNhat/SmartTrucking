import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Popconfirm, message, Typography } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import './TransportProviderManagement.scss';
import {
    requestDeleteTransportProvider,
    requestGetAllTransportProviders,
    requestUpdateTransportProviderStatus,
} from '../../../../config/request';

const { Title } = Typography;
const { Option } = Select;

const TransportProviderManagement = () => {
    const [providers, setProviders] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingProvider, setEditingProvider] = useState(null);

    const fetchTransportProviders = async () => {
        const res = await requestGetAllTransportProviders();
        setProviders(res.metadata);
    };
    const [form] = Form.useForm();

    useEffect(() => {
        fetchTransportProviders();
    }, []);

    const columns = [
        {
            title: 'Tên',
            dataIndex: 'name',
            key: 'name',
            sorter: (a, b) => a.name.localeCompare(b.name),
        },
        {
            title: 'Loại Pháp Lý',
            dataIndex: 'legalType',
            key: 'legalType',
        },
        {
            title: 'Mã Số Thuế',
            dataIndex: 'taxCode',
            key: 'taxCode',
        },
        {
            title: 'Địa Chỉ',
            dataIndex: 'address',
            key: 'address',
            ellipsis: true,
        },
        {
            title: 'Trạng Thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <span className={`status-tag ${status}`}>{status === 'active' ? 'Hoạt động' : 'Không hoạt động'}</span>
            ),
        },
        {
            title: 'Thao Tác',
            key: 'actions',
            render: (_, record) => (
                <Space size="middle">
                    <Button type="primary" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                        Sửa
                    </Button>
                    <Popconfirm
                        title="Bạn có chắc chắn muốn xóa nhà vận chuyển này?"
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
        setEditingProvider(null);
        form.resetFields();
        setIsModalVisible(true);
    };

    const handleEdit = (provider) => {
        setEditingProvider(provider);
        form.setFieldsValue(provider);
        setIsModalVisible(true);
    };

    const handleDelete = async (id) => {
        try {
            await requestDeleteTransportProvider({
                transportProviderId: id,
            });
            await fetchTransportProviders();
            message.success('Đã xóa nhà vận chuyển thành công');
        } catch (error) {
            message.error('Đã xảy ra lỗi khi xóa nhà vận chuyển');
        }
    };

    const handleModalOk = async () => {
        form.validateFields()
            .then(async (values) => {
                if (editingProvider) {
                    await requestUpdateTransportProviderStatus({
                        transportProviderId: editingProvider._id,
                        status: values.status,
                    });
                    await fetchTransportProviders();
                    message.success('Cập nhật nhà vận chuyển thành công');
                } else {
                    // Add new provider
                    const newProvider = {
                        id: String(Date.now()),
                        ...values,
                        createdAt: new Date().toISOString(),
                    };
                    setProviders([...providers, newProvider]);
                    message.success('Thêm nhà vận chuyển mới thành công');
                }
                setIsModalVisible(false);
            })
            .catch((info) => {
                console.log('Validate Failed:', info);
            });
    };

    const handleModalCancel = () => {
        setIsModalVisible(false);
    };

    return (
        <div className="transport-provider-management">
            <div className="header">
                <Title level={4}>Quản Lý Nhà Vận Chuyển</Title>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    Thêm Nhà Vận Chuyển
                </Button>
            </div>

            <Table dataSource={providers} columns={columns} rowKey="id" pagination={{ pageSize: 10 }} />

            <Modal
                title={editingProvider ? 'Sửa Nhà Vận Chuyển' : 'Thêm Nhà Vận Chuyển'}
                open={isModalVisible}
                onOk={handleModalOk}
                onCancel={handleModalCancel}
                width={700}
            >
                <Form form={form} layout="vertical" initialValues={{ status: 'active' }}>
                    <Form.Item
                        name="name"
                        label="Tên Nhà Vận Chuyển"
                        rules={[{ required: true, message: 'Vui lòng nhập tên nhà vận chuyển' }]}
                    >
                        <Input placeholder="Nhập tên nhà vận chuyển" disabled={editingProvider} />
                    </Form.Item>

                    <Form.Item
                        name="legalType"
                        label="Loại Pháp Lý"
                        rules={[{ required: true, message: 'Vui lòng chọn loại pháp lý' }]}
                    >
                        <Select placeholder="Chọn loại pháp lý" disabled={editingProvider}>
                            <Option value="Công ty Cổ phần">Công ty Cổ phần</Option>
                            <Option value="Công ty TNHH">Công ty TNHH</Option>
                            <Option value="Hợp danh">Hợp danh</Option>
                            <Option value="Doanh nghiệp Tư nhân">Doanh nghiệp Tư nhân</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="taxCode"
                        label="Mã Số Thuế"
                        rules={[{ required: true, message: 'Vui lòng nhập mã số thuế' }]}
                    >
                        <Input placeholder="Nhập mã số thuế" disabled={editingProvider} />
                    </Form.Item>

                    <Form.Item
                        name="address"
                        label="Địa Chỉ"
                        rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
                    >
                        <Input.TextArea rows={3} placeholder="Nhập địa chỉ đầy đủ" disabled={editingProvider} />
                    </Form.Item>

                    <Form.Item
                        name="status"
                        label="Trạng Thái"
                        rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
                    >
                        <Select placeholder="Chọn trạng thái">
                            <Option value="active">Hoạt động</Option>
                            <Option value="inactive">Không hoạt động</Option>
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default TransportProviderManagement;
