import { useState } from 'react';
import {
  Table, Button, Modal, Form, Select, Input,
  Space, Typography, Tag, Card, Steps, Popconfirm, Badge, App
} from 'antd';
import {
  PlusOutlined, DollarOutlined, CheckCircleOutlined
} from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const { Title, Text } = Typography;

const AdmissionsPage = () => {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  const { data: admissions = [], isLoading } = useQuery({
    queryKey: ['admissions'],
    queryFn: () => api.get('/admissions').then(r => r.data)
  });
  const { data: applicants = [] } = useQuery({
    queryKey: ['applicants'],
    queryFn: () => api.get('/applicants').then(r => r.data)
  });
  const { data: programs = [] } = useQuery({
    queryKey: ['programs'],
    queryFn: () => api.get('/programs').then(r => r.data)
  });

  // Filter only unallocated applicants
  const unallocated = applicants.filter(a => a.status === 'Applied');

  const allocate = async (values) => {
    setSaving(true);
    try {
      await api.post('/admissions', values);
      qc.invalidateQueries({ queryKey: ['admissions'] });
      qc.invalidateQueries({ queryKey: ['applicants'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      message.success('Seat allocated successfully');
      setModal(false);
      form.resetFields();
    } catch (e) {
      message.error(e.response?.data?.message || 'Allocation failed');
    } finally {
      setSaving(false);
    }
  };

  const markPaid = async (id) => {
    try {
      await api.patch(`/admissions/${id}/fee`);
      qc.invalidateQueries({ queryKey: ['admissions'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      message.success('Fee marked as paid');
    } catch (e) {
      message.error(e.response?.data?.message || 'Error');
    }
  };

  const confirm = async (id) => {
    try {
      await api.patch(`/admissions/${id}/confirm`);
      qc.invalidateQueries({ queryKey: ['admissions'] });
      qc.invalidateQueries({ queryKey: ['applicants'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      message.success('Admission confirmed!');
    } catch (e) {
      message.error(e.response?.data?.message || 'Error confirming');
    }
  };

  // Derive step from admission state
  const getStep = (adm) => {
    if (adm.admissionNumber) return 3;
    if (adm.feeStatus === 'Paid') return 2;
    return 1;
  };

  const columns = [
    {
      title: 'Applicant', key: 'applicant',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.applicant?.name}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>{r.applicant?.email}</Text>
        </div>
      )
    },
    {
      title: 'Program', key: 'program',
      render: (_, r) => r.program?.name || '—'
    },
    {
      title: 'Quota', dataIndex: 'quotaType', key: 'quota',
      render: v => (
        <Tag color={v === 'KCET' ? 'green' : v === 'COMEDK' ? 'orange' : 'purple'}>{v}</Tag>
      )
    },
    {
      title: 'Allotment No.', dataIndex: 'allotmentNumber', key: 'allotment',
      render: v => v || <Text type="secondary">—</Text>
    },
    {
      title: 'Fee', dataIndex: 'feeStatus', key: 'fee',
      render: v => <Badge status={v === 'Paid' ? 'success' : 'error'} text={v} />
    },
    {
      title: 'Admission No.', dataIndex: 'admissionNumber', key: 'admNo',
      render: v => v
        ? <Tag color="green" style={{ fontFamily: 'monospace', fontSize: 11 }}>{v}</Tag>
        : <Text type="secondary">Not confirmed</Text>
    },
    {
      title: 'Progress', key: 'progress',
      render: (_, r) => (
        <Steps
          size="small"
          current={getStep(r)}
          style={{ minWidth: 200 }}
          items={[
            { title: 'Allocated' },
            { title: 'Fee Paid' },
            { title: 'Confirmed' }
          ]}
        />
      )
    },
    {
      title: 'Actions', key: 'actions',
      render: (_, r) => (
        <Space direction="vertical" size={4}>
          {r.feeStatus === 'Pending' && (
            <Popconfirm title="Mark fee as paid?" onConfirm={() => markPaid(r._id)}>
              <Button size="small" icon={<DollarOutlined />} type="primary" ghost>
                Mark Paid
              </Button>
            </Popconfirm>
          )}
          {r.feeStatus === 'Paid' && !r.admissionNumber && (
            <Popconfirm title="Confirm admission and generate admission number?" onConfirm={() => confirm(r._id)}>
              <Button size="small" icon={<CheckCircleOutlined />} type="primary">
                Confirm
              </Button>
            </Popconfirm>
          )}
          {r.admissionNumber && (
            <Tag color="success">✓ Admitted</Tag>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>Admissions</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModal(true); }}>
          Allocate Seat
        </Button>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={admissions}
          loading={isLoading}
          rowKey="_id"
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* Allocate Seat Modal */}
      <Modal
        title="Allocate Seat"
        open={modal}
        onCancel={() => setModal(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={allocate} style={{ marginTop: 16 }}>
          <Form.Item name="applicantId" label="Applicant" rules={[{ required: true }]}>
            <Select
              showSearch
              placeholder="Select applicant"
              optionFilterProp="label"
              options={unallocated.map(a => ({
                label: `${a.name} — ${a.email}`,
                value: a._id
              }))}
            />
          </Form.Item>

          <Form.Item name="programId" label="Program" rules={[{ required: true }]}>
            <Select
              placeholder="Select program"
              options={programs.map(p => ({
                label: `${p.name} (${p.code})`,
                value: p._id
              }))}
            />
          </Form.Item>

          <Form.Item name="quotaType" label="Quota" rules={[{ required: true }]}>
            <Select options={['KCET','COMEDK','Management'].map(v => ({ label: v, value: v }))} />
          </Form.Item>

          <Form.Item
            name="allotmentNumber"
            label="Allotment Number"
            tooltip="Required for Government quota (KCET / COMEDK)"
          >
            <Input placeholder="e.g. KCET-2026-00123 (optional for Management)" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdmissionsPage;