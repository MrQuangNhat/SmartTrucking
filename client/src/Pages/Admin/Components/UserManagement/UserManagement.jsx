import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Popconfirm, message, Typography, Avatar, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons';
import './UserManagement.scss';
import { requestDeleteUserAdmin, requestGetUsersAdmin, requestUpdateUserAdmin } from '../../../../config/request';

const { Title } = Typography;
const { Option } = Select;
const { Search } = Input;

// Mock data based on the users model

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');
    const [filteredRole, setFilteredRole] = useState(null);

    const fetchUsers = async () => {
        const res = await requestGetUsersAdmin();
        setUsers(res.metadata);
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const getRoleLabel = (role) => {
        switch (role) {
            case 'admin':
                return 'Quản trị viên';
            case 'providerAdmin':
                return 'Quản lý nhà vận chuyển';
            case 'staff':
                return 'Nhân viên';
            default:
                return 'Khách hàng';
        }
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 'admin':
                return 'red';
            case 'providerAdmin':
                return 'blue';
            case 'staff':
                return 'purple';
            default:
                return 'green';
        }
    };

    const columns = [
        {
            title: 'Người dùng',
            key: 'user',
            render: (_, record) => (
                <div className="user-info">
                    <Avatar src={record.avatar} icon={<UserOutlined />} size={40} />
                    <div className="user-details">
                        <div className="user-name">{record.fullName}</div>
                        <div className="user-email">{record.email}</div>
                    </div>
                </div>
            ),
        },
        {
            title: 'Số điện thoại',
            dataIndex: 'phone',
            key: 'phone',
        },
        {
            title: 'Vai trò',
            dataIndex: 'role',
            key: 'role',
            render: (role) => <Tag color={getRoleColor(role)}>{getRoleLabel(role)}</Tag>,
        },
        {
            title: 'Thao tác',
            key: 'actions',
            render: (_, record) => (
                <Space size="middle">
                    <Button type="primary" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                        Sửa
                    </Button>
                    <Popconfirm
                        title="Bạn có chắc chắn muốn xóa người dùng này?"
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

    const handleEdit = (user) => {
        setEditingUser(user);
        form.setFieldsValue({
            ...user,
            password: '••••••••', // Placeholder for password
        });
        setIsModalVisible(true);
    };

    const handleDelete = async (id) => {
        try {
            await requestDeleteUserAdmin({
                id,
            });
            await fetchUsers();
            message.success('Đã xóa người dùng thành công');
        } catch (error) {
            message.error('Đã xảy ra lỗi khi xóa người dùng');
        }
    };

    const handleModalOk = () => {
        form.validateFields()
            .then(async (values) => {
                // Don't update password if it's the placeholder
                if (values.password === '••••••••') {
                    delete values.password;
                }

                if (editingUser) {
                    await requestUpdateUserAdmin({
                        id: editingUser._id,
                        ...values,
                    });
                    await fetchUsers();
                    message.success('Cập nhật người dùng thành công');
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

    const handleSearch = (value) => {
        setSearchText(value);
    };

    // Filter data based on search and role filter
    const filteredData = users.filter((user) => {
        const matchesSearch = searchText
            ? user.fullName.toLowerCase().includes(searchText.toLowerCase()) ||
              user.email.toLowerCase().includes(searchText.toLowerCase())
            : true;

        const matchesRole = filteredRole ? user.role === filteredRole : true;

        return matchesSearch && matchesRole;
    });

    return (
        <div className="user-management">
            <div className="header">
                <Title level={4}>Quản Lý Người Dùng</Title>
            </div>

            <div className="filter-section">
                <Search
                    placeholder="Tìm theo tên hoặc email"
                    allowClear
                    onSearch={handleSearch}
                    style={{ width: 300 }}
                />
            </div>

            <Table dataSource={filteredData} columns={columns} rowKey="id" pagination={{ pageSize: 10 }} />

            <Modal
                title={editingUser ? 'Sửa Thông Tin Người Dùng' : 'Thêm Người Dùng Mới'}
                open={isModalVisible}
                onOk={handleModalOk}
                onCancel={handleModalCancel}
                width={600}
            >
                <Form form={form} layout="vertical" initialValues={{ role: 'customer' }}>
                    <Form.Item
                        name="fullName"
                        label="Họ và Tên"
                        rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
                    >
                        <Input placeholder="Nhập họ và tên" disabled={editingUser} />
                    </Form.Item>

                    <Form.Item
                        name="email"
                        label="Email"
                        rules={[
                            { required: true, message: 'Vui lòng nhập địa chỉ email' },
                            { type: 'email', message: 'Vui lòng nhập email hợp lệ' },
                        ]}
                    >
                        <Input placeholder="Nhập địa chỉ email" disabled={editingUser} />
                    </Form.Item>

                    <Form.Item
                        name="phone"
                        label="Số Điện Thoại"
                        rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
                    >
                        <Input placeholder="Nhập số điện thoại" disabled={editingUser} />
                    </Form.Item>

                    <Form.Item
                        name="role"
                        label="Vai Trò"
                        rules={[{ required: true, message: 'Vui lòng chọn vai trò' }]}
                    >
                        <Select placeholder="Chọn vai trò">
                            <Option value="customer">Khách hàng</Option>
                            <Option value="providerAdmin">Quản lý nhà vận chuyển</Option>
                            <Option value="staff">Nhân viên</Option>
                            <Option value="admin">Quản trị viên</Option>
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default UserManagement;
