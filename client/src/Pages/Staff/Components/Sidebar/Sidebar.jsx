import React from 'react';
import { Menu } from 'antd';
import { CarOutlined, TruckOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
import styles from './Sidebar.module.scss';

const cx = classNames.bind(styles);

const menuItems = [
    {
        key: 'lcl',
        icon: <CarOutlined />,
        label: 'Quản lý đơn hàng LCL',
    },
    {
        key: 'fcl',
        icon: <CarOutlined />,
        label: 'Quản lý đơn hàng FCL',
    },
    {
        key: 'vehicles',
        icon: <TruckOutlined />,
        label: 'Quản lý xe vận chuyển',
    },
];

function Sidebar({ activeKey = 'lcl', onSelect }) {
    return (
        <div className={cx('sidebar')}>
            <div className={cx('logo')}>
                <h1>LOGISTICS STAFF</h1>
            </div>
            <Menu
                theme="dark"
                mode="inline"
                selectedKeys={[activeKey]}
                defaultOpenKeys={['lcl']}
                items={menuItems}
                className={cx('menu-item')}
                onSelect={({ key }) => onSelect?.(key)}
            />
        </div>
    );
}

export default Sidebar;
