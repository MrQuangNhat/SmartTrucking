import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, Space, Tooltip } from 'antd';
import { EyeOutlined, DollarOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
import styles from './OrderTable.module.scss';
import { requestGetOrderStaff } from '../../../../config/request';
import PriceInputModal from '../PriceInputModal/PriceInputModal';

const cx = classNames.bind(styles);

const statusLabels = {
    pending: 'Chờ xử lý',
    in_progress: 'Đang xử lý',
    completed: 'Hoàn thành',
};

const statusColors = {
    pending: 'status-tag-pending',
    in_progress: 'status-tag-in_progress',
    completed: 'status-tag-completed',
};

const goodTypeLabels = {
    dry: 'Hàng khô',
    refrigerated: 'Hàng lạnh',
    hazardous: 'Hàng nguy hiểm',
};

const goodTypeColors = {
    dry: 'good-type-tag-dry',
    refrigerated: 'good-type-tag-refrigerated',
    hazardous: 'good-type-tag-hazardous',
};

function OrderTable({ onViewDetails }) {
    const [data, setData] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isPriceModalVisible, setIsPriceModalVisible] = useState(false);

    const showPriceModal = (record) => {
        setSelectedOrder(record);
        setIsPriceModalVisible(true);
    };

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
            title: 'Loại hàng',
            dataIndex: 'goodType',
            key: 'goodType',
            render: (type) => <Tag className={cx(goodTypeColors[type])}>{goodTypeLabels[type]}</Tag>,
        },
        {
            title: 'Khối lượng (kg)',
            dataIndex: 'weight',
            key: 'weight',
            sorter: (a, b) => a.weight - b.weight,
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
                    <Tooltip title="Nhập giá vận chuyển">
                        <Button
                            type="primary"
                            size="small"
                            icon={<DollarOutlined />}
                            onClick={() => showPriceModal(record)}
                            className={cx('price-button')}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetOrderStaff();
            setData(res.metadata);
        };
        fetchData();
    }, []);

    return (
        <>
            <Table
                columns={columns}
                dataSource={data}
                rowKey="_id"
                size="small"
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `Tổng ${total} đơn hàng`,
                }}
            />
            <PriceInputModal
                visible={isPriceModalVisible}
                order={selectedOrder}
                onClose={() => setIsPriceModalVisible(false)}
            />
        </>
    );
}

export default OrderTable;
