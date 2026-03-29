import { Row, Col, Card, Statistic, Table, Progress, Tag, Typography, Spin } from 'antd';
import {
  TeamOutlined, FileTextOutlined,
  ExclamationCircleOutlined, DollarOutlined
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

const { Title, Text } = Typography;

const fetchDashboard = () => api.get('/dashboard').then(r => r.data);

const DashboardPage = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboard,
    refetchInterval: 30000
  });

  if (isLoading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
      <Spin size="large" />
    </div>
  );

  if (isError || !data || !data.summary || !Array.isArray(data.programs)) {
    return (
      <Card>
        <Title level={4} style={{ marginTop: 0 }}>Dashboard</Title>
        <Text type="secondary">Dashboard data is not available yet. Please ensure the backend dashboard API is implemented and reachable.</Text>
      </Card>
    );
  }

  const { summary, programs } = data;

  const summaryCards = [
    { title: 'Total Programs',    value: summary.totalPrograms,    icon: <FileTextOutlined />,         color: '#1677ff' },
    { title: 'Total Applicants',  value: summary.totalApplicants,  icon: <TeamOutlined />,             color: '#52c41a' },
    { title: 'Pending Documents', value: summary.pendingDocuments, icon: <ExclamationCircleOutlined />,color: '#faad14' },
    { title: 'Pending Fees',      value: summary.pendingFees,      icon: <DollarOutlined />,           color: '#ff4d4f' },
  ];

  const columns = [
    { title: 'Program',    dataIndex: 'name',       key: 'name', render: (v, r) => (
      <div>
        <div style={{ fontWeight: 600 }}>{v}</div>
        <Text type="secondary" style={{ fontSize: 12 }}>{r.department}</Text>
      </div>
    )},
    { title: 'Type', dataIndex: 'courseType', key: 'courseType',
      render: v => <Tag color="blue">{v}</Tag> },
    { title: 'Intake',    dataIndex: 'totalIntake', key: 'totalIntake', align: 'center' },
    { title: 'Admitted',  dataIndex: 'admitted',    key: 'admitted',    align: 'center',
      render: v => <Text strong style={{ color: '#52c41a' }}>{v}</Text> },
    { title: 'Remaining', dataIndex: 'remaining',   key: 'remaining',   align: 'center',
      render: v => <Text strong style={{ color: v === 0 ? '#ff4d4f' : '#1677ff' }}>{v}</Text> },
    { title: 'Fill Rate', key: 'fill', render: (_, r) => (
      <Progress
        percent={Math.round((r.admitted / r.totalIntake) * 100)}
        size="small"
        status={r.remaining === 0 ? 'exception' : 'active'}
      />
    )},
  ];

  const expandedRow = (record) => {
    const quotaCols = [
      { title: 'Quota',     dataIndex: 'type',      key: 'type',
        render: v => <Tag color={v === 'KCET' ? 'green' : v === 'COMEDK' ? 'orange' : 'purple'}>{v}</Tag> },
      { title: 'Seats',     dataIndex: 'seats',     key: 'seats',     align: 'center' },
      { title: 'Filled',    dataIndex: 'filled',    key: 'filled',    align: 'center' },
      { title: 'Remaining', dataIndex: 'remaining', key: 'remaining', align: 'center',
        render: v => <Tag color={v === 0 ? 'red' : 'green'}>{v}</Tag> },
    ];
    return (
      <Table
        columns={quotaCols}
        dataSource={record.quotas}
        rowKey="type"
        pagination={false}
        size="small"
        style={{ margin: '0 48px' }}
      />
    );
  };

  return (
    <div>
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>Dashboard</Title>
        <Text type="secondary">Real-time admission overview</Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {summaryCards.map(card => (
          <Col xs={24} sm={12} lg={6} key={card.title}>
            <Card className="stat-card">
              <Statistic
                title={card.title}
                value={card.value}
                prefix={<span style={{ color: card.color }}>{card.icon}</span>}
                styles={{ content: { color: card.color, fontWeight: 700 } }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Card title="Program-wise Seat Status" style={{ borderRadius: 8 }}>
        <Table
          columns={columns}
          dataSource={programs}
          rowKey="id"
          expandable={{ expandedRowRender: expandedRow }}
          pagination={false}
        />
      </Card>
    </div>
  );
};

export default DashboardPage;