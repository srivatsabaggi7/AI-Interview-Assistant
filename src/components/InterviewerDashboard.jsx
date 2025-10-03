import React, { useState } from 'react';
import { Card, Table, Input, Button, Typography, Space, Modal, Divider } from 'antd';
import { SearchOutlined, DeleteOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchQuery, setSortBy, deleteCandidate } from '../redux/features/candidatesSlice';
import { selectFilteredAndSortedCandidates } from '../redux/features/candidatesSlice';

const { Title, Text, Paragraph } = Typography;
const { Search } = Input;

const InterviewerDashboard = () => {
  const dispatch = useDispatch();
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState(null);
  
  const { searchQuery, sortBy, sortOrder } = useSelector((state) => state.candidates);
  const filteredAndSortedCandidates = useSelector(selectFilteredAndSortedCandidates);

  // Table columns configuration
  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: () => 0, // Client-side sorting is handled by the selector
      sortOrder: sortBy === 'name' ? sortOrder : false,
      onHeaderCell: () => ({
        onClick: () => dispatch(setSortBy('name')),
        style: { cursor: 'pointer' },
      }),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Score',
      dataIndex: 'score',
      key: 'score',
      sorter: () => 0, // Client-side sorting is handled by the selector
      sortOrder: sortBy === 'score' ? sortOrder : false,
      onHeaderCell: () => ({
        onClick: () => dispatch(setSortBy('score')),
        style: { cursor: 'pointer' },
      }),
      render: (score) => (
        <Text strong style={{
          color: score >= 80 ? '#667eea' :
score >= 60 ? '#8a70d6' : '#764ba2'
        }}>
          {score}
        </Text>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      sorter: () => 0, // Client-side sorting is handled by the selector
      sortOrder: sortBy === 'date' ? sortOrder : false,
      onHeaderCell: () => ({
        onClick: () => dispatch(setSortBy('date')),
        style: { cursor: 'pointer' },
      }),
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Summary',
      dataIndex: 'summary',
      key: 'summary',
      render: (summary) => (
        <Paragraph style={{ wordBreak: 'break-word', whiteSpace: 'pre-line', marginBottom: 0 }}>
          {summary}
        </Paragraph>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space size="middle" wrap>
          <Button type="link" onClick={() => showCandidateDetails(record)}>
            View Details
          </Button>
          <Button 
            type="text" 
            danger 
            icon={<DeleteOutlined />}
            onClick={() => confirmDelete(record.id)}
            style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  // Show candidate details modal
  const showCandidateDetails = (candidate) => {
    setSelectedCandidate(candidate);
    setIsDetailModalVisible(true);
  };

  // Confirm candidate deletion
  const confirmDelete = (id) => {
    setCandidateToDelete(id);
    setIsDeleteModalVisible(true);
  };

  // Handle candidate deletion
  const handleDelete = () => {
    if (candidateToDelete) {
      dispatch(deleteCandidate(candidateToDelete));
      setIsDeleteModalVisible(false);
      setCandidateToDelete(null);
    }
  };

  // Handle search input change
  const handleSearch = (value) => {
    dispatch(setSearchQuery(value));
  };

  return (
    <Card style={{ maxWidth: '90%', margin: '0 auto', marginTop: 40 }}>
      <Title level={3} style={{ textAlign: 'center' }}>Interviewer Dashboard</Title>
      <div style={{ marginBottom: 16 }}>
        <Search
          placeholder="Search candidates by name, email, or phone"
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          onSearch={handleSearch}
        />
      </div>
      
      <Table
        columns={columns}
        dataSource={filteredAndSortedCandidates}
        rowKey="id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `Total ${total} candidates`,
        }}
        locale={{
          emptyText: 'No candidates found',
        }}
      />
      
      {/* Candidate Details Modal */}
      <Modal
        title="Candidate Details"
        open={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={800}
      >
        {selectedCandidate && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <Title level={4}>{selectedCandidate.name}</Title>
              <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
                <div>
                  <Text strong>Email:</Text> {selectedCandidate.email}
                </div>
                <div>
                  <Text strong>Phone:</Text> {selectedCandidate.phone}
                </div>
                <div>
                  <Text strong>Score:</Text> 
                  <Text strong style={{
                    color: selectedCandidate.score >= 80 ? '#667eea' :
selectedCandidate.score >= 60 ? '#8a70d6' : '#764ba2',
                    marginLeft: 4,
                  }}>
                    {selectedCandidate.score}
                  </Text>
                </div>
              </div>
              <Divider />
              <Title level={5}>Summary</Title>
              <Paragraph style={{ wordBreak: 'break-word', whiteSpace: 'pre-line' }}>
                {selectedCandidate.summary}
              </Paragraph>
            </div>
            
            <Divider />
            <Title level={5}>Interview Answers</Title>
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {selectedCandidate.interviewData?.questions.map((q, index) => (
                <div key={index} style={{ marginBottom: 16 }}>
                  <div style={{ marginBottom: 8 }}>
                    <Text strong style={{ display: 'block' }}>Question {index + 1} ({q.difficulty}):</Text>
                    <Paragraph>{q.text}</Paragraph>
                  </div>
                  <div style={{ marginLeft: 16 }}>
                    <Text strong style={{ display: 'block' }}>Answer:</Text>
                    <Paragraph style={{ backgroundColor: '#f0f0f0', padding: 8, borderRadius: 4 }}>
                      {q.answer || '(No answer provided)'}
                    </Paragraph>
                  </div>
                  <Divider />
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
      
      {/* Delete Confirmation Modal */}
      <Modal
        title="Confirm Deletion"
        open={isDeleteModalVisible}
        onOk={handleDelete}
        onCancel={() => setIsDeleteModalVisible(false)}
        okText="Delete"
        cancelText="Cancel"
        okType="danger"
      >
        <p>Are you sure you want to delete this candidate's record?</p>
        <p style={{ color: '#f5222d' }}>This action cannot be undone.</p>
      </Modal>
    </Card>
  );
};

export default InterviewerDashboard;