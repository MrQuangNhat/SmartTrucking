import React, { useEffect, useState } from 'react';
import { Input, Button, Select, message, Tabs } from 'antd';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
import styles from './Staff.module.scss';
import mockShipmentOrders from '../../mockData/shipmentOrders';

import Sidebar from './Components/Sidebar/Sidebar';
import OrderTable from './Components/OrderTable/OrderTable';
import OrderDetailModal from './Components/OrderDetailModal/OrderDetailModal';
import CreateOrderModal from './Components/CreateOrderModal/CreateOrderModal';
import FCLOrderManagement from './Components/FCLOrderManagement/FCLOrderManagement';
import VehicleManagement from './Components/VehicleManagement';

import { requestGetOrderStaff } from '../../config/request';

const { Search } = Input;
const { TabPane } = Tabs;
const cx = classNames.bind(styles);

function Staff() {
    const [searchText, setSearchText] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
    const [activeTab, setActiveTab] = useState('lcl');

    const handleSearch = (value) => {
        setSearchText(value);
    };

    const handleStatusChange = (value) => {
        setSelectedStatus(value);
    };

    const showOrderDetails = (record) => {
        setSelectedOrder(record);
        setIsModalVisible(true);
    };

    const handleCreateOrder = (values) => {
        // Transform the selected orders into the format expected by the API
        const idOrderLcl = values.selectedOrders.map((orderId) => ({
            userId: 'mockUserId', // In real app, this would come from the actual order data
            idOrder: orderId,
        }));

        // Prepare the data to send to the API
        const orderData = {
            pickupAddress: values.pickupAddress,
            dropoffAddress: values.dropoffAddress,
            containerSize: values.containerSize,
            containerType: values.containerType,
            transportProviderId: values.transportProviderId,
            vehicleId: values.vehicleId,
            idOrderLcl,
        };

        // Here you would make the API call to create the order
        console.log('Creating order with data:', orderData);
        message.success('Tạo đơn hàng thành công');
    };

    const handleTabChange = (key) => {
        setActiveTab(key);
        setSelectedOrder(null); // Reset selected order when switching tabs
    };

    const filteredLCLData = mockShipmentOrders.filter((order) => {
        const matchesSearch =
            searchText === '' ||
            order.pickupAddress.toLowerCase().includes(searchText.toLowerCase()) ||
            order.dropoffAddress.toLowerCase().includes(searchText.toLowerCase());
        const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
        return matchesSearch && matchesStatus;
    });

    // Determine which modal to show based on the active tab and selected order type
    const renderOrderDetailModal = () => {
        if (!selectedOrder) return null;
    };

    return (
        <div className={cx('layout')}>
            <Sidebar activeKey={activeTab} onSelect={handleTabChange} />

            <div className={cx('main-content')}>
                <div className={cx('wrapper')}>
                    <div className={cx('page-header')}>
                        <Tabs activeKey={activeTab} onChange={handleTabChange}>
                            <TabPane tab="Quản lý đơn hàng LCL" key="lcl" />
                            <TabPane tab="Quản lý đơn hàng FCL" key="fcl" />
                            <TabPane tab="Quản lý xe vận chuyển" key="vehicles" />
                        </Tabs>
                    </div>

                    <div className={cx('content-section')}>
                        {activeTab === 'lcl' ? (
                            <>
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
                                    <div className={cx('button-section')}>
                                        <Button
                                            type="primary"
                                            icon={<PlusOutlined />}
                                            size="middle"
                                            onClick={() => setIsCreateModalVisible(true)}
                                        >
                                            Ghép đơn hàng
                                        </Button>
                                    </div>
                                </div>
                                <OrderTable data={filteredLCLData} onViewDetails={showOrderDetails} />
                            </>
                        ) : activeTab === 'fcl' ? (
                            <FCLOrderManagement onViewDetails={showOrderDetails} />
                        ) : (
                            <VehicleManagement />
                        )}
                    </div>
                </div>
            </div>

            {renderOrderDetailModal()}
            <CreateOrderModal
                visible={isCreateModalVisible}
                onClose={() => setIsCreateModalVisible(false)}
                onSubmit={handleCreateOrder}
            />
        </div>
    );
}

export default Staff;
