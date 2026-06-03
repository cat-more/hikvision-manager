import { Card, Descriptions } from 'antd';

export default function SyncPage() {
  return (
    <div>
      <h2 className="page-title" style={{ marginBottom: 24 }}>数据同步</h2>

      <Card title="当前同步状态" style={{ marginBottom: 24 }}>
        <Descriptions bordered column={3}>
          <Descriptions.Item label="上次同步时间">—</Descriptions.Item>
          <Descriptions.Item label="同步类型">—</Descriptions.Item>
          <Descriptions.Item label="状态">—</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="同步操作" style={{ marginBottom: 24 }}>
        <div style={{ color: '#999' }}>
          同步功能开发中，请稍候...
        </div>
      </Card>

      <Card title="同步记录">
        <div style={{ color: '#999', textAlign: 'center', padding: 40 }}>
          暂无同步记录
        </div>
      </Card>
    </div>
  );
}
