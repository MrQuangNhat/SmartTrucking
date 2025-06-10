import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, Space, Tooltip } from 'antd';
import { EyeOutlined, TruckOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
import styles from './FCLOrderTable.module.scss';
import { requestGetAllOrderFCL, requestGetOrderStaff } from '../../../../config/request';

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

function FCLOrderTable({ onViewDetails, onAssignVehicle }) {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await requestGetAllOrderFCL();
                setOrders(res.metadata);
            } catch (error) {
                console.error('Error fetching FCL orders:', error);
            }
        };
        fetchData();
    }, []);

    const columns = [
        {
            title: 'Mã đơn hàng',
            dataIndex: '_id',
            key: '_id',
            width: 130,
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
                    {!record.vehicleId && (
                        <Tooltip title="Chọn xe vận chuyển">
                            <Button
                                type="primary"
                                size="small"
                                icon={<TruckOutlined />}
                                onClick={() => onAssignVehicle(record._id)}
                                className={cx('price-button')}
                            />
                        </Tooltip>
                    )}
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
