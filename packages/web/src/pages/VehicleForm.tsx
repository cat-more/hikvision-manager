/**
 * 车辆表单页面（添加/编辑车辆）
 * 
 * 重要概念澄清（2026-05-23）：
 * - 车辆群组 (car-group)：停车场功能，用于车辆出入控制
 * - 车辆分类 (category)：系统预置分类（固定车、临时车等）+ 自定义群组
 * 
 * 注意：车辆群组仅用于停车场管理，与人员通行无关
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Form, Input, Select, Button, message, Card, Spin, Space } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import { vehicleApi, vehicleGroupApi, personApi } from '../services/api';
import { SYSTEM_CATEGORY_ID_ARRAY, getCategoryName } from '../utils/constants';

const { Option } = Select;

interface PersonItem {
  personId: string;
  personName: string;
  orgName?: string;
  jobNo?: string;
}

interface CarGroup {
  groupId: string;
  groupName: string;
  groupType: '0' | '1';
  type?: 'system' | 'custom';
}

export default function VehicleForm() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const isEdit = !!vehicleId;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [persons, setPersons] = useState<PersonItem[]>([]);
  const [vehicleGroups, setVehicleGroups] = useState<CarGroup[]>([]);

  useEffect(() => {
    loadPersons();
    loadVehicleGroups();
    if (isEdit && vehicleId) {
      loadVehicle();
    }
  }, [vehicleId]);

  const loadPersons = async () => {
    try {
      const result: any = await personApi.list({ pageNo: 1, pageSize: 100 });
      setPersons((result?.data?.list || result?.list || []).map((p: any) => ({
        personId: p.personId,
        personName: p.personName,
        orgName: p.orgName,
        jobNo: p.jobNo,
      })));
    } catch (error: any) {
      console.error('加载人员失败:', error);
    }
  };

  const loadVehicleGroups = async () => {
    try {
      const res: any = await vehicleGroupApi.list();
      const list = res?.data || res || [];
      // 添加 type 标识
      const groupsWithType = (Array.isArray(list) ? list : []).map((g: any) => ({
        ...g,
        type: SYSTEM_CATEGORY_ID_ARRAY.includes(g.groupId) ? 'system' as const : 'custom' as const,
      }));
      setVehicleGroups(groupsWithType);
    } catch (error) {
      console.error('加载车辆群组失败:', error);
    }
  };

  const loadVehicle = async () => {
    if (!vehicleId) return;
    setLoading(true);
    try {
      const data = await vehicleApi.getById(vehicleId);
      const d = data?.data || data;
      form.setFieldsValue({
        plateNo: d.plateNo,
        vehicleType: d.vehicleType,
        vehicleColor: d.vehicleColor,
        vehicleModel: d.vehicleModel,
        personId: d.personId,
        groupId: d.vehicleGroup || d.groupId,
      });
    } catch (error: any) {
      message.error(`加载失败: ${error.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      const dto = {
        plateNo: values.plateNo,
        vehicleType: values.vehicleType as '0' | '1' | '2' | '3',
        vehicleColor: values.vehicleColor,
        vehicleModel: values.vehicleModel,
        personId: values.personId,
        groupId: values.groupId,
      };

      if (isEdit && vehicleId) {
        await vehicleApi.update(vehicleId, dto);
        message.success('更新成功');
        navigate('/vehicle');
      } else {
        await vehicleApi.save(dto);
        message.success('添加成功');
        navigate('/vehicle');
      }
    } catch (error: any) {
      message.error(`操作失败: ${error.message || error}`);
    } finally {
      setSubmitting(false);
    }
  };

  // 渲染群组选项
  const renderGroupOption = (g: CarGroup) => {
    const label = g.type === 'system' 
      ? `${g.groupName} (${getCategoryName(g.groupId)})`
      : g.groupName;
    return (
      <Option key={g.groupId} value={g.groupId}>
        {label}
      </Option>
    );
  };

  // 按类型分组显示
  const systemGroups = vehicleGroups.filter(g => g.type === 'system');
  const customGroups = vehicleGroups.filter(g => g.type === 'custom');

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}><Spin size="large" /></div>;
  }

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/vehicle')}>返回</Button>
        <h2>{isEdit ? '编辑车辆' : '添加车辆'}</h2>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ vehicleType: '0' }}
        >
          <Form.Item
            name="plateNo"
            label="车牌号"
            rules={[{ required: true, message: '请输入车牌号' }]}
          >
            <Input placeholder="如：京A12345" />
          </Form.Item>

          <Form.Item
            name="vehicleType"
            label="车辆类型"
            rules={[{ required: true, message: '请选择车辆类型' }]}
          >
            <Select placeholder="请选择车辆类型">
              <Option value="0">燃油车</Option>
              <Option value="1">新能源车</Option>
              <Option value="2">电动车</Option>
              <Option value="3">其他</Option>
            </Select>
          </Form.Item>

          <Form.Item name="vehicleColor" label="颜色">
            <Input placeholder="如：白色、黑色" />
          </Form.Item>

          <Form.Item name="vehicleModel" label="品牌型号">
            <Input placeholder="如：特斯拉 Model 3" />
          </Form.Item>

          <Form.Item name="personId" label="所属人员">
            <Select placeholder="选择所属人员" showSearch allowClear>
              {persons.map((p) => (
                <Option key={p.personId} value={p.personId}>
                  {p.personName} - {p.orgName || '-'} {p.jobNo ? `(${p.jobNo})` : ''}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="groupId" label="车辆群组/分类">
            <Select placeholder="选择车辆群组或分类" allowClear>
              {systemGroups.length > 0 && (
                <Select.OptGroup label="系统分类">
                  {systemGroups.map(renderGroupOption)}
                </Select.OptGroup>
              )}
              {customGroups.length > 0 && (
                <Select.OptGroup label="自定义群组">
                  {customGroups.map(renderGroupOption)}
                </Select.OptGroup>
              )}
            </Select>
          </Form.Item>

          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={submitting}>
                {isEdit ? '保存修改' : '添加车辆'}
              </Button>
              <Button icon={<ReloadOutlined />} onClick={() => form.resetFields()}>重置</Button>
              <Button onClick={() => navigate('/vehicle')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}