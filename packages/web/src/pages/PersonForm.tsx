import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Form, Input, Select, TreeSelect, Button, message, Card, Spin, Space } from 'antd';
const { Option } = Select;
import { ArrowLeftOutlined, SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import { personApi } from '../services/api';
import { useAppStore } from '../store/appStore';

export default function PersonForm() {
  const { personId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultOrgCode = searchParams.get('orgCode');
  const isEdit = !!personId;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { organizations, loadOrganizations, refreshPerson } = useAppStore();

  useEffect(() => {
    loadOrganizations();
    if (isEdit && personId) {
      loadPerson();
    }
  }, [personId]);

  const loadPerson = async () => {
    if (!personId) return;
    setLoading(true);
    try {
      const data = await personApi.getById(personId);
      form.setFieldsValue({
        personName: data.data.personName,
        gender: data.data.gender,
        jobNo: data.data.jobNo,
        orgIndexCode: data.data.orgIndexCode,
        phoneNo: data.data.phoneNo,
        email: data.data.email,
        certificateNo: data.data.certificateNo,
        personEnableStartTime: data.data.personEnableStartTime,
        personEnableEndTime: data.data.personEnableEndTime,
      });
    } catch (error: any) {
      message.error(`加载失败: ${error.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  // 将组织列表转换为 TreeSelect 格式
  const treeData = useMemo(() => {
    if (!organizations.length) return [];

    // Build a map of indexCode -> node
    const nodeMap = new Map<string, any>();
    organizations.forEach(org => {
      nodeMap.set(org.orgIndexCode, {
        label: org.orgName,
        value: org.orgIndexCode,
        children: [],
      });
    });

    // Build tree by linking children to parents
    const roots: any[] = [];
    organizations.forEach(org => {
      const node = nodeMap.get(org.orgIndexCode);
      if (!node) return;

      const parentCode = org.parentOrgIndexCode || '-1';
      if (parentCode === '-1' || parentCode === 'root00000000') {
        roots.push(node);
      } else {
        const parent = nodeMap.get(parentCode);
        if (parent) {
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      }
    });

    return roots;
  }, [organizations]);

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      const dto = {
        personName: values.personName,
        gender: values.gender as '1' | '2',
        jobNo: values.jobNo,
        orgIndexCode: values.orgIndexCode,
        phoneNo: values.phoneNo,
        email: values.email,
        certificateNo: values.certificateNo,
        personEnableStartTime: values.personEnableStartTime,
        personEnableEndTime: values.personEnableEndTime,
      };

      if (isEdit && personId) {
        await personApi.update(personId, dto);
        await refreshPerson(personId);
        message.success('更新成功');
      } else {
        await personApi.create(dto);
        message.success('添加成功');
      }
      // 返回树状视图，并保留之前的组织选择
      const backUrl = defaultOrgCode ? `/person-tree?orgCode=${defaultOrgCode}` : '/person-tree';
      navigate(backUrl);
    } catch (error: any) {
      message.error(`保存失败: ${error.message || error}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}><Spin size="large" /></div>;
  }

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => {
          const backUrl = defaultOrgCode ? `/person-tree?orgCode=${defaultOrgCode}` : '/person-tree';
          navigate(backUrl);
        }}>返回</Button>
        <h2>{isEdit ? '编辑人员' : '添加人员'}</h2>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ gender: '1', orgIndexCode: defaultOrgCode || undefined }}
        >
          <Form.Item name="personName" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input placeholder="请输入姓名" />
          </Form.Item>

          <Form.Item name="gender" label="性别" rules={[{ required: true, message: '请选择性别' }]}>
            <Select placeholder="请选择性别">
              <Option value="1">男</Option>
              <Option value="2">女</Option>
            </Select>
          </Form.Item>

          <Form.Item name="jobNo" label="工号">
            <Input placeholder="请输入工号" />
          </Form.Item>

          <Form.Item
            name="orgIndexCode"
            label="所属组织"
            rules={[{ required: true, message: '请选择组织' }]}
          >
            <TreeSelect
              placeholder="请选择组织"
              showSearch
              allowClear
              treeDefaultExpandAll
              treeData={treeData}
              treeNodeFilterProp="label"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item name="phoneNo" label="手机号">
            <Input placeholder="请输入手机号" />
          </Form.Item>

          <Form.Item name="email" label="邮箱">
            <Input placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item name="certificateNo" label="证件号">
            <Input placeholder="请输入证件号" />
          </Form.Item>

          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={submitting}>
                {isEdit ? '保存修改' : '添加人员'}
              </Button>
              <Button icon={<ReloadOutlined />} onClick={() => form.resetFields()}>重置</Button>
              <Button onClick={() => {
                const backUrl = defaultOrgCode ? `/person-tree?orgCode=${defaultOrgCode}` : '/person-tree';
                navigate(backUrl);
              }}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}