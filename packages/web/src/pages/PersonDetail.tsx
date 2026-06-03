import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, message, Spin, Table, Tag } from 'antd';
import { EditOutlined, DeleteOutlined, ArrowLeftOutlined, ReloadOutlined } from '@ant-design/icons';
import { personApi, bindingApi, vehicleGroupApi, vehicleApi } from '../services/api';

export default function PersonDetail() {
  const { personId } = useParams();
  const navigate = useNavigate();
  const [person, setPerson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [relatedCards, setRelatedCards] = useState<any[]>([]);
  const [relatedVehicles, setRelatedVehicles] = useState<any[]>([]);
  const [vehicleGroups, setVehicleGroups] = useState<any[]>([]);

  useEffect(() => {
    if (!personId) return;
    loadPerson();
    loadRelatedBindings(personId);
    loadVehicleGroups();
  }, [personId]);

  const loadVehicleGroups = async () => {
    try {
      const res: any = await vehicleGroupApi.list();
      setVehicleGroups(res.data || []);
    } catch (e) { /* ignore */ }
  };

  const getGroupName = (groupId: string) => {
    if (!groupId) return '—';
    const g = vehicleGroups.find((g: any) => g.groupId === groupId);
    return g?.groupName || groupId;
  };

  const loadPerson = async () => {
    if (!personId) return;
    setLoading(true);
    try {
      const data = await personApi.getById(personId);
      setPerson(data.data);
    } catch (error: any) {
      message.error(`加载失败: ${error.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  const loadRelatedBindings = async (pid: string) => {
    if (!pid) return;
    try {
      const res: any = await bindingApi.getPersonBindings(pid);
      if (res.success !== false) {
        setRelatedCards(res.data?.cards || []);

        // Fetch vehicle details to get groupId/groupName for each vehicle
        const vehicles = res.data?.vehicles || [];
        const vehiclesWithGroup = await Promise.all(
          vehicles.map(async (v: any) => {
            try {
              const detail: any = await vehicleApi.getById(v.vehicleId);
              const full = detail.data || {};
              return {
                ...v,
                // 保留原始 personId，不被 getById 返回值覆盖
                personId: v.personId,
                groupId: full.vehicleGroup || full.groupId || v.groupId || '',
                groupName: full.groupName || '',
              };
            } catch {
              return { ...v, personId: v.personId, groupId: v.groupId || '', groupName: '' };
            }
          })
        );
        setRelatedVehicles(vehiclesWithGroup);
      }
    } catch (e) { /* ignore */ }
  };

  const handleDelete = async () => {
    if (!personId || !person) return;
    if (!confirm(`确定要删除人员 ${person.personName} 吗？`)) return;
    try {
      await personApi.delete(personId);
      message.success('删除成功');
      navigate('/person');
    } catch (error: any) {
      message.error(`删除失败: ${error.message || error}`);
    }
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}><Spin size="large" /></div>;
  }

  if (!person) {
    return <div style={{ padding: 40, textAlign: 'center' }}>人员不存在</div>;
  }

  const genderMap: Record<string, string> = { '1': '男', '2': '女' };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/person')}>返回</Button>
        <Button icon={<EditOutlined />} style={{ marginLeft: 8 }} onClick={() => navigate(`/person/edit/${personId}`)}>编辑</Button>
        <Button icon={<DeleteOutlined />} danger style={{ marginLeft: 8 }} onClick={handleDelete}>删除</Button>
      </div>

      <Card title="基本信息" style={{ marginBottom: 16 }}>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="姓名">{person.personName}</Descriptions.Item>
          <Descriptions.Item label="工号">{person.jobNo || '—'}</Descriptions.Item>
          <Descriptions.Item label="性别">{genderMap[person.gender] || '—'}</Descriptions.Item>
          <Descriptions.Item label="所属组织">{person.orgName || '—'}</Descriptions.Item>
          <Descriptions.Item label="手机号">{person.phoneNo || '—'}</Descriptions.Item>
          <Descriptions.Item label="证件号">{person.certificateNo || '—'}</Descriptions.Item>
          <Descriptions.Item label="邮箱">{person.email || '—'}</Descriptions.Item>
          <Descriptions.Item label="更新时间">{person.updateTime ? new Date(person.updateTime).toLocaleString('zh-CN') : '—'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="绑定信息" extra={<Button icon={<ReloadOutlined />} size="small" onClick={() => personId && loadRelatedBindings(personId)}>刷新</Button>}>
        <div style={{ marginBottom: 24 }}>
          <h4 style={{ marginBottom: 12 }}>绑定卡片（{relatedCards.length}张）</h4>
          <Table size="small" dataSource={relatedCards} rowKey="cardNo" pagination={false} style={{ background: '#fff' }}>
            <Table.Column title="卡号" dataIndex="cardNo" />
            <Table.Column title="卡片类型" dataIndex="cardType" render={(t: number) => ({ 1: '普通卡', 2: '来宾卡', 3: '巡逻卡', 4: '管理员卡' }[t] || t)} />
            <Table.Column title="状态" dataIndex="useStatus" render={(t: number) => <Tag color={t === 1 ? 'green' : 'red'}>{t === 1 ? '正常' : '禁用'}</Tag>} />
          </Table>
          {relatedCards.length === 0 && <div style={{ color: '#999', textAlign: 'center', padding: 16 }}>暂未绑定卡片</div>}
        </div>

        <div>
          <h4 style={{ marginBottom: 12 }}>绑定车辆（{relatedVehicles.length}辆）</h4>
          <Table size="small" dataSource={relatedVehicles} rowKey="vehicleId" pagination={false} style={{ background: '#fff' }}>
            <Table.Column title="车牌号" dataIndex="plateNo" />
            <Table.Column title="车辆类型" dataIndex="vehicleType" render={(t: number) => t === 1 ? '小型车' : t === 2 ? '大型车' : t} />
            <Table.Column title="车辆群组" dataIndex="groupId" render={(g: string) => getGroupName(g)} />
          </Table>
          {relatedVehicles.length === 0 && <div style={{ color: '#999', textAlign: 'center', padding: 16 }}>暂未绑定车辆</div>}
        </div>
      </Card>
    </div>
  );
}
