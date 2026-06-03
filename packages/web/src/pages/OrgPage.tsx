/**
 * 组织管理页面
 */

import { useEffect, useState } from 'react';
import { Table, Button, Input, Space, Modal, message, Select, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { orgApi } from '../services/api';

interface Organization {
  orgIndexCode: string;
  orgName: string;
  parentOrgIndexCode?: string;
  level?: number;
}

export default function OrgPage() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'add' | 'edit'>('add');
  const [formData, setFormData] = useState({ orgName: '', parentIndexCode: 'root000000' });

  useEffect(() => {
    loadOrgs();
  }, []);

  const loadOrgs = async () => {
    setLoading(true);
    try {
      const result: any = await orgApi.list();
      const list = result?.data || result || [];
      setOrgs(Array.isArray(list) ? list : []);
    } catch (error: any) {
      message.error(`加载组织失败: ${error.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setModalType('add');
    setFormData({ orgName: '', parentIndexCode: 'root000000' });
    setSelectedOrg(null);
    setIsModalVisible(true);
  };

  const handleEdit = (record: Organization) => {
    setModalType('edit');
    setSelectedOrg(record);
    setFormData({ orgName: record.orgName, parentIndexCode: record.parentOrgIndexCode || 'root000000' });
    setIsModalVisible(true);
  };

  const handleDelete = async (record: Organization) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除组织"${record.orgName}"吗？删除后无法恢复。`,
      okText: '确认删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await orgApi.delete([record.orgIndexCode]);
          message.success('删除成功');
          loadOrgs();
        } catch (error: any) {
          message.error(`删除失败: ${error.message || error}`);
        }
      },
    });
  };

  const handleSubmit = async () => {
    if (!formData.orgName.trim()) {
      message.warning('请输入组织名称');
      return;
    }

    try {
      if (modalType === 'add') {
        await orgApi.create([{ orgName: formData.orgName, parentIndexCode: formData.parentIndexCode }]);
        message.success('添加成功');
      } else if (selectedOrg) {
        await orgApi.update(selectedOrg.orgIndexCode, { orgName: formData.orgName });
        message.success('更新成功');
      }
      setIsModalVisible(false);
      loadOrgs();
    } catch (error: any) {
      message.error(`${modalType === 'add' ? '添加' : '更新'}失败: ${error.message || error}`);
    }
  };

  const columns = [
    {
      title: '组织名称',
      dataIndex: 'orgName',
      key: 'orgName',
      render: (text: string, record: Organization) => (
        <Space>
          <span>{text}</span>
          {record.level === 0 && <Tag color="blue">根组织</Tag>}
        </Space>
      ),
    },
    {
      title: '组织编号',
      dataIndex: 'orgIndexCode',
      key: 'orgIndexCode',
      width: 300,
      ellipsis: true,
    },
    {
      title: '层级',
      dataIndex: 'level',
      key: 'level',
      width: 80,
      render: (level?: number) => level ?? '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: Organization) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>组织管理</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadOrgs}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加组织
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={orgs}
        rowKey="orgIndexCode"
        loading={loading}
        pagination={{ pageSize: 20, showSizeChanger: true }}
        scroll={{ x: 800 }}
      />

      <Modal
        title={modalType === 'add' ? '添加组织' : '编辑组织'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={() => setIsModalVisible(false)}
        okText={modalType === 'add' ? '添加' : '保存'}
        cancelText="取消"
      >
        <div style={{ padding: 16 }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8 }}>组织名称</label>
            <Input
              value={formData.orgName}
              onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
              placeholder="请输入组织名称"
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8 }}>父组织</label>
            <Select
              value={formData.parentIndexCode}
              onChange={(value) => setFormData({ ...formData, parentIndexCode: value })}
              style={{ width: '100%' }}
            >
              <Select.Option value="root000000">根组织</Select.Option>
              {orgs.map((org) => (
                <Select.Option key={org.orgIndexCode} value={org.orgIndexCode}>
                  {org.orgName}
                </Select.Option>
              ))}
            </Select>
          </div>
        </div>
      </Modal>
    </div>
  );
}