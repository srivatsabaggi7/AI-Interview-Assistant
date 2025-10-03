import React from 'react';
import { Modal, Button, Typography, Divider, Progress } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { resumeTimer, resetInterview } from '../redux/features/interviewSlice';

const { Title, Text, Paragraph } = Typography;

const WelcomeBackModal = ({ isVisible, onCancel }) => {
  const dispatch = useDispatch();
  const {
    extractedData,
    currentStep,
    questionIndex,
    questions,
    timer,
  } = useSelector((state) => state.interview);

  // Calculate progress percentage
  const progressPercentage = Math.round(((questionIndex + 1) / questions.length) * 100);

  // Format time for display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle resuming the interview
  const handleResume = () => {
    dispatch(resumeTimer());
    if (onCancel) onCancel();
  };

  // Handle starting a new interview
  const handleNewInterview = () => {
    dispatch(resetInterview());
    if (onCancel) onCancel();
  };

  // Get the appropriate message based on where the user left off
  const getResumeMessage = () => {
    if (currentStep === 'upload' && !extractedData.name) {
      return 'You were about to upload your resume.';
    } else if (currentStep === 'collect-fields') {
      return 'You were completing your information.';
    } else if (currentStep === 'interview') {
      const currentQuestion = questions[questionIndex];
      return (
        <>
          <p>You were in the middle of an interview.</p>
          <p>You were on question {questionIndex + 1} of {questions.length}.</p>
          {currentQuestion && (
            <p>The question was: "{currentQuestion.text.substring(0, 50)}..."</p>
          )}
          {timer.timeLeft > 0 && (
            <p>Time remaining for this question: {formatTime(timer.timeLeft)}</p>
          )}
        </>
      );
    }
    return 'You have an unfinished session.';
  };

  return (
    <Modal
      title="Welcome Back!"
      open={isVisible}
      onCancel={onCancel}
      footer={null}
      width={600}
    >
      <Title level={3} style={{ textAlign: 'center' }}>Continue Your Interview?</Title>
      
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Text type="secondary">{getResumeMessage()}</Text>
      </div>
      
      {currentStep === 'interview' && (
        <div style={{ marginBottom: 24 }}>
          <Progress percent={progressPercentage} status="active" />
          <Text type="secondary" style={{ float: 'right', marginTop: 8 }}>
            {questionIndex + 1}/{questions.length} questions completed
          </Text>
        </div>
      )}
      
      <Divider />
      
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
        <Button type="primary" onClick={handleResume} style={{ minWidth: 120 }}>
          Resume
        </Button>
        <Button danger onClick={handleNewInterview} style={{ minWidth: 120 }}>
          Start New Interview
        </Button>
      </div>
    </Modal>
  );
};

export default WelcomeBackModal;