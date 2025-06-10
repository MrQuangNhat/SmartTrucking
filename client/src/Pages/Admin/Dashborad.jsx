import React, { useState } from 'react';
import { Layout, Menu, theme } from 'antd';
import { UserOutlined, DollarOutlined, CarOutlined, DashboardOutlined } from '@ant-design/icons';
import TransportProviderManagement from './Components/TransportProviderManagement/TransportProviderManagement';
import PriceManagement from './Components/PriceManagement/PriceManagement';
import UserManagement from './Components/UserManagement/UserManagement';
import './Dashboard.scss';

const { Header, Content, Sider } = Layout;

function DashBroad() {
    const [selectedMenuKey, setSelectedMenuKey] = useState('dashboard');
    const { token } = theme.useToken();

    const renderContent = () => {
        switch (selectedMenuKey) {
            case 'transportProviders':
                return <TransportProviderManagement />;
            case 'prices':
                return <PriceManagement />;
            case 'users':
                return <UserManagement />;
            default:
                return (
                    <div className="welcome-dashboard">
                        <h1>Chào Mừng Đến Với Trang Quản Trị</h1>
                        <p>Chọn một tùy chọn từ menu để quản lý hệ thống của bạn</p>
                    </div>
                );
        }
    };

    return (
        <Layout className="admin-dashboard">
            <Header className="admin-header">
                <div className="logo">Quản Trị Logistics</div>
            </Header>
            <Layout>
                <Sider width={250} theme="light">
                    <Menu
                        mode="inline"
                        selectedKeys={[selectedMenuKey]}
                        style={{ height: '100%' }}
                        onClick={({ key }) => setSelectedMenuKey(key)}
                        items={[
                            {
                                key: 'dashboard',
                                icon: <DashboardOutlined />,
                                label: 'Trang Chủ',
                            },
                            {
                                key: 'transportProviders',
                                icon: <CarOutlined />,
                                label: 'Nhà Vận Chuyển',
                            },
                            {
                                key: 'prices',
                                icon: <DollarOutlined />,
                                label: 'Quản Lý Giá',
                            },
                            {
                                key: 'users',
                                icon: <UserOutlined />,
                                label: 'Quản Lý Người Dùng',
                            },
                        ]}
                    />
                </Sider>
                <Layout className="content-layout">
                    <Content className="main-content">{renderContent()}</Content>
                </Layout>
            </Layout>
        </Layout>
    );
}

export default DashBroad;
