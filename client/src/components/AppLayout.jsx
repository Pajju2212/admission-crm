import { useState } from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, Tag, theme } from 'antd';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  DashboardOutlined, TeamOutlined, BankOutlined,
  FileTextOutlined, CheckCircleOutlined,
  LogoutOutlined, UserOutlined, MenuFoldOutlined, MenuUnfoldOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/useAuth';

const { Header, Sider, Content } = Layout;

const roleColor = { admin: 'red', officer: 'blue', management: 'green' };

const getMenuItems = (role) => {
  const all = [
    { key: '/dashboard',   icon: <DashboardOutlined />,   label: 'Dashboard' },
    { key: '/applicants',  icon: <TeamOutlined />,         label: 'Applicants',  roles: ['admin','officer'] },
    { key: '/admissions',  icon: <CheckCircleOutlined />,  label: 'Admissions',  roles: ['admin','officer'] },
    { key: '/programs',    icon: <FileTextOutlined />,     label: 'Programs',    roles: ['admin','officer'] },
    { key: '/masters',     icon: <BankOutlined />,         label: 'Masters',     roles: ['admin'] },
  ];
  return all.filter(i => !i.roles || i.roles.includes(role));
};

const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = theme.useToken();

  const dropdownItems = {
    items: [{ key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true }],
    onClick: ({ key }) => { if (key === 'logout') { logout(); navigate('/login'); } }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}
        style={{ background: token.colorBgContainer, boxShadow: '2px 0 8px rgba(0,0,0,0.08)' }}>
        <div style={{ padding: '16px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
          {!collapsed && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: token.colorPrimary }}>Admission CRM</div>
              <Tag color={roleColor[user?.role]} style={{ marginTop: 4, fontSize: 10 }}>
                {user?.role?.toUpperCase()}
              </Tag>
            </div>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={getMenuItems(user?.role)}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>

      <Layout>
        <Header style={{
          background: token.colorBgContainer,
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />
          <Dropdown menu={dropdownItems} placement="bottomRight">
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar icon={<UserOutlined />} style={{ background: token.colorPrimary }} />
              <span style={{ fontWeight: 500 }}>{user?.name}</span>
            </div>
          </Dropdown>
        </Header>

        <Content style={{ margin: '24px', background: 'transparent' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;