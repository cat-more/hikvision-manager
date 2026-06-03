import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Form, Input, Select, Button, message, Card, Spin, Space, Table } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import { cardApi, personApi } from '../services/api';
import { useAppStore } from '../store/appStore';

const { Option } = Select;

interface PersonItem {
  personId: string;
  personName: string;
  orgName?: string;
  jobNo?: string;
}

export default function CardForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCardNo = searchParams.get('ref');
  const [form] = Form.useForm();
  const [loading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [persons, setPersons] = useState<PersonItem[]>([]);
  const [personSearch, setPersonSearch] = useState('');
  const { loadOrganizations } = useAppStore();

  useEffect(() => {
    loadOrganizations();
    loadPersons();
    if (refCardNo) {
      loadRefCard();
    }
  }, [refCardNo]);

  const loadPersons = async (name?: string) => {
    try {
      const result: any = await personApi.list({ pageNo: 1, pageSize: 100, personName: name });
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

  const loadRefCard = async () => {
    if (!refCardNo) return;
    try {
      const result: any = await cardApi.getByCardNo(refCardNo);
      const card = result.card || {};
      form.setFieldsValue({
        cardNo: card.cardNo,
        cardType: card.cardType,
        personId: card.personId,
      });
    } catch (error: any) {
      console.error('加载参考卡片失败:', error);
    }
  };

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      const dto = {
        cards: [{
          cardNo: values.cardNo,
          personId: values.personId,
          cardType: values.cardType as '0' | '1' | '2',
        }]
      };

      await cardApi.batchIssue(dto as any);
      message.success('开卡成功！');
      navigate('/card');
    } catch (error: any) {
      message.error(`开卡失败: ${error.message || error}`);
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
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/card')}>返回</Button>
        <h2>开卡</h2>
      </div>

      <Card style={{ maxWidth: 600 }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ cardType: '0' }}
        >
          <Form.Item
            name="cardNo"
            label="卡号"
            rules={[{ required: true, message: '请输入卡号' }]}
          >
            <Input placeholder="请输入卡号" addonBefore="卡号" />
          </Form.Item>

          <Form.Item
            name="cardType"
            label="卡片类型"
            rules={[{ required: true, message: '请选择卡片类型' }]}
          >
            <Select placeholder="请选择卡片类型">
              <Option value="0">普通卡</Option>
              <Option value="1">临时卡</Option>
              <Option value="2">特殊卡</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="personId"
            label="持卡人"
            rules={[{ required: true, message: '请选择持卡人' }]}
          >
            <Select
              placeholder="搜索并选择持卡人"
              showSearch
              filterOption={false}
              onSearch={(v) => { setPersonSearch(v); loadPersons(v); }}
              notFoundContent={personSearch ? '未找到匹配人员' : null}
            >
              {persons.map((p) => (
                <Option key={p.personId} value={p.personId}>
                  {p.personName} - {p.orgName || '-'} {p.jobNo ? `(${p.jobNo})` : ''}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={submitting}>
                确认开卡
              </Button>
              <Button icon={<ReloadOutlined />} onClick={() => form.resetFields()}>重置</Button>
              <Button onClick={() => navigate('/card')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {persons.length > 0 && (
        <Card title="选择的人员" style={{ marginTop: 16 }}>
          <Table
            dataSource={persons}
            rowKey="personId"
            pagination={false}
            size="small"
            columns={[
              { title: '姓名', dataIndex: 'personName' },
              { title: '组织', dataIndex: 'orgName' },
              { title: '工号', dataIndex: 'jobNo' },
            ]}
          />
        </Card>
      )}
    </div>
  );
}