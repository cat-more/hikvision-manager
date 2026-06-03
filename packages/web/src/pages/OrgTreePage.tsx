/**
 * 组织架构 - 树形多级显示
 */

import { useEffect, useState } from 'react';
import { Tree, Button, Space, Modal, message, Input, Form, Spin } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { orgApi } from '../services/api';
import type { DataNode } from 'antd/es/tree';

interface Organization {
  orgIndexCode: string;
  orgName: string;
  parentOrgIndexCode?: string;
}

export default function OrgTreePage() {
  const [treeData, setTreeData] = useState<DataNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'add' | 'edit'>('add');
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [form] = Form.useForm();
  const [orgList, setOrgList] = useState<Organization[]>([]);
  const [selectedParent, setSelectedParent] = useState<string>('root00000000');

  useEffect(() => {
    loadOrgs();
  }, []);

  const loadOrgs = async () => {
    setLoading(true);
    try {
      const res: any = await orgApi.list();
      const list: Organization[] = res?.data || res || [];
      setOrgList(list);
      
      // 构建树形数据
      const map = new Map<string, DataNode>();
      list.forEach((org) => {
        map.set(org.orgIndexCode, {
          title: org.orgName,
          key: org.orgIndexCode,
          children: [],
        });
      });

      const roots: DataNode[] = [];
      list.forEach((org) => {
        const node = map.get(org.orgIndexCode)!;
        if (org.parentOrgIndexCode && org.parentOrgIndexCode !== '-1' && map.has(org.parentOrgIndexCode)) {
          const parent = map.get(org.parentOrgIndexCode)!;
          parent.children = parent.children || [];
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      });

      setTreeData(roots);
      setExpandedKeys(roots.map((r) => r.key as string));
    } catch (error: any) {
      message.error(`加载组织失败: ${error.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setModalType('add');
    setEditingOrg(null);
    setSelectedParent('root00000000');
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (org: Organization) => {
    setModalType('edit');
    setEditingOrg(org);
    form.setFieldsValue({ orgName: org.orgName });
    setIsModalVisible(true);
  };

  const handleDelete = async (org: Organization) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除组织"${org.orgName}"吗？删除后无法恢复。`,
      okText: '确认删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await orgApi.delete([org.orgIndexCode]);
          message.success('删除成功');
          loadOrgs();
        } catch (error: any) {
          message.error(`删除失败: ${error.message || error}`);
        }
      },
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (modalType === 'add') {
        await orgApi.create([{ 
          orgName: values.orgName, 
          parentIndexCode: selectedParent 
        }]);
        message.success('添加成功');
      } else if (editingOrg) {
        await orgApi.update(editingOrg.orgIndexCode, { orgName: values.orgName });
        message.success('更新成功');
      }
      setIsModalVisible(false);
      loadOrgs();
    } catch (error: any) {
      if (error.errorFields) return;
      message.error(`${modalType === 'add' ? '添加' : '更新'}失败: ${error.message || error}`);
    }
  };

  const renderTreeActions = (org: Organization): React.ReactNode => (
    <Space size="small">
      <Button size="small" type="text" icon={<PlusOutlined />} onClick={() => {
        setModalType('add');
        setEditingOrg(null);
        setSelectedParent(org.orgIndexCode);
        form.resetFields();
        setIsModalVisible(true);
      }}>
        添加
      </Button>
      <Button size="small" type="text" icon={<EditOutlined />} onClick={() => handleEdit(org)}>
        编辑
      </Button>
      <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(org)}>
        删除
      </Button>
    </Space>
  );

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>组织架构（树形）</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadOrgs}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>添加组织</Button>
        </Space>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><Spin size="large" /></div>
      ) : (
        <Tree
          showLine
          defaultExpandAll
          expandedKeys={expandedKeys}
          onExpand={(keys) => setExpandedKeys(keys as string[])}
          treeData={treeData}
          titleRender={(node) => (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 12 }}>
              <span>{node.title as string}</span>
              <span style={{ opacity: 0.6 }}>{renderTreeActions(orgList.find((o) => o.orgIndexCode === node.key) || { orgIndexCode: node.key as string, orgName: node.title as string } as Organization)}</span>
            </div>
          )}
        />
      )}

      <Modal
        title={modalType === 'add' ? '添加组织' : '编辑组织'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={() => setIsModalVisible(false)}
        okText={modalType === 'add' ? '添加' : '保存'}
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="orgName"
            label="组织名称"
            rules={[{ required: true, message: '请输入组织名称' }]}
          >
            <Input placeholder="请输入组织名称" />
          </Form.Item>
          {modalType === 'add' && (
            <Form.Item label="父组织">
              <Tree
                showLine
                treeData={treeData}
                selectedKeys={[selectedParent]}
                onSelect={(keys) => setSelectedParent(keys[0] as string)}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}