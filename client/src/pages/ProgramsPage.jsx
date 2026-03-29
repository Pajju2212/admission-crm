import { useState } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space,
  Popconfirm, Typography, Tag, Card, InputNumber, App
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import {useAuth} from '../context/useAuth';

const { Title, Text } = Typography;

const QUOTA_TYPES = ['KCET', 'COMEDK', 'Management'];

const ProgramsPage = () => {
  const { message } = App.useApp();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [modal, setModal] = useState({ open: false, record: null });
  const [form] = Form.useForm();
  const [quotas, setQuotas] = useState([{ type: 'KCET', seats: 0 }, { type: 'COMEDK', seats: 0 }, { type: 'Management', seats: 0 }]);
  const [saving, setSaving] = useState(false);

  const { data: programs = [], isLoading } = useQuery({
    queryKey: ['programs'],
    queryFn: () => api.get('/programs').then(r => r.data)
  });
  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/masters/departments').then(r => r.data)
  });

  const totalIntake = Form.useWatch('totalIntake', form);
  const quotaSum = quotas.reduce((s, q) => s + (q.seats || 0), 0);
  const quotaValid = quotaSum === (totalIntake || 0);

  const openModal = (record = null) => {
    setModal({ open: true, record });
    if (record) {
      form.setFieldsValue({
        ...record,
        department: record.department?._id || record.department
      });
      setQuotas(record.quotas.map(q => ({ type: q.type, seats: q.seats })));
    } else {
      form.resetFields();
      setQuotas([{ type: 'KCET', seats: 0 }, { type: 'COMEDK', seats: 0 }, { type: 'Management', seats: 0 }]);
    }
  };

  const closeModal = () => { setModal({ open: false, record: null }); form.resetFields(); };

  const save = async (values) => {
    if (!quotaValid) return message.error(`Quota seats (${quotaSum}) must equal total intake (${totalIntake})`);
    setSaving(true);
    try {
      const payload = { ...values, quotas };
      if (modal.record) await api.put(`/programs/${modal.record._id}`, payload);
      else              await api.post('/programs', payload);
      qc.invalidateQueries({ queryKey: ['programs'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      message.success('Program saved');
      closeModal();
    } catch (e) {
      message.error(e.response?.data?.message || 'Error saving program');
    } finally {
      setSaving(false);
    }
  };

  const del = async (id) => {
    try {
      await api.delete(`/programs/${id}`);
      qc.invalidateQueries({ queryKey: ['programs'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      message.success('Deleted');
    } catch (e) {
      message.error(e.response?.data?.message || 'Cannot delete');
    }
  };

  const columns = [
    {
      title: 'Program', key: 'program',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.name}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>{r.code}</Text>
        </div>
      )
    },
    {
      title: 'Department', key: 'dept',
      render: (_, r) => r.department?.name || '—'
    },
    {
      title: 'Type', key: 'type',
      render: (_, r) => (
        <Space>
          <Tag color="blue">{r.courseType}</Tag>
          <Tag color="cyan">{r.entryType}</Tag>
        </Space>
      )
    },
    { title: 'Year', dataIndex: 'academicYear', key: 'year' },
    { title: 'Intake', dataIndex: 'totalIntake', key: 'intake', align: 'center' },
    {
      title: 'Quotas', key: 'quotas',
      render: (_, r) => (
        <Space wrap>
          {r.quotas.map(q => (
            <Tag key={q.type} color={q.filled >= q.seats ? 'red' : 'green'}>
              {q.type}: {q.filled}/{q.seats}
            </Tag>
          ))}
        </Space>
      )
    },
    ...(user.role === 'admin' ? [{
      title: 'Actions', key: 'actions', align: 'right',
      render: (_, r) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openModal(r)} />
          <Popconfirm title="Delete this program?" onConfirm={() => del(r._id)}>
            <Button size="small" icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      )
    }] : [])
  ];

  return (
    <div>
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>Programs</Title>
        {user.role === 'admin' && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>
            Add Program
          </Button>
        )}
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={programs}
          loading={isLoading}
          rowKey="_id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={modal.record ? 'Edit Program' : 'Add Program'}
        open={modal.open}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={save} style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Program Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. B.E Computer Science" />
          </Form.Item>

          <Space style={{ width: '100%' }} styles={{ item: { flex: 1 } }}>
            <Form.Item name="code" label="Code" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input placeholder="e.g. BE-CSE" />
            </Form.Item>
            <Form.Item name="academicYear" label="Academic Year" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input placeholder="e.g. 2026-27" />
            </Form.Item>
          </Space>

          <Form.Item name="department" label="Department" rules={[{ required: true }]}>
            <Select
              placeholder="Select department"
              options={departments.map(d => ({ label: d.name, value: d._id }))}
            />
          </Form.Item>

          <Space style={{ width: '100%' }} styles={{ item: { flex: 1 } }}>
            <Form.Item name="courseType" label="Course Type" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select options={[{ label: 'UG', value: 'UG' }, { label: 'PG', value: 'PG' }]} />
            </Form.Item>
            <Form.Item name="entryType" label="Entry Type" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select options={[{ label: 'Regular', value: 'Regular' }, { label: 'Lateral', value: 'Lateral' }]} />
            </Form.Item>
          </Space>

          <Form.Item name="totalIntake" label="Total Intake" rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>

          {/* Quota Config */}
          <div style={{ background: '#f6f8fa', borderRadius: 8, padding: 16, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text strong>Quota Seats</Text>
              <Text type={quotaValid ? 'success' : 'danger'}>
                Total: {quotaSum} / {totalIntake || 0}
                {!quotaValid && totalIntake ? ' ⚠ Must match intake' : ''}
              </Text>
            </div>
            {quotas.map((q, i) => (
              <div key={q.type} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <Tag color={q.type === 'KCET' ? 'green' : q.type === 'COMEDK' ? 'orange' : 'purple'}
                  style={{ width: 90, textAlign: 'center' }}>
                  {q.type}
                </Tag>
                <InputNumber
                  min={0}
                  value={q.seats}
                  style={{ flex: 1 }}
                  onChange={(v) => {
                    const updated = [...quotas];
                    updated[i].seats = v || 0;
                    setQuotas(updated);
                  }}
                />
              </div>
            ))}
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ProgramsPage;