import { useEffect, useState } from 'react';
import { Table, Button, Input, Space, Modal, Select, Tag } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, WarningOutlined } from '@ant-design/icons';
import { useAppStore } from '../store/appStore';
import { cardApi } from '../services/api';
import { Link } from 'react-router-dom';

const { Search } = Input;

export default function CardList() {
  const { cards, isCardLoading, loadCards } = useAppStore();

  const [searchCardNo, setSearchCardNo] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [unbindModal, setUnbindModal] = useState<{ visible: boolean; cardNo?: string; personName?: string }>({ visible: false });

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCards({ pageNo: page, pageSize });
    }, 300);
    return () => clearTimeout(timer);
  }, [page, pageSize]);

  const handleSearch = () => {
    setPage(1);
    loadCards({ pageNo: 1, pageSize });
  };

  const handleUnbind = async () => {
    if (!unbindModal.cardNo) return;
    try {
      // 先获取卡片信息获取 personId
      const result: any = await cardApi.getByCardNo(unbindModal.cardNo);
      await cardApi.unbind(unbindModal.cardNo, result.card?.personId || '');
      alert('退卡成功');
      setUnbindModal({ visible: false });
      loadCards({ pageNo: page, pageSize });
    } catch (error: any) {
      alert(`退卡失败: ${error.message || error}`);
    }
  };

  const columns = [
    {
      title: '卡片 ID',
      dataIndex: 'cardId',
      key: 'cardId',
      width: 200,
      render: (text: string) => <code style={{ fontSize: 12 }}>{text}</code>,
    },
    {
      title: '卡号',
      dataIndex: 'cardNo',
      key: 'cardNo',
      width: 150,
    },
    {
      title: '卡片类型',
      dataIndex: 'cardType',
      key: 'cardType',
      width: 80,
      render: (t: string) => {
        const map: Record<string, string> = { '0': '普通卡', '1': '临时卡', '2': '特殊卡' };
        return map[t] || t;
      },
    },
    {
      title: '持卡人',
      dataIndex: 'personName',
      key: 'personName',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (s: string) => {
        const map: Record<string, { text: string; color: string }> = {
          '0': { text: '正常', color: 'green' },
          '1': { text: '挂失', color: 'orange' },
          '2': { text: '退卡', color: 'gray' },
          '3': { text: '损坏', color: 'red' },
        };
        const item = map[s] || { text: s, color: 'default' };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    {
      title: '发卡时间',
      dataIndex: 'issueTime',
      key: 'issueTime',
      width: 160,
      render: (t: string) => t ? new Date(t).toLocaleString() : '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 180,
      render: (_: any, record: any) => (
        <Space size="small">
          {record.status === '0' && (
            <Button
              type="link"
              danger
              icon={<WarningOutlined />}
              size="small"
              onClick={() => setUnbindModal({ visible: true, cardNo: record.cardNo, personName: record.personName })}
            >
              退卡
            </Button>
          )}
          {record.status === '1' && (
            <Button
              type="link"
              icon={<EditOutlined />}
              size="small"
              onClick={async () => {
                try {
                  await cardApi.unloss(record.cardNo);
                  alert('解挂成功');
                  loadCards({ pageNo: page, pageSize });
                } catch (e: any) {
                  alert(`解挂失败: ${e.message || e}`);
                }
              }}
            >
              解挂
            </Button>
          )}
          <Link to={`/card/add?ref=${record.cardNo}`}>
            <Button type="link" icon={<PlusOutlined />} size="small">复制</Button>
          </Link>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="page-title" style={{ marginBottom: 0 }}>卡片管理</h2>
        <Link to="/card/add">
          <Button type="primary" icon={<PlusOutlined />}>开卡</Button>
        </Link>
      </div>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
        <Search
          placeholder="搜索卡号"
          value={searchCardNo}
          onChange={(e) => setSearchCardNo(e.target.value)}
          onPressEnter={handleSearch}
          style={{ width: 200 }}
        />
        <Button icon={<SearchOutlined />} onClick={handleSearch}>搜索</Button>
        <Select
          value={pageSize}
          onChange={(v) => { setPageSize(v); setPage(1); }}
          style={{ width: 100 }}
          options={[{ value: 10, label: '10/页' }, { value: 20, label: '20/页' }, { value: 50, label: '50/页' }]}
        />
      </div>

      <Table
        columns={columns}
        dataSource={cards}
        rowKey="cardNo"
        loading={isCardLoading}
        pagination={{
          current: page,
          pageSize,
          showSizeChanger: true,
          showTotal: (t) => `共 ${t} 条`,
          onChange: (p, ps) => { setPage(p); setPageSize(ps); },
        }}
      />

      <Modal
        title="确认退卡"
        open={unbindModal.visible}
        onOk={handleUnbind}
        onCancel={() => setUnbindModal({ visible: false })}
        okText="确认退卡"
        okButtonProps={{ danger: true }}
      >
        <p>确定要为 <strong>{unbindModal.personName}</strong> 退卡 <strong>{unbindModal.cardNo}</strong> 吗？</p>
        <p style={{ color: '#ff4d4f' }}>此操作不可撤销！</p>
      </Modal>
    </div>
  );
}