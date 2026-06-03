/**
 * 车辆列表页面
 */

import { useEffect, useState } from 'react';
import { Table, Button, Input, Space, Modal, Select, Tag, message } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { useAppStore } from '../store/appStore';
import { vehicleApi } from '../services/api';
import { Link } from 'react-router-dom';
import { SYSTEM_CATEGORY_ID_ARRAY, getCategoryName } from '../utils/constants';

const { Search } = Input;

export default function VehicleList() {
  const { vehicles, isVehicleLoading, loadVehicles } = useAppStore();

  const [searchPlate, setSearchPlate] = useState('');
  const [searchPerson, setSearchPerson] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [deleteModal, setDeleteModal] = useState<{ visible: boolean; vehicleId?: string; plateNo?: string }>({ visible: false });

  useEffect(() => {
    const timer = setTimeout(() => {
      loadVehicles({ pageNo: page, pageSize, plateNo: searchPlate, personName: searchPerson });
    }, 300);
    return () => clearTimeout(timer);
  }, [page, pageSize, searchPlate, searchPerson]);

  const handleSearch = () => {
    setPage(1);
    loadVehicles({ pageNo: 1, pageSize, plateNo: searchPlate, personName: searchPerson });
  };

  const handleDelete = async () => {
    if (!deleteModal.vehicleId) return;
    try {
      await vehicleApi.delete(deleteModal.vehicleId);
      message.success('删除成功');
      setDeleteModal({ visible: false });
      loadVehicles({ pageNo: page, pageSize });
    } catch (error: any) {
      message.error(`删除失败: ${error.message || error}`);
    }
  };

  const handleRefresh = () => {
    loadVehicles({ pageNo: page, pageSize, plateNo: searchPlate, personName: searchPerson });
  };

  // 渲染群组名称
  const renderGroupName = (record: any) => {
    const groupId = record.vehicleGroup || record.categoryCode || record.groupId;
    if (!groupId) return '-';
    const isSystem = SYSTEM_CATEGORY_ID_ARRAY.includes(groupId);
    if (isSystem) {
      return <Tag color="blue">{getCategoryName(groupId)}</Tag>;
    }
    const label = record.vehicleGroupName || record.categoryName || record.groupName || groupId;
    return <Tag color="green">{label}</Tag>;
  };

  const columns = [
    {
      title: '车辆 ID',
      dataIndex: 'vehicleId',
      key: 'vehicleId',
      width: 200,
      render: (text: string) => <code style={{ fontSize: 12 }}>{text}</code>,
    },
    {
      title: '车牌号',
      dataIndex: 'plateNo',
      key: 'plateNo',
      width: 120,
    },
    {
      title: '车辆类型',
      dataIndex: 'vehicleType',
      key: 'vehicleType',
      width: 80,
      render: (t: string) => {
        const map: Record<string, string> = { '0': '燃油车', '1': '新能源车', '2': '电动车', '3': '其他' };
        return map[t] || t;
      },
    },
    {
      title: '颜色',
      dataIndex: 'vehicleColor',
      key: 'vehicleColor',
      width: 80,
    },
    {
      title: '品牌型号',
      dataIndex: 'vehicleModel',
      key: 'vehicleModel',
      width: 120,
    },
    {
      title: '所属人员',
      dataIndex: 'personName',
      key: 'personName',
      width: 100,
    },
    {
      title: '群组/分类',
      dataIndex: 'groupId',
      key: 'groupId',
      width: 120,
      render: ( _: any, record: any) => renderGroupName(record),
    },
    {
      title: '操作',
      key: 'actions',
      width: 150,
      render: (_: any, record: any) => (
        <Space size="small">
          <Link to={`/vehicle/edit/${record.vehicleId}`}>
            <Button type="link" icon={<EditOutlined />} size="small">编辑</Button>
          </Link>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            size="small"
            onClick={() => setDeleteModal({ visible: true, vehicleId: record.vehicleId, plateNo: record.plateNo })}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="page-title" style={{ marginBottom: 0 }}>车辆管理</h2>
        <Space>
          <Link to="/vehicle/add">
            <Button type="primary" icon={<PlusOutlined />}>添加车辆</Button>
          </Link>
        </Space>
      </div>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
        <Search
          placeholder="搜索车牌号"
          value={searchPlate}
          onChange={(e) => setSearchPlate(e.target.value)}
          onPressEnter={handleSearch}
          style={{ width: 160 }}
        />
        <Input
          placeholder="搜索人员"
          value={searchPerson}
          onChange={(e) => setSearchPerson(e.target.value)}
          onPressEnter={handleSearch}
          style={{ width: 160 }}
        />
        <Button icon={<SearchOutlined />} onClick={handleSearch}>搜索</Button>
        <Button icon={<ReloadOutlined />} onClick={handleRefresh}>刷新</Button>
        <Select
          value={pageSize}
          onChange={(v) => { setPageSize(v); setPage(1); }}
          style={{ width: 100 }}
          options={[{ value: 10, label: '10/页' }, { value: 20, label: '20/页' }, { value: 50, label: '50/页' }]}
        />
      </div>

      <Table
        columns={columns}
        dataSource={vehicles}
        rowKey="vehicleId"
        loading={isVehicleLoading}
        pagination={{
          current: page,
          pageSize,
          showSizeChanger: true,
          showTotal: (t) => `共 ${t} 条`,
          onChange: (p, ps) => { setPage(p); setPageSize(ps); },
        }}
      />

      <Modal
        title="确认删除"
        open={deleteModal.visible}
        onOk={handleDelete}
        onCancel={() => setDeleteModal({ visible: false })}
        okText="确认删除"
        okButtonProps={{ danger: true }}
      >
        <p>确定要删除车辆 <strong>{deleteModal.plateNo}</strong> 吗？</p>
        <p style={{ color: '#ff4d4f' }}>此操作不可撤销！</p>
      </Modal>
    </div>
  );
}