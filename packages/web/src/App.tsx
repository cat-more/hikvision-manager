import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import { 
  DashboardOutlined,
  TeamOutlined,
  CarOutlined,
  IdcardOutlined,
  FolderOutlined,
  LinkOutlined,
  SyncOutlined,
  SettingOutlined,
  ApartmentOutlined,
} from '@ant-design/icons';
import PersonList from './pages/PersonList';
import PersonTreePage from './pages/PersonTreePage';
import PersonDetail from './pages/PersonDetail';
import PersonForm from './pages/PersonForm';
import VehicleList from './pages/VehicleList';
import VehicleForm from './pages/VehicleForm';
import CardList from './pages/CardList';
import CardForm from './pages/CardForm';
import GroupPage from './pages/GroupPage';
import BindingPage from './pages/BindingPage';
import SyncPage from './pages/SyncPage';
import SystemPage from './pages/SystemPage';
import DashboardPage from './pages/DashboardPage';
import OrgPage from './pages/OrgPage';
import OrgTreePage from './pages/OrgTreePage';
import './App.css';

const { Header, Sider, Content } = Layout;

const menuItems = [
  {
    key: '/dashboard',
    icon: <DashboardOutlined />,
    label: '系统概览',
  },
  {
    key: '/org',
    icon: <ApartmentOutlined />,
    label: '组织架构',
    children: [
      { key: '/org', label: '列表视图' },
      { key: '/org-tree', label: '树形视图' },
    ],
  },
  {
    key: '/person',
    icon: <TeamOutlined />,
    label: '人员管理',
    children: [
      { key: '/person', label: '列表视图' },
      { key: '/person-tree', label: '树状视图' },
      { key: '/person/add', label: '添加人员' },
    ],
  },
  {
    key: '/vehicle',
    icon: <CarOutlined />,
    label: '车辆管理',
    children: [
      { key: '/vehicle', label: '车辆列表' },
      { key: '/vehicle/add', label: '添加车辆' },
    ],
  },
  {
    key: '/card',
    icon: <IdcardOutlined />,
    label: '卡片管理',
    children: [
      { key: '/card', label: '卡片列表' },
      { key: '/card/add', label: '添加卡片' },
    ],
  },
  {
    key: '/group',
    icon: <FolderOutlined />,
    label: '车辆群组',
    children: [{ key: '/group', label: '分组列表' }],
  },
  {
    key: '/binding',
    icon: <LinkOutlined />,
    label: '绑定关系',
    children: [{ key: '/binding', label: '绑定管理' }],
  },
  {
    key: '/sync',
    icon: <SyncOutlined />,
    label: '数据同步',
    children: [{ key: '/sync', label: '同步管理' }],
  },
  {
    key: '/system',
    icon: <SettingOutlined />,
    label: '系统设置',
    children: [{ key: '/system', label: '系统配置' }],
  },
];

function MenuWithNavigate() {
  const navigate = useNavigate();
  return (
    <Menu
      theme="dark"
      mode="inline"
      items={menuItems}
      defaultSelectedKeys={['/person']}
      onClick={({ key }) => navigate(key)}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout style={{ minHeight: '100vh' }}>
        <Sider width={220}>
          <div className="logo">
            <h2>海康平台管理</h2>
          </div>
          <MenuWithNavigate />
        </Sider>
        <Layout>
          <Header style={{ background: '#fff', padding: 0 }}>
            <div className="header-content">
              <h3>海康威视 Artemis 平台管理系统</h3>
            </div>
          </Header>
          <Content style={{ padding: '24px', background: '#f0f2f5' }}>
            <Routes>
              <Route path="/" element={<Navigate to="/person" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/org" element={<OrgPage />} />
              <Route path="/org-tree" element={<OrgTreePage />} />
              <Route path="/person" element={<PersonList />} />
              <Route path="/person-tree" element={<PersonTreePage />} />
              <Route path="/person/detail/:personId" element={<PersonDetail />} />
              <Route path="/person/add" element={<PersonForm />} />
              <Route path="/person/edit/:personId" element={<PersonForm />} />
              <Route path="/vehicle" element={<VehicleList />} />
              <Route path="/vehicle/add" element={<VehicleForm />} />
              <Route path="/vehicle/edit/:vehicleId" element={<VehicleForm />} />
              <Route path="/card" element={<CardList />} />
              <Route path="/card/add" element={<CardForm />} />
              <Route path="/group" element={<GroupPage />} />
              <Route path="/binding" element={<BindingPage />} />
              <Route path="/sync" element={<SyncPage />} />
              <Route path="/system" element={<SystemPage />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </BrowserRouter>
  );
}