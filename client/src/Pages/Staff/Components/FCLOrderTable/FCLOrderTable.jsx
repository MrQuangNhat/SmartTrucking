import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, Space, Tooltip } from 'antd';
import { EyeOutlined, TruckOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
// import styles from './FCLOrderTable.module.scss';
import { requestGetOrderStaff } from '../../../../config/request';

const statusLabels = {
    pending: 'Chờ xử lý',
    inProgress: 'Đang xử lý',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
};

const statusColors = {
    pending: 'status-tag-pending',
    inProgress: 'status-tag-inProgress',
    completed: 'status-tag-completed',
    cancelled: 'status-tag-cancelled',
};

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

function FCLOrderTable({ data, onViewDetails }) {
    // Use the data prop if provided, otherwise use internal state
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        if (data) {
            setOrders(data);
        } else {
            // Fetch data if not provided via props
            const fetchData = async () => {
                try {
                    const res = await requestGetOrderStaff();
                    // Filter only FCL orders if API doesn't do it already
                    const fclOrders = res.metadata.filter((order) => order.type === 'fcl');
                    setOrders(fclOrders);
                } catch (error) {
                    console.error('Error fetching FCL orders:', error);
                }
            };
            fetchData();
        }
    }, [data]);

    const columns = [
        {
            title: 'Mã đơn hàng',
            dataIndex: '_id',
            key: '_id',
            width: 100,
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => <Tag className={cx(statusColors[status])}>{statusLabels[status]}</Tag>,
        },
        {
            title: 'Loại container',
            dataIndex: 'containerType',
            key: 'containerType',
            render: (type) => <Tag className={cx(containerTypeColors[type])}>{containerTypeLabels[type]}</Tag>,
        },
        {
            title: 'Kích thước container',
            dataIndex: 'containerSize',
            key: 'containerSize',
            render: (size) => `${size} feet`,
        },
        {
            title: 'Địa chỉ lấy hàng',
            dataIndex: 'pickupAddress',
            key: 'pickupAddress',
            ellipsis: true,
        },
        {
            title: 'Địa chỉ giao hàng',
            dataIndex: 'dropoffAddress',
            key: 'dropoffAddress',
            ellipsis: true,
        },
        {
            title: 'Ngày tạo',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date) => new Date(date).toLocaleDateString('vi-VN'),
            sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        },
        {
            title: 'Thao tác',
            key: 'actions',
            width: 180,
            render: (_, record) => (
                <Space size="small" className={cx('action-buttons')}>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            type="primary"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => onViewDetails(record)}
                            className={cx('view-button')}
                        />
                    </Tooltip>
                    <Tooltip title="Chọn xe vận chuyển">
                        <Button
                            type="primary"
                            size="small"
                            icon={<TruckOutlined />}
                            onClick={() => onViewDetails(record)}
                            className={cx('price-button')}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <Table
            columns={columns}
            dataSource={orders}
            rowKey="_id"
            size="small"
            pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => `Tổng ${total} đơn hàng`,
            }}
        />
    );
}

export default FCLOrderTable;
