import React from 'react';
import { Modal, Button, Descriptions, Tag } from 'antd';
import classNames from 'classnames/bind';
import styles from './OrderDetailModal.module.scss';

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

function OrderDetailModal({ visible, order, onClose }) {
    return (
        <Modal
            title="Chi tiết đơn hàng"
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="close" onClick={onClose}>
                    Đóng
                </Button>,
            ]}
            width={800}
        >
            {order && (
                <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="Mã đơn hàng" span={2}>
                        {order._id}
                    </Descriptions.Item>
                    <Descriptions.Item label="Trạng thái" span={2}>
                        <Tag className={cx(statusColors[order.status])}>{statusLabels[order.status]}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Loại hàng" span={2}>
                        <Tag className={cx(goodTypeColors[order.goodType])}>{goodTypeLabels[order.goodType]}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Khối lượng" span={2}>
                        {order.weight} kg
                    </Descriptions.Item>
                    <Descriptions.Item label="Kích thước" span={2}>
                        {order.length} x {order.width} x {order.height} cm
                    </Descriptions.Item>
                    <Descriptions.Item label="Địa chỉ lấy hàng" span={2}>
                        {order.pickupAddress}
                    </Descriptions.Item>
                    <Descriptions.Item label="Địa chỉ giao hàng" span={2}>
                        {order.dropoffAddress}
                    </Descriptions.Item>
                    <Descriptions.Item label="Ngày tạo" span={2}>
                        {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </Descriptions.Item>
                    <Descriptions.Item label="Cập nhật lần cuối" span={2}>
                        {new Date(order.updatedAt).toLocaleString('vi-VN')}
                    </Descriptions.Item>
                </Descriptions>
            )}
        </Modal>
    );
}

export default OrderDetailModal;
