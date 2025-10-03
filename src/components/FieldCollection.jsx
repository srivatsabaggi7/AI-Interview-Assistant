import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Typography, message } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { updateExtractedData, setCurrentStep, addChatMessage } from '../redux/features/interviewSlice';

const { Title } = Typography;
const { Item } = Form;

const FieldCollection = () => {
  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const extractedData = useSelector((state) => state.interview.extractedData);
  const [missingFields, setMissingFields] = useState({});

  useEffect(() => {
    // Determine which fields are missing
    const missing = {
      name: !extractedData.name || extractedData.name.trim() === '',
      email: !extractedData.email || extractedData.email.trim() === '',
      phone: !extractedData.phone || extractedData.phone.trim() === '',
    };
    setMissingFields(missing);

    // Initialize form with existing data
    form.setFieldsValue({
      name: extractedData.name || '',
      email: extractedData.email || '',
      phone: extractedData.phone || '',
    });
  }, [extractedData, form]);

  const handleSubmit = (values) => {
    // Update the extracted data in Redux
    dispatch(updateExtractedData(values));
    
    // Navigate to the interview step
    dispatch(setCurrentStep('interview'));
    dispatch(addChatMessage({
      type: 'system',
      text: `Thank you! Let's start the interview. I will ask you 6 questions about React and Node.js development.`,
    }));
    
    message.success('Information saved successfully!');
  };

  // Generate placeholder text based on what's missing
  const getPlaceholderText = (field) => {
    switch (field) {
      case 'name':
        return 'Please enter your full name';
      case 'email':
        return 'Please enter your email address';
      case 'phone':
        return 'Please enter your phone number';
      default:
        return '';
    }
  };

  // Generate label text with indication if field is missing
  const getLabelText = (field) => {
    const baseText = {
      name: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
    }[field];
    
    return missingFields[field] ? `${baseText} *` : baseText;
  };

  return (
    <Card style={{ maxWidth: 600, margin: '0 auto', marginTop: 40 }}>
      <Title level={3} style={{ textAlign: 'center' }}>Complete Your Information</Title>
      <Typography.Text style={{ display: 'block', textAlign: 'center', marginBottom: 24 }}>
        We need some additional information before we start the interview.
      </Typography.Text>
      
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          name: extractedData.name || '',
          email: extractedData.email || '',
          phone: extractedData.phone || '',
        }}
      >
        <Item
          name="name"
          label={getLabelText('name')}
          rules={[missingFields.name ? { required: true, message: 'Please enter your full name' } : {}]}
        >
          <Input placeholder={getPlaceholderText('name')} id="candidate-name" name="candidate-name" autoComplete="name" />
        </Item>
        
        <Item
          name="email"
          label={getLabelText('email')}
          rules={[
            missingFields.email ? { required: true, message: 'Please enter your email address' } : {},
            { type: 'email', message: 'Please enter a valid email address' }
          ]}
        >
          <Input placeholder={getPlaceholderText('email')} id="candidate-email" name="candidate-email" autoComplete="email" />
        </Item>
        
        <Item
          name="phone"
          label={getLabelText('phone')}
          rules={[missingFields.phone ? { required: true, message: 'Please enter your phone number' } : {}]}
        >
          <Input placeholder={getPlaceholderText('phone')} id="candidate-phone" name="candidate-phone" autoComplete="tel" />
        </Item>
        
        <Item>
          <Button type="primary" htmlType="submit" block>
            Continue to Interview
          </Button>
        </Item>
      </Form>
      
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <Typography.Text type="secondary">
          Fields marked with * are required
        </Typography.Text>
      </div>
    </Card>
  );
};

export default FieldCollection;