import React from 'react';
import { Menu } from 'antd';
import { CarOutlined } from '@ant-design/icons';
import classNames from 'classnames/bind';
import styles from './Sidebar.module.scss';

const cx = classNames.bind(styles);

const menuItems = [
    {
        key: 'shipments',
        icon: <CarOutlined />,
        label: 'Quản lý vận chuyển',
    },
];

function Sidebar() {
    return (
        <div className={cx('sidebar')}>
            <div className={cx('logo')}>
                <h1>LOGISTICS STAFF</h1>
            </div>
            <Menu
                theme="dark"
                mode="inline"
                defaultSelectedKeys={['shipments']}
                defaultOpenKeys={['shipments']}
                items={menuItems}
                className={cx('menu-item')}
            />
        </div>
    );
}

export default Sidebar;
