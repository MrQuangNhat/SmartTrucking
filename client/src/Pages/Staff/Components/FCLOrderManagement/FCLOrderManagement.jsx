import React, { useEffect, useState } from 'react';
import { Input, Button, Select, message, Modal } from 'antd';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
import styles from './FCLOrderManagement.module.scss';
import FCLOrderTable from '../FCLOrderTable/FCLOrderTable';
import { requestAddVehicleToShipmentRequest, requestFilterVehicles } from '../../../../config/request';

const cx = classNames.bind(styles);

// Import mock FCL data

const { Search } = Input;
const { Option } = Select;

const containerTypeLabels = {
    dry: 'Hàng khô',
    refrigerated: 'Hàng lạnh',
    hazardous: 'Hàng nguy hiểm',
};

function FCLOrderManagement({ onViewDetails }) {
    const [searchText, setSearchText] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [fclOrders, setFclOrders] = useState([]);
    const [isVehicleModalVisible, setIsVehicleModalVisible] = useState(false);
    const [availableVehicles, setAvailableVehicles] = useState([]);
    const [selectedVehicleId, setSelectedVehicleId] = useState(null);
    const [currentShipmentId, setCurrentShipmentId] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSearch = (value) => {
        setSearchText(value);
    };

    const filteredFCLData = fclOrders.filter((order) => {
        const matchesSearch =
            searchText === '' ||
            order.pickupAddress.toLowerCase().includes(searchText.toLowerCase()) ||
            order.dropoffAddress.toLowerCase().includes(searchText.toLowerCase());
        const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
        return matchesSearch && matchesStatus;
    });

    const showVehicleModal = async (shipmentId) => {
        setCurrentShipmentId(shipmentId);
        setLoading(true);
        try {
            const response = await requestFilterVehicles({
                shipmentRequestId: shipmentId,
            });
            if (response.metadata) {
                setAvailableVehicles(response.metadata);
            }
            setIsVehicleModalVisible(true);
        } catch (error) {
            message.error('Failed to load available vehicles');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleVehicleModalCancel = () => {
        setIsVehicleModalVisible(false);
        setSelectedVehicleId(null);
    };

    const handleVehicleSelect = (value) => {
        setSelectedVehicleId(value);
    };

    const handleVehicleAssign = async () => {
        if (!selectedVehicleId) {
            message.warning('Please select a vehicle');
            return;
        }
        setLoading(true);
        try {
            await requestAddVehicleToShipmentRequest({
                shipmentRequestId: currentShipmentId,
                vehicleId: selectedVehicleId,
            });
            message.success('Gắn xe thành công');
            handleVehicleModalCancel();
        } catch (error) {
            message.error('Gắn xe thất bại');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={cx('fcl-management')}>
            <div className={cx('table-header')}>
                <div className={cx('search-section')}>
                    <Search
                        placeholder="Tìm kiếm theo địa chỉ"
                        allowClear
                        enterButton={<SearchOutlined />}
                        size="middle"
                        onSearch={handleSearch}
                        style={{ width: 300 }}
                    />
                </div>
            </div>

            <FCLOrderTable data={filteredFCLData} onViewDetails={onViewDetails} onAssignVehicle={showVehicleModal} />

            <Modal
                title="Gắn xe vào đơn hàng"
                open={isVehicleModalVisible}
                onCancel={handleVehicleModalCancel}
                footer={[
                    <Button key="cancel" onClick={handleVehicleModalCancel}>
                        Hủy bỏ
                    </Button>,
                    <Button key="assign" type="primary" loading={loading} onClick={handleVehicleAssign}>
                        Xác nhận
                    </Button>,
                ]}
            >
                <div style={{ marginBottom: 16 }}>
                    <p>Chọn xe để gắn vào đơn hàng:</p>
                    <Select
                        style={{ width: '100%' }}
                        placeholder="Chọn xe"
                        onChange={handleVehicleSelect}
                        loading={loading}
                    >
                        {availableVehicles.map((vehicle) => (
                            <Option key={vehicle._id} value={vehicle._id}>
                                {vehicle.driverName} - {vehicle.containerSize} -{' '}
                                {containerTypeLabels[vehicle.containerType]}
                            </Option>
                        ))}
                    </Select>
                </div>
            </Modal>
        </div>
    );
}

export default FCLOrderManagement;
