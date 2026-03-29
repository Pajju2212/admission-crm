import { useState } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space,
  Typography, Tag, Card, DatePicker, InputNumber, Badge, Drawer, List, App
} from 'antd';
import { PlusOutlined, FileTextOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const { Title, Text } = Typography;

const STATUS_COLOR   = { Applied: 'blue', Allocated: 'orange', Confirmed: 'green' };
const QUOTA_COLOR    = { KCET: 'green', COMEDK: 'orange', Management: 'purple' };
const DOC_COLOR      = { Pending: 'red', Submitted: 'orange', Verified: 'green' };

const ApplicantsPage = () => {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [modal, setModal]     = useState(false);
  const [docDrawer, setDocDrawer] = useState({ open: false, applicant: null });
  const [form] = Form.useForm();
  const [saving, setSaving]   = useState(false);
  const [filters, setFilters] = useState({});

  const { data: applicants = [], isLoading } = useQuery({
    queryKey: ['applicants', filters],
    queryFn: () => api.get('/applicants', { params: filters }).then(r => r.data)
  });
  const { data: programs = [] } = useQuery({
    queryKey: ['programs'],
    queryFn: () => api.get('/programs').then(r => r.data)
  });

  const openModal = () => { form.resetFields(); setModal(true); };

  const save = async (values) => {
    setSaving(true);
    try {
      await api.post('/applicants', { ...values, dob: values.dob.toISOString() });
      qc.invalidateQueries({ queryKey: ['applicants'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      message.success('Applicant created');
      setModal(false);
    } catch (e) {
      message.error(e.response?.data?.message || 'Error creating applicant');
    } finally {
      setSaving(false);
    }
  };

  const updateDoc = async (applicantId, documents) => {
    try {
      await api.patch(`/applicants/${applicantId}/documents`, { documents });
      qc.invalidateQueries({ queryKey: ['applicants'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      message.success('Documents updated');
      setDocDrawer(d => ({ ...d, applicant: { ...d.applicant, documents } }));
    } catch {
      message.error('Error updating documents');
    }
  };

  const columns = [
    {
      title: 'Applicant', key: 'name',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.name}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>{r.email}</Text>
        </div>
      )
    },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    {
      title: 'Program', key: 'program',
      render: (_, r) => r.program?.name || '—'
    },
    {
      title: 'Quota', dataIndex: 'quotaType', key: 'quota',
      render: v => <Tag color={QUOTA_COLOR[v]}>{v}</Tag>
    },
    {
      title: 'Category', dataIndex: 'category', key: 'category',
      render: v => <Tag>{v}</Tag>
    },
    { title: 'Marks', dataIndex: 'marks', key: 'marks', align: 'center' },
    {
      title: 'Status', dataIndex: 'status', key: 'status',
      render: v => <Badge status={v === 'Confirmed' ? 'success' : v === 'Allocated' ? 'warning' : 'processing'} text={v} />
    },
    {
      title: 'Docs', key: 'docs',
      render: (_, r) => {
        const pending = r.documents?.filter(d => d.status !== 'Verified').length || 0;
        return (
          <Button
            size="small"
            icon={<FileTextOutlined />}
            onClick={() => setDocDrawer({ open: true, applicant: r })}
          >
            {pending > 0 ? <Tag color="red" style={{ marginLeft: 4 }}>{pending}</Tag> : <Tag color="green" style={{ marginLeft: 4 }}>✓</Tag>}
          </Button>
        );
      }
    }
  ];

  return (
    <div>
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>Applicants</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openModal}>Add Applicant</Button>
      </div>

      {/* Filters */}
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            placeholder="Filter by status" allowClear style={{ width: 160 }}
            onChange={v => setFilters(f => ({ ...f, status: v }))}
            options={['Applied','Allocated','Confirmed'].map(s => ({ label: s, value: s }))}
          />
          <Select
            placeholder="Filter by quota" allowClear style={{ width: 160 }}
            onChange={v => setFilters(f => ({ ...f, quotaType: v }))}
            options={['KCET','COMEDK','Management'].map(s => ({ label: s, value: s }))}
          />
          <Select
            placeholder="Filter by program" allowClear style={{ width: 220 }}
            onChange={v => setFilters(f => ({ ...f, program: v }))}
            options={programs.map(p => ({ label: p.name, value: p._id }))}
          />
        </Space>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={applicants}
          loading={isLoading}
          rowKey="_id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* Add Applicant Modal */}
      <Modal
        title="Add Applicant"
        open={modal}
        onCancel={() => setModal(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={640}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={save} style={{ marginTop: 16 }}>
          <Space style={{ width: '100%' }} styles={{ item: { flex: 1 } }}>
            <Form.Item name="name" label="Full Name" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input />
            </Form.Item>
            <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]} style={{ flex: 1 }}>
              <Input />
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} styles={{ item: { flex: 1 } }}>
            <Form.Item name="phone" label="Phone" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input />
            </Form.Item>
            <Form.Item name="dob" label="Date of Birth" rules={[{ required: true }]} style={{ flex: 1 }}>
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} styles={{ item: { flex: 1 } }}>
            <Form.Item name="gender" label="Gender" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select options={['Male','Female','Other'].map(v => ({ label: v, value: v }))} />
            </Form.Item>
            <Form.Item name="category" label="Category" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select options={['GM','SC','ST','OBC','EWS'].map(v => ({ label: v, value: v }))} />
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} styles={{ item: { flex: 1 } }}>
            <Form.Item name="entryType" label="Entry Type" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select options={[{ label: 'Regular', value: 'Regular' }, { label: 'Lateral', value: 'Lateral' }]} />
            </Form.Item>
            <Form.Item name="quotaType" label="Quota Type" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select options={['KCET','COMEDK','Management'].map(v => ({ label: v, value: v }))} />
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} styles={{ item: { flex: 1 } }}>
            <Form.Item name="marks" label="Marks / Score" rules={[{ required: true }]} style={{ flex: 1 }}>
              <InputNumber min={0} max={1000} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="program" label="Program" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select
                placeholder="Select program"
                options={programs.map(p => ({ label: p.name, value: p._id }))}
              />
            </Form.Item>
          </Space>
        </Form>
      </Modal>

      {/* Document Checklist Drawer */}
      <Drawer
        title={`Documents — ${docDrawer.applicant?.name || ''}`}
        open={docDrawer.open}
        onClose={() => setDocDrawer({ open: false, applicant: null })}
        width={400}
      >
        {docDrawer.applicant && (
          <List
            dataSource={docDrawer.applicant.documents}
            renderItem={(doc, i) => (
              <List.Item
                extra={
                  <Select
                    value={doc.status}
                    size="small"
                    style={{ width: 110 }}
                    options={['Pending','Submitted','Verified'].map(s => ({ label: s, value: s }))}
                    onChange={(val) => {
                      const updated = [...docDrawer.applicant.documents];
                      updated[i] = { ...updated[i], status: val };
                      updateDoc(docDrawer.applicant._id, updated);
                    }}
                  />
                }
              >
                <Space>
                  <Tag color={DOC_COLOR[doc.status]}>{doc.status}</Tag>
                  <Text>{doc.name}</Text>
                </Space>
              </List.Item>
            )}
          />
        )}
      </Drawer>
    </div>
  );
};

export default ApplicantsPage;