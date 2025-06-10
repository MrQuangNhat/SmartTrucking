import React from 'react';
import { Modal, Form, Input, Button, InputNumber, Space, Divider, message } from 'antd';
import { DollarOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
import styles from './PriceInputModal.module.scss';
import { requestUpdatePriceOrderLcl } from '../../../../config/request';

const cx = classNames.bind(styles);

function PriceInputModal({ visible, order, onClose }) {
    const [form] = Form.useForm();

    const handleSubmit = async () => {
        const values = await form.validateFields();
        const data = {
            idOrder: order._id,
            price: values.shippingPrice,
        };
        try {
            const res = await requestUpdatePriceOrderLcl(data);
            message.success(res.message);
            form.resetFields();
            onClose();
        } catch (error) {
            message.error(error.message);
        }
    };

    return (
        <Modal title="Nhập giá vận chuyển" open={visible} onCancel={onClose} footer={null} width={600}>
            {order && (
                <div className={cx('price-input-modal')}>
                    <div className={cx('order-info')}>
                        <div className={cx('info-item')}>
                            <span className={cx('label')}>Mã đơn hàng:</span>
                            <span className={cx('value')}>{order._id}</span>
                        </div>
                        <div className={cx('info-item')}>
                            <span className={cx('label')}>Khối lượng:</span>
                            <span className={cx('value')}>{order.weight} kg</span>
                        </div>
                        <div className={cx('info-item')}>
                            <span className={cx('label')}>Kích thước:</span>
                            <span className={cx('value')}>
                                {order.length} x {order.width} x {order.height} cm
                            </span>
                        </div>
                    </div>

                    <Divider />

                    <Form form={form} layout="vertical" className={cx('price-form')}>
                        <Form.Item
                            label="Giá vận chuyển (VNĐ)"
                            name="shippingPrice"
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng nhập giá vận chuyển',
                                },
                            ]}
                        >
                            <InputNumber
                                className={cx('price-input')}
                                style={{ width: '100%' }}
                                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                                prefix={<DollarOutlined />}
                                placeholder="Nhập giá vận chuyển"
                                size="large"
                            />
                        </Form.Item>

                        <Form.Item className={cx('form-actions')}>
                            <Space size="middle" className={cx('button-group')}>
                                <Button size="large" onClick={onClose}>
                                    Hủy
                                </Button>
                                <Button type="primary" size="large" htmlType="submit" onClick={handleSubmit}>
                                    Xác nhận
                                </Button>
                            </Space>
                        </Form.Item>
                    </Form>
                </div>
            )}
        </Modal>
    );
}

export default PriceInputModal;
