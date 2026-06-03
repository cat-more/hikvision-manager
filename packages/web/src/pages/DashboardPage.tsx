import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Spin, Typography, Tabs, Progress } from 'antd';
import { UserOutlined, TeamOutlined, CarOutlined, IdcardOutlined } from '@ant-design/icons';
import { statApi } from '../services/api';

const { Title } = Typography;
const { TabPane } = Tabs;

interface Stats {
  personCount: number;
  orgCount: number;
  vehicleCount: number;
  cardCount: number;
}

interface OrgPersonStat {
  orgIndexCode: string;
  orgName: string;
  orgPath: string;
  personCount: number;
}

interface VehicleStat {
  total: number;
  boundCount: number;
  unboundCount: number;
  boundPercent: number;
  unboundPercent: number;
}

interface CardStat {
  total: number;
  activeCount: number;
  inactiveCount: number;
  activePercent: number;
  inactivePercent: number;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [orgStats, setOrgStats] = useState<OrgPersonStat[]>([]);
  const [vehicleStat, setVehicleStat] = useState<VehicleStat | null>(null);
  const [cardStat, setCardStat] = useState<CardStat | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBasicStats();
  }, []);

  const loadBasicStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res: any = await statApi.getStats();
      if (res.success) {
        setStats(res.data);
      } else {
        setError(res.message || '加载失败');
      }
    } catch (e: any) {
      setError(e.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  const loadDetailStats = async () => {
    if (orgStats.length > 0) return; // 已加载
    setDetailLoading(true);
    try {
      const orgRes: any = await statApi.getPersonsByOrg();
      const vehicleRes: any = await statApi.getVehiclesByStatus();
      const cardRes: any = await statApi.getCardsByStatus();
      
      if (orgRes.success) setOrgStats(orgRes.data);
      if (vehicleRes.success) setVehicleStat(vehicleRes.data);
      if (cardRes.success) setCardStat(cardRes.data);
    } catch (e: any) {
      console.error('加载明细失败', e);
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <div style={{ color: '#ff4d4f' }}>加载失败: {error}</div>
        <div style={{ marginTop: 16 }}>
          <a onClick={loadBasicStats}>重新加载</a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>📊 系统概览</Title>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="人员总数"
              value={stats?.personCount || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="组织总数"
              value={stats?.orgCount || 0}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="车辆总数"
              value={stats?.vehicleCount || 0}
              prefix={<CarOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="卡片总数"
              value={stats?.cardCount || 0}
              prefix={<IdcardOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Tabs defaultActiveKey="overview" onTabClick={loadDetailStats}>
        <TabPane tab="人员分布" key="persons-by-org">
          <Card 
            title="各组织人员分布" 
            extra={<span style={{ color: '#999' }}>共 {orgStats.length} 个组织，{stats?.personCount || 0} 人</span>}
            loading={detailLoading}
          >
            {orgStats.length > 0 ? (
              <div style={{ maxHeight: 500, overflowY: 'auto' }}>
                {orgStats.map((org) => {
                  const percent = stats?.personCount ? Math.round(org.personCount / stats.personCount * 100) : 0;
                  return (
                    <div key={org.orgIndexCode} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span title={org.orgPath} style={{ maxWidth: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{org.orgPath}</span>
                        <span style={{ color: '#666' }}>{org.personCount} 人 ({percent}%)</span>
                      </div>
                      <Progress 
                        percent={percent} 
                        strokeColor={percent > 20 ? '#1890ff' : '#52c41a'}
                        size="small"
                        showInfo={false}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                点击标签页加载数据
              </div>
            )}
          </Card>
        </TabPane>

        <TabPane tab="车辆状态" key="vehicles-by-status">
          <Card title="车辆绑定状态" loading={detailLoading}>
            {vehicleStat ? (
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={8}>
                  <Card size="small">
                    <Statistic
                      title="已绑定"
                      value={vehicleStat.boundCount}
                      suffix={`/ ${vehicleStat.total}`}
                      valueStyle={{ color: '#52c41a' }}
                    />
                    <Progress 
                      percent={vehicleStat.boundPercent} 
                      strokeColor="#52c41a"
                      style={{ marginTop: 8 }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card size="small">
                    <Statistic
                      title="未绑定"
                      value={vehicleStat.unboundCount}
                      suffix={`/ ${vehicleStat.total}`}
                      valueStyle={{ color: '#ff4d4f' }}
                    />
                    <Progress 
                      percent={vehicleStat.unboundPercent} 
                      strokeColor="#ff4d4f"
                      style={{ marginTop: 8 }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card size="small" type="inner">
                    <Statistic
                      title="绑定率"
                      value={vehicleStat.boundPercent}
                      suffix="%"
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
              </Row>
            ) : (
              <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                点击标签页加载数据
              </div>
            )}
          </Card>
        </TabPane>

        <TabPane tab="卡片状态" key="cards-by-status">
          <Card title="卡片状态" loading={detailLoading}>
            {cardStat ? (
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={8}>
                  <Card size="small">
                    <Statistic
                      title="正常卡片"
                      value={cardStat.activeCount}
                      suffix={`/ ${cardStat.total}`}
                      valueStyle={{ color: '#52c41a' }}
                    />
                    <Progress 
                      percent={cardStat.activePercent} 
                      strokeColor="#52c41a"
                      style={{ marginTop: 8 }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card size="small">
                    <Statistic
                      title="禁用/未发放"
                      value={cardStat.inactiveCount}
                      suffix={`/ ${cardStat.total}`}
                      valueStyle={{ color: '#ff4d4f' }}
                    />
                    <Progress 
                      percent={cardStat.inactivePercent} 
                      strokeColor="#ff4d4f"
                      style={{ marginTop: 8 }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card size="small" type="inner">
                    <Statistic
                      title="正常率"
                      value={cardStat.activePercent}
                      suffix="%"
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
              </Row>
            ) : (
              <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                点击标签页加载数据
              </div>
            )}
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
}