import React, { useEffect, useState } from 'react';
import { Input, Button, Select, message } from 'antd';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
import styles from './FCLOrderManagement.module.scss';
import FCLOrderTable from '../FCLOrderTable/FCLOrderTable';

const cx = classNames.bind(styles);

// Import mock FCL data

const { Search } = Input;

function FCLOrderManagement({ onViewDetails }) {
    const [searchText, setSearchText] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [fclOrders, setFclOrders] = useState([]);

    const handleSearch = (value) => {
        setSearchText(value);
    };

    const handleStatusChange = (value) => {
        setSelectedStatus(value);
    };

    const filteredFCLData = fclOrders.filter((order) => {
        const matchesSearch =
            searchText === '' ||
            order.pickupAddress.toLowerCase().includes(searchText.toLowerCase()) ||
            order.dropoffAddress.toLowerCase().includes(searchText.toLowerCase());
        const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
        return matchesSearch && matchesStatus;
    });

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
                    <Select
                        defaultValue="all"
                        style={{ width: 200 }}
                        size="middle"
                        onChange={handleStatusChange}
                        options={[
                            { value: 'all', label: 'Tất cả trạng thái' },
                            { value: 'pending', label: 'Chờ xử lý' },
                            { value: 'inProgress', label: 'Đang xử lý' },
                            { value: 'completed', label: 'Hoàn thành' },
                            { value: 'cancelled', label: 'Đã hủy' },
                        ]}
                    />
                </div>
            </div>

            <FCLOrderTable data={filteredFCLData} onViewDetails={onViewDetails} />
        </div>
    );
}

export default FCLOrderManagement;
