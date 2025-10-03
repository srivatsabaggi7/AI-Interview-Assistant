import React, { useState } from 'react';
import { Button, message, Upload, Card, Typography } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { setResume, setExtractedData, setCurrentStep, addChatMessage } from '../redux/features/interviewSlice';
import { parseResume } from '../utils/documentParser';

const { Title, Paragraph } = Typography;
const { Dragger } = Upload;

const ResumeUpload = () => {
  const dispatch = useDispatch();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpload = async (file) => {
    setIsProcessing(true);
    
    try {
      // Parse the resume to extract information
      const { extractedData } = await parseResume(file);
      console.log('ResumeUpload: extractedData', extractedData);
      
      // Create a copy of the file object to prevent mutation
      const resumeCopy = { ...file };
      // Dispatch the extracted data to Redux
      dispatch(setExtractedData(extractedData));
      dispatch(setResume(resumeCopy));
      
      // Show success message
      message.success('Resume uploaded and processed successfully!');
      
      // Check if any fields are missing
      const isMissingFields = !extractedData.name || !extractedData.email || !extractedData.phone;
      console.log('ResumeUpload: isMissingFields', isMissingFields);
      
      if (isMissingFields) {
        // If fields are missing, navigate to the collect-fields step
        dispatch(setCurrentStep('collect-fields'));
        console.log('ResumeUpload: setCurrentStep -> collect-fields');
        dispatch(addChatMessage({
          type: 'system',
          text: 'We need some additional information before we start the interview.',
        }));
      } else {
        // If all fields are present, navigate to the interview step
        dispatch(setCurrentStep('interview'));
        console.log('ResumeUpload: setCurrentStep -> interview');
        dispatch(addChatMessage({
          type: 'system',
          text: `Welcome ${extractedData.name}! Let's start the interview. I will ask you 6 questions about React and Node.js development.`,
        }));
      }
    } catch (error) {
      console.error('Error processing resume:', error);
      message.error(error.message || 'Failed to process resume');
    } finally {
      setIsProcessing(false);
    }
    
    return false; // Prevent default Upload behavior
  };

  const props = {
    name: 'resume',
    multiple: false,
    beforeUpload: handleUpload,
    showUploadList: false,
    accept: '.pdf,.docx',
    disabled: isProcessing,
  };

  return (
    <Card style={{ maxWidth: 600, margin: '0 auto', marginTop: 40 }}>
      <Title level={3} style={{ textAlign: 'center' }}>Upload Your Resume</Title>
      <Paragraph style={{ textAlign: 'center', marginBottom: 24 }}>
        Please upload your resume in PDF or DOCX format. We'll extract your basic information to get started.
      </Paragraph>
      
      <Dragger {...props}>
        <p className="ant-upload-drag-icon">
          <UploadOutlined />
        </p>
        <p className="ant-upload-text">Click or drag resume file to this area to upload</p>
        <p className="ant-upload-hint">
          Support for PDF and DOCX files only.
        </p>
      </Dragger>
      
      {isProcessing && (
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Typography.Text type="secondary">Processing your resume...</Typography.Text>
        </div>
      )}
    </Card>
  );
};

export default ResumeUpload;