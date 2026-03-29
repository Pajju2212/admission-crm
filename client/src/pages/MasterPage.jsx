import { useState } from 'react';
import { Tabs, Table, Button, Modal, Form, Input, Select, Space, Popconfirm, Typography, App } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const { Title } = Typography;

const CrudTable = ({ title, columns, data, loading, onAdd, onEdit, onDelete }) => (
  <div>
    <div className="page-header">
      <Title level={5} style={{ margin: 0 }}>{title}</Title>
      <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>Add</Button>
    </div>
    <Table
      columns={[
        ...columns,
        {
          title: 'Actions', key: 'actions', align: 'right',
          render: (_, r) => (
            <Space>
              <Button size="small" icon={<EditOutlined />} onClick={() => onEdit(r)} />
              <Popconfirm title="Delete this record?" onConfirm={() => onDelete(r._id)}>
                <Button size="small" icon={<DeleteOutlined />} danger />
              </Popconfirm>
            </Space>
          )
        }
      ]}
      dataSource={data}
      loading={loading}
      rowKey="_id"
      size="small"
      pagination={{ pageSize: 8 }}
    />
  </div>
);

const MastersPage = () => {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [modal, setModal] = useState({ open: false, type: null, record: null });
  const [form] = Form.useForm();

  const institutions = useQuery({
    queryKey: ['institutions'],
    queryFn: () => api.get('/masters/institutions').then(r => r.data)
  });
  const campuses = useQuery({
    queryKey: ['campuses'],
    queryFn: () => api.get('/masters/campuses').then(r => r.data)
  });
  const departments = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/masters/departments').then(r => r.data)
  });

  const openModal = (type, record = null) => {
    setModal({ open: true, type, record });
    if (record) form.setFieldsValue({
      ...record,
      institution: record.institution?._id || record.institution,
      campus: record.campus?._id || record.campus
    });
    else form.resetFields();
  };

  const closeModal = () => { setModal({ open: false, type: null, record: null }); form.resetFields(); };

  const save = async (values) => {
    const { type, record } = modal;
    const urlMap = { institution: '/masters/institutions', campus: '/masters/campuses', department: '/masters/departments' };
    const url = urlMap[type];
    try {
      if (record) await api.put(`${url}/${record._id}`, values);
      else        await api.post(url, values);
      ['institutions', 'campuses', 'departments'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      message.success('Saved successfully');
      closeModal();
    } catch (e) {
      message.error(e.response?.data?.message || 'Error saving');
    }
  };

  const del = async (type, id) => {
    const urlMap = { institution: '/masters/institutions', campus: '/masters/campuses', department: '/masters/departments' };
    try {
      await api.delete(`${urlMap[type]}/${id}`);
      ['institutions', 'campuses', 'departments'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      message.success('Deleted');
    } catch (e) {
      message.error(e.response?.data?.message || 'Error deleting');
    }
  };

  const renderForm = () => {
    const { type } = modal;
    if (type === 'institution') return (
      <>
        <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="code" label="Code" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="address" label="Address"><Input /></Form.Item>
      </>
    );
    if (type === 'campus') return (
      <>
        <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="institution" label="Institution" rules={[{ required: true }]}>
          <Select options={(institutions.data || []).map(i => ({ label: i.name, value: i._id }))} />
        </Form.Item>
      </>
    );
    if (type === 'department') return (
      <>
        <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="code" label="Code" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="campus" label="Campus" rules={[{ required: true }]}>
          <Select options={(campuses.data || []).map(c => ({ label: c.name, value: c._id }))} />
        </Form.Item>
      </>
    );
  };

  const tabs = [
    {
      key: 'institutions', label: 'Institutions',
      children: (
        <CrudTable
          title="Institutions"
          data={institutions.data || []}
          loading={institutions.isLoading}
          columns={[
            { title: 'Name',    dataIndex: 'name',    key: 'name' },
            { title: 'Code',    dataIndex: 'code',    key: 'code' },
            { title: 'Address', dataIndex: 'address', key: 'address' },
          ]}
          onAdd={() => openModal('institution')}
          onEdit={(r) => openModal('institution', r)}
          onDelete={(id) => del('institution', id)}
        />
      )
    },
    {
      key: 'campuses', label: 'Campuses',
      children: (
        <CrudTable
          title="Campuses"
          data={campuses.data || []}
          loading={campuses.isLoading}
          columns={[
            { title: 'Name',        dataIndex: 'name',        key: 'name' },
            { title: 'Institution', key: 'institution',
              render: (_, r) => r.institution?.name || '—' },
          ]}
          onAdd={() => openModal('campus')}
          onEdit={(r) => openModal('campus', r)}
          onDelete={(id) => del('campus', id)}
        />
      )
    },
    {
      key: 'departments', label: 'Departments',
      children: (
        <CrudTable
          title="Departments"
          data={departments.data || []}
          loading={departments.isLoading}
          columns={[
            { title: 'Name',   dataIndex: 'name', key: 'name' },
            { title: 'Code',   dataIndex: 'code', key: 'code' },
            { title: 'Campus', key: 'campus', render: (_, r) => r.campus?.name || '—' },
          ]}
          onAdd={() => openModal('department')}
          onEdit={(r) => openModal('department', r)}
          onDelete={(id) => del('department', id)}
        />
      )
    }
  ];

  return (
    <div>
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>Master Setup</Title>
      </div>
      <Tabs items={tabs} />

      <Modal
        title={`${modal.record ? 'Edit' : 'Add'} ${modal.type}`}
        open={modal.open}
        onCancel={closeModal}
        onOk={() => form.submit()}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={save} style={{ marginTop: 16 }}>
          {renderForm()}
        </Form>
      </Modal>
    </div>
  );
};

export default MastersPage;